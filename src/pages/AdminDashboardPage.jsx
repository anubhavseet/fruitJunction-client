import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client/react';
import { useAuth } from '../context/AuthContext';
import {
  GET_DASHBOARD_STATS,
  GET_ALL_ORDERS,
  GET_ALL_USERS,
  GET_ALL_PAYMENTS,
  GET_PRODUCTS,
  UPDATE_ORDER_STATUS,
  CREATE_PRODUCT,
  UPDATE_PRODUCT,
  DELETE_PRODUCT,
  GET_PRESIGNED_UPLOAD_URL,
} from '../lib/graphql/queries';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  CreditCard,
  Plus,
  Trash2,
  Edit2,
  Upload,
  ExternalLink,
  LogOut,
  X,
  TrendingUp,
  Clock,
  CheckCircle2,
  Calendar,
  Menu,
} from 'lucide-react';
import AdminSubscriptionsTab from '../components/AdminSubscriptionsTab';
import './AdminDashboard.css';

const CANONICAL_CATEGORIES = [
  'Fresh Fruit Bowls',
  'Healthy Salads',
  'Healthy Sprouts',
  'Fresh & Healthy Juices',
  'Healthy Dry Fruits & Nuts',
  'Healthy Seeds',
  'Detox & Wellness Drinks',
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectAdminTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  // Queries
  const { data: statsData, refetch: refetchStats } = useQuery(GET_DASHBOARD_STATS);
  const { data: ordersData, refetch: refetchOrders } = useQuery(GET_ALL_ORDERS);
  const { data: usersData } = useQuery(GET_ALL_USERS);
  const { data: paymentsData } = useQuery(GET_ALL_PAYMENTS);
  const { data: productsData, refetch: refetchProducts } = useQuery(GET_PRODUCTS);

  const stats = statsData?.dashboardStats;
  const orders = ordersData?.allOrders || [];
  const users = usersData?.users || [];
  const payments = paymentsData?.allPayments || [];
  const products = productsData?.products || [];

  // Mutations
  const [updateOrderStatusMutation] = useMutation(UPDATE_ORDER_STATUS);
  const [createProductMutation] = useMutation(CREATE_PRODUCT);
  const [updateProductMutation] = useMutation(UPDATE_PRODUCT);
  const [deleteProductMutation] = useMutation(DELETE_PRODUCT);
  const [getPresignedUrlMutation] = useMutation(GET_PRESIGNED_UPLOAD_URL);

  // Product Filters & Modal State
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('ALL');
  const [modalTab, setModalTab] = useState('basic');
  const [showProductModal, setShowProductModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [productForm, setProductForm] = useState({
    id: null,
    name: '',
    category: 'Fresh Fruit Bowls',
    price: '',
    salePrice: '',
    onSale: false,
    inStock: true,
    quantity: '250 Gms',
    imageUrl: '',
    description: '',
    detailedDescription: '',
    mixedFruitsAndJuice: '',
    ingredients: '',
    keyBenefits: '',
    preparation: 'Prepared fresh upon order with triple-ozonated wash',
    shelfLife: 'Best consumed on the same day',
    storage: 'Keep refrigerated at 4°C - 8°C',
    delivery: 'Fast delivered in kolkata',
  });

  // Orders Filter
  const [orderFilter, setOrderFilter] = useState('ALL');

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'ALL') return true;
    return o.status === orderFilter;
  });

  // Handle Order Status Change
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatusMutation({
        variables: {
          input: {
            orderId,
            status: newStatus,
          },
        },
      });
      toast.success(`Order #${orderId.slice(0, 6)} updated to ${newStatus}`);
      refetchOrders();
      refetchStats();
    } catch (err) {
      toast.error(err?.message || 'Failed to update order status');
    }
  };

  // Handle Image Upload (AWS S3 if configured, otherwise Local Server Storage via Multer)
  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { data } = await getPresignedUrlMutation({
        variables: {
          filename: file.name,
          fileType: file.type || 'image/jpeg',
        },
      });

      const { uploadUrl, fileUrl, isS3 } = data.getPresignedUploadUrl;

      // 1. If AWS S3 is active: direct PUT upload to S3
      if (isS3 && uploadUrl && !uploadUrl.includes('/api/')) {
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type || 'image/jpeg' },
          body: file,
        });
        setProductForm((prev) => ({ ...prev, imageUrl: fileUrl }));
        toast.success('Image uploaded to AWS S3 successfully!');
      } else {
        // 2. Local Server Storage fallback using Multer
        const formData = new FormData();
        formData.append('file', file);

        const targetEndpoint = uploadUrl?.startsWith('http')
          ? uploadUrl
          : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}${uploadUrl || '/api/admin/upload'}`;

        const response = await fetch(targetEndpoint, {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });

        if (!response.ok) {
          const errRes = await response.json().catch(() => ({}));
          throw new Error(errRes.message || `Upload failed with status ${response.status}`);
        }

        const resData = await response.json();
        setProductForm((prev) => ({ ...prev, imageUrl: resData.fileUrl }));
        toast.success('Image uploaded to local server storage successfully!');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      toast.error(err.message || 'Image upload failed. Using fallback URL.');
      setProductForm((prev) => ({
        ...prev,
        imageUrl: `/images/products/${file.name}`,
      }));
    } finally {
      setIsUploading(false);
    }
  };

  // Helper to parse comma/newline list into clean array
  const parseList = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    return val
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  };

  // Save / Update Product
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.category) {
      toast.error('Please enter name, category, and price');
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category,
      price: parseFloat(productForm.price),
      salePrice: productForm.salePrice ? parseFloat(productForm.salePrice) : null,
      onSale: Boolean(productForm.onSale),
      inStock: Boolean(productForm.inStock),
      quantity: productForm.quantity?.trim() || null,
      imageUrl: productForm.imageUrl?.trim() || null,
      description: productForm.description?.trim() || null,
      detailedDescription: productForm.detailedDescription?.trim() || null,
      mixedFruitsAndJuice: productForm.mixedFruitsAndJuice?.trim() || null,
      ingredients: parseList(productForm.ingredients),
      keyBenefits: parseList(productForm.keyBenefits),
      preparation: productForm.preparation?.trim() || null,
      shelfLife: productForm.shelfLife?.trim() || null,
      storage: productForm.storage?.trim() || null,
      delivery: productForm.delivery?.trim() || 'Fast delivered in kolkata',
    };

    try {
      if (productForm.id) {
        // Update
        await updateProductMutation({
          variables: {
            input: {
              id: parseInt(productForm.id, 10),
              ...payload,
            },
          },
        });
        toast.success(`"${productForm.name}" updated successfully`);
      } else {
        // Create
        await createProductMutation({
          variables: {
            input: payload,
          },
        });
        toast.success(`"${productForm.name}" created successfully`);
      }

      setShowProductModal(false);
      refetchProducts();
      refetchStats();
    } catch (err) {
      toast.error(err?.message || 'Failed to save product');
    }
  };

  // Quick Toggle Stock Status
  const handleToggleStock = async (prod) => {
    try {
      await updateProductMutation({
        variables: {
          input: {
            id: parseInt(prod.id, 10),
            inStock: !prod.inStock,
          },
        },
      });
      toast.success(`${prod.name} is now ${!prod.inStock ? 'In Stock' : 'Out of Stock'}`);
      refetchProducts();
    } catch (err) {
      toast.error('Failed to update stock status');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProductMutation({
        variables: { id },
      });
      toast.success('Product deleted');
      refetchProducts();
      refetchStats();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete product');
    }
  };

  const openCreateProduct = () => {
    setProductForm({
      id: null,
      name: '',
      category: 'Fresh Fruit Bowls',
      price: '',
      salePrice: '',
      onSale: false,
      inStock: true,
      quantity: '250 Gms',
      imageUrl: '',
      description: '',
      detailedDescription: '',
      mixedFruitsAndJuice: '',
      ingredients: '',
      keyBenefits: '',
      preparation: 'Prepared fresh upon order with triple-ozonated wash',
      shelfLife: 'Best consumed on the same day',
      storage: 'Keep refrigerated at 4°C - 8°C',
      delivery: 'Fast delivered in kolkata',
    });
    setModalTab('basic');
    setShowProductModal(true);
  };

  const openEditProduct = (prod) => {
    setProductForm({
      id: prod.id,
      name: prod.name || '',
      category: prod.category || 'Fresh Fruit Bowls',
      price: prod.price != null ? prod.price.toString() : '',
      salePrice: prod.salePrice != null ? prod.salePrice.toString() : '',
      onSale: Boolean(prod.onSale),
      inStock: prod.inStock ?? true,
      quantity: prod.quantity || (prod.details?.quantity || ''),
      imageUrl: prod.imageUrl || '',
      description: prod.description || '',
      detailedDescription: prod.detailedDescription || '',
      mixedFruitsAndJuice: prod.mixedFruitsAndJuice || '',
      ingredients: Array.isArray(prod.ingredients)
        ? prod.ingredients.join(', ')
        : (prod.ingredients || ''),
      keyBenefits: Array.isArray(prod.keyBenefits)
        ? prod.keyBenefits.join('\n')
        : (prod.keyBenefits || ''),
      preparation: prod.preparation || 'Prepared fresh upon order with triple-ozonated wash',
      shelfLife: prod.shelfLife || 'Best consumed on the same day',
      storage: prod.storage || 'Keep refrigerated at 4°C - 8°C',
      delivery: prod.delivery || 'Fast delivered in kolkata',
    });
    setModalTab('basic');
    setShowProductModal(true);
  };

  // Filtered Products for Table
  const filteredProducts = products.filter((p) => {
    const matchesCategory = productCategoryFilter === 'ALL' || p.category === productCategoryFilter;
    const matchesSearch =
      !productSearch ||
      p.name?.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category?.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.description?.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.mixedFruitsAndJuice?.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="admin-page-container">
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src="/icons/icon-192.png" alt="Logo" className="sidebar-logo-img" />
          <div style={{ flex: 1 }}>
            <h2 className="sidebar-title">
              Fruit Junction <span className="admin-badge">Admin</span>
            </h2>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`sidebar-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => selectAdminTab('overview')}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => selectAdminTab('products')}
          >
            <Package size={18} />
            <span>Products ({products.length})</span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => selectAdminTab('orders')}
          >
            <ShoppingBag size={18} />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => selectAdminTab('users')}
          >
            <Users size={18} />
            <span>Users ({users.length})</span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'payments' ? 'active' : ''}`}
            onClick={() => selectAdminTab('payments')}
          >
            <CreditCard size={18} />
            <span>Payments ({payments.length})</span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'subscriptions' ? 'active' : ''}`}
            onClick={() => selectAdminTab('subscriptions')}
          >
            <Calendar size={18} />
            <span>Subscriptions</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="btn-sidebar-store" target="_blank">
            <ExternalLink size={16} />
            <span>View Public Store</span>
          </Link>
          <button
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="btn-sidebar-store"
            style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={22} />
            </button>
            <h1 className="admin-topbar-title">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
          </div>
          <div className="admin-topbar-actions">
            <div className="admin-user-pill">
              <div className="admin-avatar">{user?.name ? user.name[0] : 'A'}</div>
              <span className="admin-name">{user?.name} (Admin)</span>
            </div>
          </div>
        </header>

        <div className="admin-content-inner">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              {/* Stat Cards */}
              <div className="stat-cards-grid">
                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-revenue">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Total Revenue</p>
                    <h3 className="stat-info-value">
                      ₹{Number(stats?.totalRevenue || 0).toFixed(2)}
                    </h3>
                    {Number(stats?.subscriptionRevenue || 0) > 0 && (
                      <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '2px 0 0' }}>
                        Includes ₹{Number(stats.subscriptionRevenue).toFixed(0)} from {stats.activeSubscriptions || 0} active subs
                      </p>
                    )}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-orders">
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Total Orders</p>
                    <h3 className="stat-info-value">{stats?.totalOrders ?? orders.length}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-pending">
                    <Clock size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Pending Orders</p>
                    <h3 className="stat-info-value">{stats?.pendingOrders ?? 0}</h3>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper stat-icon-users">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Registered Users</p>
                    <h3 className="stat-info-value">{stats?.activeUsers ?? users.length}</h3>
                  </div>
                </div>
              </div>

              {/* Recent Orders in Overview */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <h3 className="admin-card-title">Recent Orders</h3>
                  <button
                    className="btn-admin-primary"
                    onClick={() => setActiveTab('orders')}
                  >
                    View All Orders
                  </button>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Payment</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id}>
                          <td>
                            <strong>#{ord.id.slice(0, 8).toUpperCase()}</strong>
                          </td>
                          <td>{ord.user?.name || 'Customer'}</td>
                          <td>₹{Number(ord.totalAmount).toFixed(2)}</td>
                          <td>
                            <span
                              style={{
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: '#fef3c7',
                                color: '#b45309',
                              }}
                            >
                              {ord.status}
                            </span>
                          </td>
                          <td>
                            <span
                              style={{
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: ord.paymentStatus === 'PAID' ? '#dcfce7' : '#f1f5f9',
                                color: ord.paymentStatus === 'PAID' ? '#15803d' : '#64748b',
                              }}
                            >
                              {ord.paymentStatus}
                            </span>
                          </td>
                          <td>{new Date(ord.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="admin-card">
              <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 className="admin-card-title">Product Catalog Management</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    {products.length} total products • Add, update, and manage details, ingredients & benefits dynamically
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="catalog-search-input"
                    placeholder="Search by name or category..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  <button className="btn-admin-primary" onClick={openCreateProduct}>
                    <Plus size={16} />
                    <span>Add New Product</span>
                  </button>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div style={{ display: 'flex', gap: '0.4rem', padding: '0.75rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setProductCategoryFilter('ALL')}
                  style={{
                    background: productCategoryFilter === 'ALL' ? '#ea580c' : '#ffffff',
                    color: productCategoryFilter === 'ALL' ? '#ffffff' : '#475569',
                    border: '1px solid #cbd5e1',
                    borderRadius: '20px',
                    padding: '4px 12px',
                    fontSize: '0.78rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  All ({products.length})
                </button>
                {CANONICAL_CATEGORIES.map((cat) => {
                  const count = products.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProductCategoryFilter(cat)}
                      style={{
                        background: productCategoryFilter === cat ? '#ea580c' : '#ffffff',
                        color: productCategoryFilter === cat ? '#ffffff' : '#475569',
                        border: '1px solid #cbd5e1',
                        borderRadius: '20px',
                        padding: '4px 12px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price & Sale</th>
                      <th>Serving/Qty</th>
                      <th>Stock Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                          No products found matching your search.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((prod) => (
                        <tr key={prod.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              {prod.imageUrl ? (
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.name}
                                  style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '8px',
                                    objectFit: 'cover',
                                    border: '1px solid #e2e8f0',
                                  }}
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '8px',
                                    background: '#fef3c7',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                  }}
                                >
                                  🥗
                                </div>
                              )}
                              <div>
                                <strong style={{ color: '#0f172a', display: 'block' }}>{prod.name}</strong>
                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                  ID: #{prod.id} {prod.onSale && <span className="badge-on-sale">ON SALE</span>}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span
                              style={{
                                background: '#f1f5f9',
                                color: '#334155',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '0.78rem',
                                fontWeight: '600',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {prod.category}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: '700', color: '#0f172a' }}>
                              ₹{prod.salePrice ? prod.salePrice : prod.price}
                              {prod.salePrice && prod.salePrice < prod.price && (
                                <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.8rem', marginLeft: '6px' }}>
                                  ₹{prod.price}
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.82rem', color: '#475569', fontWeight: '600' }}>
                            {prod.quantity || '—'}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`stock-toggle-btn ${prod.inStock ? 'in-stock' : 'out-of-stock'}`}
                              onClick={() => handleToggleStock(prod)}
                              title="Click to toggle stock status"
                            >
                              {prod.inStock ? '✓ In Stock' : '✕ Out of Stock'}
                            </button>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button
                                onClick={() => openEditProduct(prod)}
                                style={{
                                  background: '#f1f5f9',
                                  border: 'none',
                                  padding: '7px 9px',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '0.78rem',
                                  fontWeight: '600',
                                  color: '#334155',
                                }}
                                title="Edit Product Details"
                              >
                                <Edit2 size={14} color="#334155" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                style={{
                                  background: '#fee2e2',
                                  border: 'none',
                                  padding: '7px 9px',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                }}
                                title="Delete Product"
                              >
                                <Trash2 size={14} color="#dc2626" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS */}
          {activeTab === 'orders' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h3 className="admin-card-title">Orders Management</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    Track, prepare, and change fulfillment status for customer orders
                  </p>
                </div>
                {/* Filter buttons */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setOrderFilter(st)}
                        style={{
                          background: orderFilter === st ? '#0f172a' : '#f1f5f9',
                          color: orderFilter === st ? '#fff' : '#475569',
                          border: 'none',
                          padding: '0.4rem 0.75rem',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        {st.replace(/_/g, ' ')}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer & Address</th>
                      <th>Items Ordered</th>
                      <th>Total</th>
                      <th>Change Status</th>
                      <th>Payment</th>
                      <th>Placed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td>
                          <strong>#{ord.id.slice(0, 8).toUpperCase()}</strong>
                        </td>
                        <td>
                          <div style={{ fontWeight: '600' }}>{ord.user?.name}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', maxWidth: '200px' }}>
                            {ord.deliveryAddress}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.82rem' }}>
                            {ord.items?.map((it) => (
                              <div key={it.id}>
                                {it.productName} × {it.quantity}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td>
                          <strong>₹{Number(ord.totalAmount).toFixed(2)}</strong>
                        </td>
                        <td>
                          <select
                            className="status-select-sm"
                            value={ord.status}
                            onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PREPARING">PREPARING</option>
                            <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                        <td>
                          <span
                            style={{
                              padding: '3px 8px',
                              borderRadius: '8px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: ord.paymentStatus === 'PAID' ? '#dcfce7' : '#fef3c7',
                              color: ord.paymentStatus === 'PAID' ? '#15803d' : '#b45309',
                            }}
                          >
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {new Date(ord.createdAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: USERS */}
          {activeTab === 'users' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="admin-card-title">Registered Users</h3>
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.userId}>
                        <td>
                          <strong>{u.name}</strong>
                        </td>
                        <td>{u.email}</td>
                        <td>+91 {u.phoneNumber}</td>
                        <td>
                          <span
                            style={{
                              background: u.role === 'ADMIN' ? '#fef3c7' : '#f1f5f9',
                              color: u.role === 'ADMIN' ? '#b45309' : '#475569',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                            }}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: u.isActive ? '#15803d' : '#dc2626', fontWeight: '700' }}>
                            {u.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3 className="admin-card-title">Razorpay Transactions Audit Log</h3>
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Reference</th>
                      <th>Payment ID</th>
                      <th>Razorpay Order ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                          No payment transactions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      payments.map((p) => {
                        const isSub = p.paymentType === 'SUBSCRIPTION';
                        const refId = isSub ? p.subscriptionId : p.orderId;
                        const statusStyle =
                          p.status === 'PAID'
                            ? { background: '#dcfce7', color: '#15803d' }
                            : p.status === 'PENDING'
                              ? { background: '#fef3c7', color: '#b45309' }
                              : { background: '#fee2e2', color: '#dc2626' };

                        return (
                          <tr key={p.id}>
                            <td>
                              <span
                                style={{
                                  padding: '3px 8px',
                                  borderRadius: '8px',
                                  fontSize: '0.72rem',
                                  fontWeight: '700',
                                  background: isSub ? '#fff7ed' : '#f1f5f9',
                                  color: isSub ? '#c2410c' : '#334155',
                                }}
                              >
                                {p.paymentType || 'ORDER'}
                              </span>
                            </td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                              {refId ? `#${refId.slice(0, 8).toUpperCase()}` : '—'}
                            </td>
                            <td>
                              <strong>{p.razorpayPaymentId || 'PENDING'}</strong>
                            </td>
                            <td style={{ fontFamily: 'monospace' }}>{p.razorpayOrderId}</td>
                            <td>
                              <strong>₹{Number(p.amount).toFixed(2)}</strong> {p.currency}
                            </td>
                            <td>
                              <span
                                style={{
                                  padding: '3px 8px',
                                  borderRadius: '8px',
                                  fontSize: '0.75rem',
                                  fontWeight: '700',
                                  ...statusStyle,
                                }}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              {new Date(p.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'subscriptions' && <AdminSubscriptionsTab />}
        </div>
      </div>

      {/* Product Add/Edit Modal */}
      {showProductModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">
                  {productForm.id ? `Edit: ${productForm.name}` : 'Add New Product to Catalog'}
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {productForm.id ? `Product ID #${productForm.id}` : 'Create a new dynamic fruit / salad item'}
                </span>
              </div>
              <button
                className="btn-close-modal"
                onClick={() => setShowProductModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Tabs Header */}
            <div className="modal-tabs">
              <button
                type="button"
                className={`modal-tab-btn ${modalTab === 'basic' ? 'active' : ''}`}
                onClick={() => setModalTab('basic')}
              >
                1. General & Pricing
              </button>
              <button
                type="button"
                className={`modal-tab-btn ${modalTab === 'descriptions' ? 'active' : ''}`}
                onClick={() => setModalTab('descriptions')}
              >
                2. Descriptions
              </button>
              <button
                type="button"
                className={`modal-tab-btn ${modalTab === 'ingredients' ? 'active' : ''}`}
                onClick={() => setModalTab('ingredients')}
              >
                3. Ingredients & Benefits
              </button>
              <button
                type="button"
                className={`modal-tab-btn ${modalTab === 'details' ? 'active' : ''}`}
                onClick={() => setModalTab('details')}
              >
                4. Handling & Delivery
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <div className="modal-body">
                {/* TAB 1: BASIC & PRICING */}
                {modalTab === 'basic' && (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g. Exotic Fruit Bowl Delight"
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                    </div>

                    <div className="form-grid-2">
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Category *
                        </label>
                        <select
                          value={productForm.category}
                          onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        >
                          {CANONICAL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Serving Weight / Quantity
                        </label>
                        <input
                          type="text"
                          value={productForm.quantity}
                          onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
                          placeholder="e.g. 250 Gms, 300 ML, 200g"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Regular Price (₹) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={productForm.price}
                          onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                          placeholder="199"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Discounted Sale Price (₹) (Optional)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={productForm.salePrice}
                          onChange={(e) => setProductForm({ ...productForm, salePrice: e.target.value })}
                          placeholder="149"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '2rem', background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>
                        <input
                          type="checkbox"
                          checked={productForm.inStock}
                          onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                        />
                        In Stock & Ready for Delivery
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>
                        <input
                          type="checkbox"
                          checked={productForm.onSale}
                          onChange={(e) => setProductForm({ ...productForm, onSale: e.target.checked })}
                        />
                        Mark as "ON SALE" badge
                      </label>
                    </div>

                    {/* Image URL & Upload */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Product Image Asset Path or URL
                      </label>
                      <input
                        type="text"
                        value={productForm.imageUrl}
                        onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                        placeholder="/images/products/amla_anar_juice.png or https://..."
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '0.5rem' }}
                      />

                      <label className="image-upload-dropzone" style={{ display: 'block' }}>
                        <Upload size={20} color="#ea580c" style={{ margin: '0 auto 6px' }} />
                        <p style={{ margin: 0, fontWeight: '600', fontSize: '0.85rem' }}>
                          {isUploading ? 'Uploading image...' : 'Or upload new image file (Local / S3)'}
                        </p>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>PNG, JPG or WEBP (Max 10MB)</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          style={{ display: 'none' }}
                          disabled={isUploading}
                        />
                      </label>

                      {productForm.imageUrl && (
                        <div className="image-preview-box" style={{ height: '120px' }}>
                          <img
                            src={productForm.imageUrl}
                            alt="Preview"
                            className="image-preview-img"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* TAB 2: DESCRIPTIONS */}
                {modalTab === 'descriptions' && (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Short Summary Description
                      </label>
                      <textarea
                        rows={3}
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        placeholder="Brief 1-2 sentence overview shown in product cards..."
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Detailed Full Description (Product Details Page)
                      </label>
                      <textarea
                        rows={6}
                        value={productForm.detailedDescription}
                        onChange={(e) => setProductForm({ ...productForm, detailedDescription: e.target.value })}
                        placeholder="Comprehensive explanation of nutritional value, fresh sourcing, and health properties..."
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                    </div>
                  </>
                )}

                {/* TAB 3: INGREDIENTS & BENEFITS */}
                {modalTab === 'ingredients' && (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Mixed Fruits & Juices Overview ("More Info" Modal)
                      </label>
                      <textarea
                        rows={3}
                        value={productForm.mixedFruitsAndJuice}
                        onChange={(e) => setProductForm({ ...productForm, mixedFruitsAndJuice: e.target.value })}
                        placeholder="e.g. Mixed Fresh Fruits: Apple, Mango, Kiwi, Pomegranate, Banana blended with light Honey-Yogurt."
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        This is shown immediately when a user clicks the "More Info" button on any product card.
                      </span>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Individual Ingredients List (Comma-separated or lines)
                      </label>
                      <textarea
                        rows={4}
                        value={productForm.ingredients}
                        onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                        placeholder="Fresh Malai Paneer, Organic Chia Seeds, Bell Peppers, English Cucumber, Cherry Tomatoes"
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                        Key Health Benefits (One bullet point per line)
                      </label>
                      <textarea
                        rows={5}
                        value={productForm.keyBenefits}
                        onChange={(e) => setProductForm({ ...productForm, keyBenefits: e.target.value })}
                        placeholder={"Provides 28g pure protein for muscle repair\nRich in Omega-3 fatty acids\nStrengthens immunity naturally\nZero added sugars, no preservatives"}
                        style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        These appear as verified green checkmark bullets in the "Key Benefits" section of the details page.
                      </span>
                    </div>
                  </>
                )}

                {/* TAB 4: HANDLING & DELIVERY */}
                {modalTab === 'details' && (
                  <>
                    <div className="form-grid-2">
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Preparation Method
                        </label>
                        <input
                          type="text"
                          value={productForm.preparation}
                          onChange={(e) => setProductForm({ ...productForm, preparation: e.target.value })}
                          placeholder="e.g. Prepared fresh upon order with triple-ozonated wash"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Shelf Life
                        </label>
                        <input
                          type="text"
                          value={productForm.shelfLife}
                          onChange={(e) => setProductForm({ ...productForm, shelfLife: e.target.value })}
                          placeholder="e.g. Best consumed on the same day"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>
                    </div>

                    <div className="form-grid-2">
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Storage Instructions
                        </label>
                        <input
                          type="text"
                          value={productForm.storage}
                          onChange={(e) => setProductForm({ ...productForm, storage: e.target.value })}
                          placeholder="e.g. Keep refrigerated at 4°C - 8°C"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '4px' }}>
                          Delivery Area
                        </label>
                        <input
                          type="text"
                          value={productForm.delivery}
                          onChange={(e) => setProductForm({ ...productForm, delivery: e.target.value })}
                          placeholder="e.g. Fast delivered in kolkata"
                          style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  style={{
                    background: '#f1f5f9',
                    border: 'none',
                    padding: '0.6rem 1.25rem',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-admin-primary"
                  disabled={isUploading}
                >
                  {productForm.id ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
