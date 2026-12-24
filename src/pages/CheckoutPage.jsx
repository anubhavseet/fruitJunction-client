import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { loadRazorpayScript } from '../utils/razorpay';
import { resolveProductImage, handleProductImageError } from '../utils/imageUrl';
import { trackBeginCheckout, trackPurchase } from '../utils/analytics';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
  GET_MY_ADDRESSES,
  ADD_ADDRESS_MUTATION,
  CREATE_ORDER,
  CREATE_PAYMENT_ORDER,
  VERIFY_PAYMENT,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import {
  CreditCard,
  Banknote,
  Plus,
  ArrowRight,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import './CartPage.css';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const { user, isAuthenticated, register, login } = useAuth();
  const isOnline = useNetworkStatus();
  const navigate = useNavigate();

  const { data: addressData, refetch: refetchAddresses } = useQuery(GET_MY_ADDRESSES, {
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
  });
  const addresses = useMemo(() => addressData?.myAddresses || [], [addressData]);

  const [addAddressMutation] = useMutation(ADD_ADDRESS_MUTATION);
  const [createOrderMutation] = useMutation(CREATE_ORDER);
  const [createPaymentOrderMutation] = useMutation(CREATE_PAYMENT_ORDER);
  const [verifyPaymentMutation] = useMutation(VERIFY_PAYMENT);

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    addressLine1: '',
    addressLine2: '',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '',
    isDefault: true,
  });

  const [guestDetails, setGuestDetails] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '',
    password: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses, selectedAddressId]);

  const deliveryFee = totalAmount > 299 || totalAmount === 0 ? 0 : 40;
  const finalTotal = totalAmount + deliveryFee;

  const subtotalBeforeDiscount = items.reduce(
    (sum, item) => sum + Number(item.product?.price || item.price || 0) * item.quantity,
    0,
  );
  const totalSavings = Math.max(0, subtotalBeforeDiscount - totalAmount);

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.addressLine1 || !newAddress.city || !newAddress.pincode) {
      toast.error('Please fill all required address fields');
      return;
    }
    try {
      const { data } = await addAddressMutation({
        variables: { input: newAddress },
      });
      if (data?.addAddress) {
        toast.success('Address saved');
        setShowNewAddressForm(false);
        setSelectedAddressId(data.addAddress.id);
        refetchAddresses();
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!isOnline) {
      toast.error('You are offline. Reconnect to place your order.');
      return;
    }
    if (items.length === 0) {
      toast.error('Your cart is empty. Add items to proceed.');
      navigate('/menu');
      return;
    }

    setIsSubmitting(true);

    try {
      let formattedAddress = '';
      let currentUser = user;

      if (!isAuthenticated || !currentUser) {
        if (
          !guestDetails.name.trim() ||
          !guestDetails.email.trim() ||
          !guestDetails.phoneNumber.trim()
        ) {
          toast.error('Please fill your name, email, and phone number');
          setIsSubmitting(false);
          return;
        }
        if (
          !guestDetails.addressLine1.trim() ||
          !guestDetails.city.trim() ||
          !guestDetails.pincode.trim()
        ) {
          toast.error('Please fill your delivery address and pincode');
          setIsSubmitting(false);
          return;
        }

        formattedAddress = `Delivery: ${guestDetails.addressLine1}${
          guestDetails.addressLine2 ? ', ' + guestDetails.addressLine2 : ''
        }, ${guestDetails.city}, ${guestDetails.state} - ${guestDetails.pincode}`;

        const cleanPhone = guestDetails.phoneNumber.replace(/\D/g, '');
        const phoneNum = parseInt(cleanPhone, 10);
        const pass = guestDetails.password || `Fj@${cleanPhone.slice(-4)}2026`;

        try {
          const regRes = await register({
            name: guestDetails.name.trim(),
            email: guestDetails.email.trim(),
            phoneNumber: phoneNum,
            password: pass,
          });
          currentUser = regRes?.user;
        } catch (regErr) {
          if (
            regErr?.message?.toLowerCase()?.includes('already exists') ||
            regErr?.message?.toLowerCase()?.includes('duplicate')
          ) {
            try {
              const loginRes = await login(guestDetails.email.trim(), pass);
              currentUser = loginRes?.user;
            } catch {
              toast.error(
                'An account with this email already exists. Please sign in or use another email.',
              );
              setIsSubmitting(false);
              return;
            }
          } else {
            toast.error(regErr?.message || 'Failed to create guest session');
            setIsSubmitting(false);
            return;
          }
        }
      } else {
        const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
        if (!selectedAddr) {
          toast.error('Please select or add a delivery address');
          setIsSubmitting(false);
          return;
        }
        formattedAddress = `${selectedAddr.label}: ${selectedAddr.addressLine1}${
          selectedAddr.addressLine2 ? ', ' + selectedAddr.addressLine2 : ''
        }, ${selectedAddr.city}, ${selectedAddr.state} - ${selectedAddr.pincode}`;
      }

      const orderItemsSnapshot = [...items];
      const orderValueSnapshot = finalTotal;
      trackBeginCheckout(orderItemsSnapshot, orderValueSnapshot);

      const { data: orderData } = await createOrderMutation({
        variables: {
          input: {
            deliveryAddress: formattedAddress,
            paymentMethod,
            notes: notes || undefined,
          },
        },
      });

      const order = orderData?.createOrder;
      if (!order) {
        throw new Error('Order creation failed. Please try again.');
      }

      clearCart();

      if (paymentMethod === 'CASH_ON_DELIVERY') {
        trackPurchase({
          transactionId: order.id,
          value: order.totalAmount ?? orderValueSnapshot,
          items: orderItemsSnapshot,
          paymentMethod: 'CASH_ON_DELIVERY',
        });
        toast.success('Order placed with Cash on Delivery!');
        navigate(`/order-confirmation/${order.id}`);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Could not load Razorpay. Order saved as pending confirmation.');
        navigate(`/order-confirmation/${order.id}`);
        return;
      }

      try {
        const { data: payData } = await createPaymentOrderMutation({
          variables: { orderId: order.id },
        });

        const { razorpayOrderId, amount, currency, keyId } = payData.createPaymentOrder;
        const isSimulated =
          razorpayOrderId.startsWith('order_sim_') ||
          razorpayOrderId.startsWith('order_mock_');

        if (isSimulated) {
          await verifyPaymentMutation({
            variables: {
              input: {
                orderId: order.id,
                razorpayPaymentId: `pay_sim_${Date.now()}`,
                razorpayOrderId,
                razorpaySignature: 'simulated_sig',
              },
            },
          });
          toast.success('Payment confirmed (test simulation)!');
          navigate(`/order-confirmation/${order.id}`);
          return;
        }

        const rzp = new window.Razorpay({
          key: keyId,
          amount,
          currency: currency || 'INR',
          name: 'Fruit Junction',
          description: `Order #${order.id}`,
          order_id: razorpayOrderId,
          handler: async (response) => {
            try {
              await verifyPaymentMutation({
                variables: {
                  input: {
                    orderId: order.id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpaySignature: response.razorpay_signature,
                  },
                },
              });
              toast.success('Payment verified!');
              trackPurchase({
                transactionId: order.id,
                value: order.totalAmount ?? orderValueSnapshot,
                items: orderItemsSnapshot,
                paymentMethod: 'RAZORPAY',
              });
              navigate(`/order-confirmation/${order.id}`);
            } catch (err) {
              toast.error(err?.message || 'Payment verification failed');
              navigate(`/order-confirmation/${order.id}`);
            }
          },
          prefill: {
            name: currentUser?.name || guestDetails.name,
            email: currentUser?.email || guestDetails.email,
            contact: currentUser?.phoneNumber?.toString() || guestDetails.phoneNumber,
          },
          theme: { color: '#EA580C' },
          modal: {
            ondismiss: () => {
              toast.info('Payment window closed. Order saved as pending.');
              navigate(`/order-confirmation/${order.id}`);
            },
          },
        });
        rzp.on('payment.failed', (respErr) => {
          toast.error(respErr?.error?.description || 'Payment failed.');
          navigate(`/order-confirmation/${order.id}`);
        });
        rzp.open();
      } catch (err) {
        toast.error(err?.message || 'Could not initiate payment. Opening order summary...');
        navigate(`/order-confirmation/${order.id}`);
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="checkout-page-wrapper">
      <Header />

      <main className="checkout-main-content">
        <div className="checkout-header-section">
          <h1 className="checkout-title">Checkout</h1>
          <p className="checkout-subtitle">Delivery details and payment method</p>
        </div>

        <div className="checkout-grid">
          <div className="checkout-left-col">
            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">1</div>
                <h2 className="step-title">
                  {isAuthenticated ? 'Delivery address' : 'Your details & address'}
                </h2>
              </div>

              {!isAuthenticated ? (
                <div>
                  <div
                    style={{
                      marginBottom: '0.85rem',
                      padding: '0.7rem 0.9rem',
                      background: 'var(--surface-sunwash)',
                      borderRadius: '12px',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.86rem',
                      color: 'var(--ink)',
                    }}
                  >
                    <UserIcon size={16} color="#ea580c" />
                    <span>Checking out as guest — no login required.</span>
                  </div>

                  <div className="inline-address-form">
                    <div className="form-group-sm">
                      <label>Full name *</label>
                      <input
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        value={guestDetails.name}
                        onChange={(e) => setGuestDetails({ ...guestDetails, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Phone number *</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="9876543210"
                        value={guestDetails.phoneNumber}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, phoneNumber: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group-sm form-full">
                      <label>Email address *</label>
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={guestDetails.email}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group-sm form-full">
                      <label>Flat / House No. / Street *</label>
                      <input
                        type="text"
                        autoComplete="street-address"
                        placeholder="Flat 3A, Green Heights, Salt Lake"
                        value={guestDetails.addressLine1}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, addressLine1: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Landmark (optional)</label>
                      <input
                        type="text"
                        placeholder="Near City Center"
                        value={guestDetails.addressLine2}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, addressLine2: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Pincode *</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        placeholder="700091"
                        value={guestDetails.pincode}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, pincode: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>City *</label>
                      <input
                        type="text"
                        value={guestDetails.city}
                        onChange={(e) => setGuestDetails({ ...guestDetails, city: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>State *</label>
                      <input
                        type="text"
                        value={guestDetails.state}
                        onChange={(e) =>
                          setGuestDetails({ ...guestDetails, state: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <p style={{ margin: '0 0 0.9rem', color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
                    Signed in as <strong>{user?.name}</strong> ({user?.email})
                  </p>

                  {addresses.length > 0 && (
                    <div className="saved-addresses-grid">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`address-radio-card ${
                            selectedAddressId === addr.id ? 'selected' : ''
                          }`}
                          onClick={() => setSelectedAddressId(addr.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setSelectedAddressId(addr.id);
                          }}
                        >
                          <div className="address-card-top">
                            <span className="address-card-label">📍 {addr.label}</span>
                            {addr.isDefault && <span className="default-badge">Default</span>}
                          </div>
                          <p className="address-card-text">
                            {addr.addressLine1}
                            {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                            <br />
                            {addr.city}, {addr.state} - {addr.pincode}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn-toggle-address-form"
                    onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                  >
                    <Plus size={16} />
                    <span>{showNewAddressForm ? 'Cancel new address' : 'Add new address'}</span>
                  </button>

                  {(showNewAddressForm || addresses.length === 0) && (
                    <form onSubmit={handleAddNewAddress} className="inline-address-form">
                      <div className="form-group-sm">
                        <label>Label</label>
                        <input
                          type="text"
                          placeholder="Home, Office"
                          value={newAddress.label}
                          onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group-sm">
                        <label>Pincode *</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          maxLength={6}
                          placeholder="700091"
                          value={newAddress.pincode}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, pincode: e.target.value })
                          }
                          required
                        />
                      </div>

                      <div className="form-group-sm form-full">
                        <label>Flat / House No. / Street *</label>
                        <input
                          type="text"
                          autoComplete="street-address"
                          placeholder="House #12, Rose Villa, Park Street"
                          value={newAddress.addressLine1}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, addressLine1: e.target.value })
                          }
                          required
                        />
                      </div>

                      <div className="form-group-sm form-full">
                        <label>Landmark (optional)</label>
                        <input
                          type="text"
                          placeholder="Near City Park"
                          value={newAddress.addressLine2}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, addressLine2: e.target.value })
                          }
                        />
                      </div>

                      <div className="form-group-sm">
                        <label>City *</label>
                        <input
                          type="text"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group-sm">
                        <label>State *</label>
                        <input
                          type="text"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-full">
                        <button type="submit" className="btn-save-address">
                          Save & use this address
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>

            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">2</div>
                <h2 className="step-title">Payment method</h2>
              </div>

              <div className="payment-methods-stack">
                <div
                  className={`payment-method-card ${
                    paymentMethod === 'CASH_ON_DELIVERY' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  role="radio"
                  aria-checked={paymentMethod === 'CASH_ON_DELIVERY'}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setPaymentMethod('CASH_ON_DELIVERY');
                  }}
                >
                  <div className="payment-radio-circle">
                    {paymentMethod === 'CASH_ON_DELIVERY' && (
                      <div className="payment-radio-inner" />
                    )}
                  </div>
                  <Banknote size={22} color="#15803d" />
                  <div className="payment-info">
                    <p className="payment-title">Cash on delivery (COD)</p>
                    <p className="payment-desc">Pay cash or scan UPI QR when your order arrives</p>
                  </div>
                </div>

                <div
                  className={`payment-method-card ${
                    paymentMethod === 'RAZORPAY' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('RAZORPAY')}
                  role="radio"
                  aria-checked={paymentMethod === 'RAZORPAY'}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setPaymentMethod('RAZORPAY');
                  }}
                >
                  <div className="payment-radio-circle">
                    {paymentMethod === 'RAZORPAY' && <div className="payment-radio-inner" />}
                  </div>
                  <CreditCard size={22} color="#ea580c" />
                  <div className="payment-info">
                    <p className="payment-title">Online payment (Razorpay)</p>
                    <p className="payment-desc">UPI, Google Pay, PhonePe, cards & net banking</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">3</div>
                <h2 className="step-title">Delivery notes (optional)</h2>
              </div>
              <div className="form-group-sm">
                <textarea
                  rows={2}
                  placeholder="Ring twice, leave with security guard, no papaya..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="checkout-right-col">
            <div className="checkout-summary-card">
              <h2>Order summary</h2>

              <div className="summary-items-scroll">
                {items.map((item) => {
                  const regularUnitPrice = Number(item.product?.price || item.price || 0);
                  const effectiveUnitPrice = Number(item.product?.salePrice || item.price || 0);
                  const itemDiscount = regularUnitPrice > effectiveUnitPrice;
                  const imgSrc = resolveProductImage(item.product?.imageUrl);

                  return (
                    <div key={item.id} className="summary-mini-item">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.product.name}
                          className="mini-item-img"
                          onError={(e) => handleProductImageError(e, item.product?.imageUrl)}
                        />
                      ) : (
                        <div className="mini-item-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          🥗
                        </div>
                      )}
                      <div className="mini-item-info">
                        <p className="mini-item-name">{item.product?.name || 'Fresh item'}</p>
                        <p className="mini-item-qty">Qty: {item.quantity}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {itemDiscount && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', textDecoration: 'line-through' }}>
                            ₹{(regularUnitPrice * item.quantity).toFixed(2)}
                          </div>
                        )}
                        <span className="mini-item-price">
                          ₹{(item.subtotal || effectiveUnitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="summary-row">
                <span>Subtotal (MRP)</span>
                <span>₹{subtotalBeforeDiscount.toFixed(2)}</span>
              </div>

              {totalSavings > 0 && (
                <div className="summary-row">
                  <span style={{ color: 'var(--leaf-green)', fontWeight: 700 }}>Savings</span>
                  <span style={{ color: 'var(--leaf-green)' }}>-₹{totalSavings.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Item total</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Delivery fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="free-delivery-badge">FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total-row">
                <span className="total-label">Total to pay</span>
                <span className="total-amount-val">₹{finalTotal.toFixed(2)}</span>
              </div>

              <button
                type="button"
                className="btn-place-order"
                onClick={handlePlaceOrder}
                disabled={isSubmitting || items.length === 0 || !isOnline}
              >
                <span>
                  {!isOnline
                    ? 'Offline — reconnect to order'
                    : isSubmitting
                      ? 'Placing order...'
                      : 'Place order now'}
                </span>
                <ArrowRight size={18} />
              </button>

              <div className="cart-perks">
                <div className="perk-item">
                  <ShieldCheck size={16} color="#15803d" />
                  <span>Freshness guarantee · Hygienically sealed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="mobile-sticky-cta no-bottom-nav">
        <div className="mobile-sticky-total">
          <span>Total to pay</span>
          <strong>₹{finalTotal.toFixed(0)}</strong>
        </div>
        <button
          type="button"
          className="btn-place-order"
          onClick={handlePlaceOrder}
          disabled={isSubmitting || items.length === 0 || !isOnline}
        >
          <span>{!isOnline ? 'Offline' : isSubmitting ? 'Placing...' : 'Place order'}</span>
          <ArrowRight size={17} />
        </button>
      </div>

      <Footer />
    </div>
  );
}
