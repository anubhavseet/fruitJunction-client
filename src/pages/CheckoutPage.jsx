import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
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
  MapPin,
  CreditCard,
  Banknote,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  User as UserIcon,
  Phone,
  Mail,
  Home,
} from 'lucide-react';
import './CheckoutPage.css';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, totalAmount, cartCount, clearCart } = useCart();
  const { user, isAuthenticated, register, login } = useAuth();
  const navigate = useNavigate();

  const { data: addressData, refetch: refetchAddresses } = useQuery(GET_MY_ADDRESSES, {
    skip: !isAuthenticated,
    fetchPolicy: 'cache-and-network',
  });
  const addresses = addressData?.myAddresses || [];

  const [addAddressMutation] = useMutation(ADD_ADDRESS_MUTATION);
  const [createOrderMutation] = useMutation(CREATE_ORDER);
  const [createPaymentOrderMutation] = useMutation(CREATE_PAYMENT_ORDER);
  const [verifyPaymentMutation] = useMutation(VERIFY_PAYMENT);

  // Authenticated address selection state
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

  // Guest details form state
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

  // Auto-select default or first address for logged-in users
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr.id);
    }
  }, [addresses, selectedAddressId]);

  const deliveryFee = totalAmount > 299 || totalAmount === 0 ? 0 : 40;
  const finalTotal = totalAmount + deliveryFee;

  // Calculate Subtotal Before and After Discounts (Requirement #7)
  const subtotalBeforeDiscount = items.reduce(
    (sum, item) => sum + (Number(item.product?.price || item.price || 0) * item.quantity),
    0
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
        toast.success('Address saved successfully');
        setShowNewAddressForm(false);
        setSelectedAddressId(data.addAddress.id);
        refetchAddresses();
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty. Please add items to proceed.');
      navigate('/menu');
      return;
    }

    setIsSubmitting(true);

    try {
      let formattedAddress = '';
      let currentUser = user;

      // 1. If user is NOT logged in, register or authenticate guest user
      if (!isAuthenticated || !currentUser) {
        if (!guestDetails.name.trim() || !guestDetails.email.trim() || !guestDetails.phoneNumber.trim()) {
          toast.error('Please fill your Name, Email, and Phone Number');
          setIsSubmitting(false);
          return;
        }

        if (!guestDetails.addressLine1.trim() || !guestDetails.city.trim() || !guestDetails.pincode.trim()) {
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
          // If already registered, try logging in
          if (regErr?.message?.toLowerCase()?.includes('already exists') || regErr?.message?.toLowerCase()?.includes('duplicate')) {
            try {
              const loginRes = await login(guestDetails.email.trim(), pass);
              currentUser = loginRes?.user;
            } catch {
              toast.error('An account with this email already exists. Please sign in or use another email.');
              setIsSubmitting(false);
              return;
            }
          } else {
            toast.error(regErr?.message || 'Failed to create guest user session');
            setIsSubmitting(false);
            return;
          }
        }
      } else {
        // Authenticated user address check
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

      // 2. Create order on backend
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

      // Clear local cart
      clearCart();

      // 3. Process payment method
      if (paymentMethod === 'CASH_ON_DELIVERY') {
        toast.success('Order placed successfully with Cash on Delivery!');
        navigate(`/order-confirmation/${order.id}`);
        return;
      }

      // 4. Online Razorpay payment
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Razorpay SDK failed to load. Your order is pending COD confirmation.');
        navigate(`/order-confirmation/${order.id}`);
        return;
      }

      try {
        const { data: payData } = await createPaymentOrderMutation({
          variables: { orderId: order.id },
        });

        const { razorpayOrderId, amount, currency, keyId } = payData.createPaymentOrder;

        const options = {
          key: keyId || 'rzp_test_placeholder',
          amount: amount,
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
              toast.success('Payment verified successfully!');
              navigate(`/order-confirmation/${order.id}`);
            } catch {
              toast.error('Payment verification failed');
              navigate(`/order-confirmation/${order.id}`);
            }
          },
          prefill: {
            name: currentUser?.name || guestDetails.name,
            email: currentUser?.email || guestDetails.email,
            contact: currentUser?.phoneNumber?.toString() || guestDetails.phoneNumber,
          },
          theme: {
            color: '#ea580c',
          },
          modal: {
            ondismiss: () => {
              toast.info('Payment window closed. Order created as pending.');
              navigate(`/order-confirmation/${order.id}`);
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (payErr) {
        toast.info('Order placed! Redirecting to confirmation page...');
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
          <p className="checkout-subtitle">Enter your delivery details and choose payment method</p>
        </div>

        <div className="checkout-grid">
          {/* Left Column: Form Steps */}
          <div className="checkout-left-col">
            {/* Step 1: User & Delivery Details (Handles both guests and logged-in users) */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">1</div>
                <h2 className="step-title">
                  {isAuthenticated ? 'Delivery Address' : "Your Details & Delivery Address"}
                </h2>
              </div>

              {!isAuthenticated ? (
                /* Guest User Details Form */
                <div className="guest-details-form-wrapper" style={{ marginTop: '1rem' }}>
                  <div style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', background: '#fff7ed', borderRadius: '12px', border: '1px solid #fed7aa', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: '#9a3412' }}>
                    <UserIcon size={16} />
                    <span>Checking out as Guest. Fill your details below to place your order seamlessly.</span>
                  </div>

                  <div className="inline-address-form">
                    <div className="form-group-sm">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={guestDetails.name}
                        onChange={(e) => setGuestDetails({ ...guestDetails, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={guestDetails.phoneNumber}
                        onChange={(e) => setGuestDetails({ ...guestDetails, phoneNumber: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm form-full">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        placeholder="john@example.com"
                        value={guestDetails.email}
                        onChange={(e) => setGuestDetails({ ...guestDetails, email: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm form-full">
                      <label>Delivery Address (Flat / House No. / Street) *</label>
                      <input
                        type="text"
                        placeholder="Flat 3A, Green Heights, Salt Lake"
                        value={guestDetails.addressLine1}
                        onChange={(e) => setGuestDetails({ ...guestDetails, addressLine1: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Landmark / Area (Optional)</label>
                      <input
                        type="text"
                        placeholder="Near City Center"
                        value={guestDetails.addressLine2}
                        onChange={(e) => setGuestDetails({ ...guestDetails, addressLine2: e.target.value })}
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>Pincode *</label>
                      <input
                        type="text"
                        placeholder="700064"
                        value={guestDetails.pincode}
                        onChange={(e) => setGuestDetails({ ...guestDetails, pincode: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>City *</label>
                      <input
                        type="text"
                        placeholder="Kolkata"
                        value={guestDetails.city}
                        onChange={(e) => setGuestDetails({ ...guestDetails, city: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group-sm">
                      <label>State *</label>
                      <input
                        type="text"
                        placeholder="West Bengal"
                        value={guestDetails.state}
                        onChange={(e) => setGuestDetails({ ...guestDetails, state: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Authenticated User Saved Addresses */
                <>
                  <div style={{ marginBottom: '1rem', color: '#475569', fontSize: '0.9rem' }}>
                    Signed in as <strong>{user?.name}</strong> ({user?.email})
                  </div>

                  {addresses.length > 0 && (
                    <div className="saved-addresses-grid">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`address-radio-card ${
                            selectedAddressId === addr.id ? 'selected' : ''
                          }`}
                          onClick={() => setSelectedAddressId(addr.id)}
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
                    <span>{showNewAddressForm ? 'Cancel New Address' : 'Add New Address'}</span>
                  </button>

                  {(showNewAddressForm || addresses.length === 0) && (
                    <form onSubmit={handleAddNewAddress} className="inline-address-form">
                      <div className="form-group-sm">
                        <label>Address Label</label>
                        <input
                          type="text"
                          placeholder="Home, Office, etc."
                          value={newAddress.label}
                          onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group-sm">
                        <label>Pincode *</label>
                        <input
                          type="text"
                          placeholder="700001"
                          value={newAddress.pincode}
                          onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group-sm form-full">
                        <label>Flat / House No. / Building / Street *</label>
                        <input
                          type="text"
                          placeholder="House #12, Rose Villa, Park Street"
                          value={newAddress.addressLine1}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, addressLine1: e.target.value })
                          }
                          required
                        />
                      </div>

                      <div className="form-group-sm form-full">
                        <label>Landmark / Area (Optional)</label>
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
                          placeholder="Kolkata"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group-sm">
                        <label>State *</label>
                        <input
                          type="text"
                          placeholder="West Bengal"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-full">
                        <button type="submit" className="btn-save-address">
                          Save & Use This Address
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>

            {/* Step 2: Payment Method (COD / Online) */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">2</div>
                <h2 className="step-title">Payment Method (COD / Online)</h2>
              </div>

              <div className="payment-methods-stack">
                <div
                  className={`payment-method-card ${
                    paymentMethod === 'CASH_ON_DELIVERY' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                >
                  <div className="payment-radio-circle">
                    {paymentMethod === 'CASH_ON_DELIVERY' && (
                      <div className="payment-radio-inner" />
                    )}
                  </div>
                  <Banknote size={24} className="text-green-600" />
                  <div className="payment-info">
                    <p className="payment-title">Cash on Delivery (COD)</p>
                    <p className="payment-desc">Pay cash or scan QR when your fresh delivery arrives</p>
                  </div>
                </div>

                <div
                  className={`payment-method-card ${
                    paymentMethod === 'RAZORPAY' ? 'selected' : ''
                  }`}
                  onClick={() => setPaymentMethod('RAZORPAY')}
                >
                  <div className="payment-radio-circle">
                    {paymentMethod === 'RAZORPAY' && <div className="payment-radio-inner" />}
                  </div>
                  <CreditCard size={24} className="text-amber-500" />
                  <div className="payment-info">
                    <p className="payment-title">Online Payment (Razorpay)</p>
                    <p className="payment-desc">UPI, Google Pay, PhonePe, Cards, Net Banking</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Instructions */}
            <div className="checkout-step-card">
              <div className="step-card-header">
                <div className="step-number">3</div>
                <h2 className="step-title">Delivery Instructions (Optional)</h2>
              </div>
              <div className="form-group-sm">
                <textarea
                  rows={2}
                  placeholder="e.g. Ring the bell twice, leave with security guard, extra lemon dressing..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary with Before & After Discount Breakdown (Document Spec #7) */}
          <div className="checkout-right-col">
            <div className="checkout-summary-card">
              <h2>Order Summary</h2>

              <div className="summary-items-scroll">
                {items.map((item) => {
                  const regularUnitPrice = Number(item.product?.price || item.price || 0);
                  const effectiveUnitPrice = Number(item.product?.salePrice || item.price || 0);
                  const itemDiscount = regularUnitPrice > effectiveUnitPrice;

                  return (
                    <div key={item.id} className="summary-mini-item">
                      {item.product?.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="mini-item-img"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="mini-item-img flex items-center justify-center text-lg">
                          🥗
                        </div>
                      )}
                      <div className="mini-item-info">
                        <p className="mini-item-name">{item.product?.name || 'Fresh Product'}</p>
                        <p className="mini-item-qty">Qty: {item.quantity}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {itemDiscount && (
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'line-through' }}>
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

              {/* Requirement #7: Subtotal before & after discount */}
              <div className="summary-row">
                <span>Subtotal (Before Discount)</span>
                <span>₹{subtotalBeforeDiscount.toFixed(2)}</span>
              </div>

              {totalSavings > 0 && (
                <div className="summary-row" style={{ color: '#16a34a' }}>
                  <span>Discounts / Savings</span>
                  <span style={{ fontWeight: '700' }}>-₹{totalSavings.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Subtotal (After Discount)</span>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>₹{totalAmount.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="free-delivery-badge">FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total-row">
                <span className="total-label">Total to Pay</span>
                <span className="total-amount-val">₹{finalTotal.toFixed(2)}</span>
              </div>

              <button
                type="button"
                className="btn-place-order"
                onClick={handlePlaceOrder}
                disabled={isSubmitting || items.length === 0}
              >
                <span>{isSubmitting ? 'Processing Order...' : 'Place Order Now'}</span>
                <ArrowRight size={18} />
              </button>

              <div className="cart-perks">
                <div className="perk-item">
                  <ShieldCheck size={16} className="text-green-600" />
                  <span>100% Safe & Verified Freshness Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
