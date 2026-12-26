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
  ADMIN_UPDATE_USER,
  CREATE_PRODUCT,
  UPDATE_PRODUCT,
  DELETE_PRODUCT,
  GET_PRESIGNED_UPLOAD_URL,
  GET_WHATSAPP_STATUS,
  START_WHATSAPP_CHAT,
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
  RefreshCw,
  Download,
  Phone,
  ArrowRight,
  AlertCircle,
  MessageSquare,
  FileText,
} from 'lucide-react';
import AdminSubscriptionsTab from '../components/AdminSubscriptionsTab';
import AdminWhatsAppTab from '../components/AdminWhatsAppTab';
import AdminBlogTab from '../components/AdminBlogTab';
import './AdminDashboard.css';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.VITE_GRAPHQL_URI
    ? import.meta.env.VITE_GRAPHQL_URI.replace(/\/graphql\/?$/, '')
    : 'http://localhost:3000')
).replace(/\/$/, '');

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

const NEXT_STAGE_MAP = {
  PENDING: { status: 'CONFIRMED', label: 'Confirm' },
  CONFIRMED: { status: 'PREPARING', label: 'Prepare' },
  PREPARING: { status: 'OUT_FOR_DELIVERY', label: 'Dispatch' },
  OUT_FOR_DELIVERY: { status: 'DELIVERED', label: 'Deliver' },
};

function escapeCsvCell(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename, headers, rows) {
  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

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
  const { data: statsData, error: statsError, refetch: refetchStats } = useQuery(GET_DASHBOARD_STATS, { fetchPolicy: 'network-only' });
  const { data: ordersData, error: ordersError, refetch: refetchOrders } = useQuery(GET_ALL_ORDERS, { fetchPolicy: 'network-only' });
  const { data: usersData, error: usersError, refetch: refetchUsers } = useQuery(GET_ALL_USERS, { fetchPolicy: 'network-only' });
  const { data: paymentsData, error: paymentsError, refetch: refetchPayments } = useQuery(GET_ALL_PAYMENTS, { fetchPolicy: 'network-only' });
  const { data: productsData, error: productsError, refetch: refetchProducts } = useQuery(GET_PRODUCTS, { fetchPolicy: 'network-only' });
  const { data: waStatusData } = useQuery(GET_WHATSAPP_STATUS, { fetchPolicy: 'network-only', pollInterval: 20000 });
  const [startWhatsAppChat] = useMutation(START_WHATSAPP_CHAT);
  const [initialWhatsAppConvId, setInitialWhatsAppConvId] = useState(null);
  const waUnreadTotal = waStatusData?.whatsappStatus?.unreadTotal || 0;

  const handleOpenInPanelChat = async (phone, customerName, userId) => {
    try {
      const { data } = await startWhatsAppChat({
        variables: { input: { phone: String(phone), customerName, userId } },
      });
      const convId = data?.startWhatsAppChat?.id;
      if (convId) {
        setInitialWhatsAppConvId(convId);
        selectAdminTab('messages');
      }
    } catch (err) {
      toast.error(err?.message || 'Could not open WhatsApp chat');
    }
  };

  const stats = statsData?.dashboardStats;
  const orders = ordersData?.allOrders || [];
  const users = usersData?.users || [];
  const payments = paymentsData?.allPayments || [];
  const products = productsData?.products || [];
  const apiError = statsError || ordersError || usersError || paymentsError || productsError;
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchStats(),
        refetchOrders(),
        refetchUsers(),
        refetchPayments(),
        refetchProducts(),
      ]);
      toast.success('Admin data refreshed');
    } catch {
      toast.error('Some data failed to refresh');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Mutations
  const [updateOrderStatusMutation] = useMutation(UPDATE_ORDER_STATUS);
  const [adminUpdateUserMutation] = useMutation(ADMIN_UPDATE_USER);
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

  // Orders Filters
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderPaymentStatusFilter, setOrderPaymentStatusFilter] = useState('ALL');
  const [orderPaymentMethodFilter, setOrderPaymentMethodFilter] = useState('ALL');

  // Users Filters
  const [userSearch, setUserSearch] = useState('');

  // Payments Filters
  const [paymentTypeFilter, setPaymentTypeFilter] = useState('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');
  const [paymentReviewOnly, setPaymentReviewOnly] = useState(false);
  const [paymentSearch, setPaymentSearch] = useState('');

  const orderStatusCounts = ORDER_STATUSES.reduce((acc, st) => {
    acc[st] = orders.filter((o) => o.status === st).length;
    return acc;
  }, {});

  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'ALL' && o.status !== orderFilter) return false;
    if (orderPaymentStatusFilter !== 'ALL' && o.paymentStatus !== orderPaymentStatusFilter) return false;
    if (orderPaymentMethodFilter !== 'ALL' && o.paymentMethod !== orderPaymentMethodFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id?.toLowerCase().includes(q) ||
      o.user?.name?.toLowerCase().includes(q) ||
      o.user?.email?.toLowerCase().includes(q) ||
      String(o.user?.phoneNumber || '').includes(q) ||
      o.deliveryAddress?.toLowerCase().includes(q) ||
      o.notes?.toLowerCase().includes(q)
    );
  });

  const userById = users.reduce((acc, u) => {
    acc[u.userId] = u;
    return acc;
  }, {});

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      String(u.phoneNumber || '').includes(q)
    );
  });

  const filteredPayments = payments.filter((p) => {
    if (paymentTypeFilter !== 'ALL' && (p.paymentType || 'ORDER') !== paymentTypeFilter) return false;
    if (paymentStatusFilter !== 'ALL' && p.status !== paymentStatusFilter) return false;
    if (paymentReviewOnly && !p.needsManualReview) return false;
    const q = paymentSearch.trim().toLowerCase();
    if (!q) return true;
    const cust = userById[p.userId];
    return (
      p.razorpayOrderId?.toLowerCase().includes(q) ||
      p.razorpayPaymentId?.toLowerCase().includes(q) ||
      p.razorpayRefundId?.toLowerCase().includes(q) ||
      p.orderId?.toLowerCase().includes(q) ||
      p.subscriptionId?.toLowerCase().includes(q) ||
      p.failureReason?.toLowerCase().includes(q) ||
      p.reviewNote?.toLowerCase().includes(q) ||
      cust?.name?.toLowerCase().includes(q) ||
      cust?.email?.toLowerCase().includes(q)
    );
  });

  const paidPaymentsTotal = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const pendingPaymentsCount = payments.filter((p) => p.status === 'PENDING').length;
  const failedPaymentsCount = payments.filter((p) => p.status === 'FAILED').length;
  const reviewPaymentsCount = payments.filter((p) => p.needsManualReview).length;

  // Handle Order Status / Payment Status Change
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
      toast.success(`Order #${orderId.slice(0, 8).toUpperCase()} updated to ${newStatus.replace(/_/g, ' ')}`);
      refetchOrders();
      refetchStats();
    } catch (err) {
      toast.error(err?.message || 'Failed to update order status');
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      await updateOrderStatusMutation({
        variables: {
          input: {
            orderId,
            paymentStatus: newPaymentStatus,
          },
        },
      });
      toast.success(`Payment for #${orderId.slice(0, 8).toUpperCase()} marked ${newPaymentStatus}`);
      refetchOrders();
      refetchStats();
      refetchPayments();
    } catch (err) {
      toast.error(err?.message || 'Failed to update payment status');
    }
  };

  const handleExportOrdersCsv = () => {
    downloadCsvFile(
      `fruit-junction-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Customer', 'Phone', 'Email', 'Address', 'Items', 'Subtotal', 'Delivery Fee', 'Total', 'Method', 'Payment Status', 'Order Status', 'Razorpay Payment ID', 'Notes', 'Placed At'],
      filteredOrders.map((o) => [
        o.id,
        o.user?.name,
        o.user?.phoneNumber,
        o.user?.email,
        o.deliveryAddress,
        (o.items || []).map((i) => `${i.productName} x${i.quantity}`).join('; '),
        (Number(o.totalAmount || 0) - Number(o.deliveryFee || 0)).toFixed(2),
        Number(o.deliveryFee || 0).toFixed(2),
        Number(o.totalAmount || 0).toFixed(2),
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        o.razorpayPaymentId || '',
        o.notes || '',
        o.createdAt,
      ]),
    );
  };

  const handleAdminUpdateUser = async (targetUser, patch) => {
    try {
      await adminUpdateUserMutation({
        variables: {
          input: {
            userId: targetUser.userId,
            ...patch,
          },
        },
      });
      toast.success(`Updated ${targetUser.name}`);
      refetchUsers();
      refetchStats();
    } catch (err) {
      toast.error(err?.message || 'Failed to update user');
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
          : `${API_BASE_URL}${uploadUrl || '/api/admin/upload'}`;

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
    } catch {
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
          <button
            className={`sidebar-nav-btn ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => selectAdminTab('messages')}
          >
            <MessageSquare size={18} />
            <span>
              Messages{waUnreadTotal > 0 ? ` (${waUnreadTotal})` : ''}
            </span>
          </button>
          <button
            className={`sidebar-nav-btn ${activeTab === 'blog' ? 'active' : ''}`}
            onClick={() => selectAdminTab('blog')}
          >
            <FileText size={18} />
            <span>Blog</span>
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
          <div className="admin-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={isRefreshing}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#fff',
                color: '#334155',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: isRefreshing ? 'not-allowed' : 'pointer',
              }}
            >
              <RefreshCw size={14} /> {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <div className="admin-user-pill">
              <div className="admin-avatar">{user?.name ? user.name[0] : 'A'}</div>
              <span className="admin-name">{user?.name} (Admin)</span>
            </div>
          </div>
        </header>

        <div className="admin-content-inner">
          {apiError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                padding: '0.85rem 1.1rem',
                marginBottom: '1rem',
                borderRadius: '12px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '0.88rem',
                fontWeight: '600',
              }}
            >
              <AlertCircle size={18} />
              <span>API error: {apiError.message}. Check your session or click Refresh.</span>
            </div>
          )}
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

                <div className="stat-card" onClick={() => selectAdminTab('subscriptions')} style={{ cursor: 'pointer' }}>
                  <div className="stat-icon-wrapper" style={{ background: '#fff7ed', color: '#ea580c' }}>
                    <Calendar size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Active Subscriptions</p>
                    <h3 className="stat-info-value">{stats?.activeSubscriptions ?? 0}</h3>
                    <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '2px 0 0' }}>
                      ₹{Number(stats?.subscriptionRevenue || 0).toFixed(0)} paid
                    </p>
                  </div>
                </div>

                <div className="stat-card" onClick={() => { setOrderFilter('DELIVERED'); selectAdminTab('orders'); }} style={{ cursor: 'pointer' }}>
                  <div className="stat-icon-wrapper" style={{ background: '#dcfce7', color: '#15803d' }}>
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Delivered Orders</p>
                    <h3 className="stat-info-value">{stats?.deliveredOrders ?? orderStatusCounts.DELIVERED ?? 0}</h3>
                  </div>
                </div>

                <div className="stat-card" onClick={() => selectAdminTab('products')} style={{ cursor: 'pointer' }}>
                  <div className="stat-icon-wrapper" style={{ background: '#f1f5f9', color: '#334155' }}>
                    <Package size={24} />
                  </div>
                  <div>
                    <p className="stat-info-title">Menu Products</p>
                    <h3 className="stat-info-value">{stats?.totalProducts ?? products.length}</h3>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <button
                  type="button"
                  className="btn-admin-primary"
                  onClick={() => { setOrderFilter('PENDING'); selectAdminTab('orders'); }}
                >
                  Pending Orders ({orderStatusCounts.PENDING || 0})
                </button>
                <button
                  type="button"
                  onClick={() => selectAdminTab('subscriptions')}
                  style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: '700', fontSize: '0.86rem', cursor: 'pointer' }}
                >
                  Morning Dispatch
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentStatusFilter('PENDING'); selectAdminTab('payments'); }}
                  style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: '700', fontSize: '0.86rem', cursor: 'pointer' }}
                >
                  Pending Payments ({pendingPaymentsCount})
                </button>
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
              <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 className="admin-card-title">Orders Management ({filteredOrders.length})</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    Track, search, advance fulfillment stages, and update payment status (COD / Razorpay)
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="catalog-search-input"
                    placeholder="Search ID, name, phone, address..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  <select
                    value={orderPaymentMethodFilter}
                    onChange={(e) => setOrderPaymentMethodFilter(e.target.value)}
                    aria-label="Filter by payment method"
                    style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.82rem' }}
                  >
                    <option value="ALL">All Methods</option>
                    <option value="RAZORPAY">Razorpay</option>
                    <option value="CASH_ON_DELIVERY">COD</option>
                  </select>
                  <select
                    value={orderPaymentStatusFilter}
                    onChange={(e) => setOrderPaymentStatusFilter(e.target.value)}
                    aria-label="Filter by payment status"
                    style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.82rem' }}
                  >
                    <option value="ALL">All Payments</option>
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>{ps}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    disabled={filteredOrders.length === 0}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.45rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      fontWeight: '700',
                      fontSize: '0.82rem',
                      cursor: filteredOrders.length ? 'pointer' : 'not-allowed',
                    }}
                  >
                    <Download size={14} /> CSV
                  </button>
                </div>
              </div>

              {/* Status filter pills with counts */}
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', padding: '0.75rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <button
                  type="button"
                  onClick={() => setOrderFilter('ALL')}
                  style={{
                    background: orderFilter === 'ALL' ? '#0f172a' : '#fff',
                    color: orderFilter === 'ALL' ? '#fff' : '#475569',
                    border: '1px solid #cbd5e1',
                    padding: '0.35rem 0.7rem',
                    borderRadius: '999px',
                    fontSize: '0.76rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  ALL ({orders.length})
                </button>
                {ORDER_STATUSES.map((st) => (
                  <button
                    type="button"
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    style={{
                      background: orderFilter === st ? '#0f172a' : '#fff',
                      color: orderFilter === st ? '#fff' : '#475569',
                      border: '1px solid #cbd5e1',
                      padding: '0.35rem 0.7rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {st.replace(/_/g, ' ')} ({orderStatusCounts[st] || 0})
                  </button>
                ))}
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer & Address</th>
                      <th>Items Ordered</th>
                      <th>Total</th>
                      <th>Fulfillment Stage</th>
                      <th>Payment</th>
                      <th>Placed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                          No orders match your current filters.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const nextStage = NEXT_STAGE_MAP[ord.status];
                        const phoneDigits = String(ord.user?.phoneNumber || '').replace(/\D/g, '').slice(-10);
                        return (
                          <tr key={ord.id}>
                            <td>
                              <strong>#{ord.id.slice(0, 8).toUpperCase()}</strong>
                              {ord.razorpayPaymentId && (
                                <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'monospace' }}>
                                  {ord.razorpayPaymentId}
                                </div>
                              )}
                            </td>
                            <td>
                              <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <span>{ord.user?.name || 'Customer'}</span>
                                {phoneDigits.length === 10 && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenInPanelChat(phoneDigits, ord.user?.name, ord.user?.userId)}
                                      style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.72rem', color: '#ea580c', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '6px', padding: '1px 6px', fontWeight: '700', cursor: 'pointer' }}
                                    >
                                      <MessageSquare size={11} /> Chat
                                    </button>
                                    <a
                                      href={`https://wa.me/91${phoneDigits}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.74rem', color: '#16a34a', fontWeight: '700', textDecoration: 'none' }}
                                    >
                                      <Phone size={12} /> {phoneDigits}
                                    </a>
                                  </>
                                )}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#64748b', maxWidth: '220px' }}>
                                {ord.deliveryAddress}
                              </div>
                              {ord.notes && (
                                <div style={{ fontSize: '0.74rem', color: '#b45309', marginTop: '2px' }}>
                                  Note: {ord.notes}
                                </div>
                              )}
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
                              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                {Number(ord.deliveryFee || 0) > 0
                                  ? `Incl. ₹${Number(ord.deliveryFee).toFixed(0)} del.`
                                  : 'Free del.'}
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-start' }}>
                                <select
                                  className="status-select-sm"
                                  aria-label={`Order status for ${ord.id.slice(0, 8)}`}
                                  value={ord.status}
                                  onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                                  ))}
                                </select>
                                {nextStage && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(ord.id, nextStage.status)}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px',
                                      border: 'none',
                                      background: '#fff7ed',
                                      color: '#ea580c',
                                      fontSize: '0.72rem',
                                      fontWeight: '700',
                                      padding: '3px 8px',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    {nextStage.label} <ArrowRight size={11} />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#475569' }}>
                                  {ord.paymentMethod === 'CASH_ON_DELIVERY' ? 'COD' : 'RAZORPAY'}
                                </span>
                                <select
                                  className="status-select-sm"
                                  aria-label={`Payment status for ${ord.id.slice(0, 8)}`}
                                  value={ord.paymentStatus}
                                  onChange={(e) => handlePaymentStatusChange(ord.id, e.target.value)}
                                  style={{
                                    background:
                                      ord.paymentStatus === 'PAID'
                                        ? '#dcfce7'
                                        : ord.paymentStatus === 'FAILED' || ord.paymentStatus === 'REFUNDED'
                                          ? '#fee2e2'
                                          : '#fef3c7',
                                    color:
                                      ord.paymentStatus === 'PAID'
                                        ? '#15803d'
                                        : ord.paymentStatus === 'FAILED' || ord.paymentStatus === 'REFUNDED'
                                          ? '#b91c1c'
                                          : '#b45309',
                                    fontWeight: '700',
                                  }}
                                >
                                  {PAYMENT_STATUSES.map((ps) => (
                                    <option key={ps} value={ps}>{ps}</option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td style={{ fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                              {new Date(ord.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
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

          {/* TAB 4: USERS */}
          {activeTab === 'users' && (
            <div className="admin-card">
              <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 className="admin-card-title">Registered Users ({filteredUsers.length})</h3>
                  <p style={{ color: '#64748b', fontSize: '0.84rem' }}>
                    Manage customer roles, account access, and direct WhatsApp contact
                  </p>
                </div>
                <input
                  type="text"
                  className="catalog-search-input"
                  placeholder="Search name, email, phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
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
                    {filteredUsers.map((u) => {
                      const isSelf = u.userId === user?.userId;
                      const digits = String(u.phoneNumber || '').replace(/\D/g, '').slice(-10);
                      return (
                        <tr key={u.userId}>
                          <td>
                            <strong>{u.name}</strong> {isSelf && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>(You)</span>}
                          </td>
                          <td>{u.email}</td>
                          <td>
                            {digits.length === 10 ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenInPanelChat(digits, u.name, u.userId)}
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.72rem', color: '#ea580c', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '6px', padding: '1px 6px', fontWeight: '700', cursor: 'pointer' }}
                                >
                                  <MessageSquare size={11} /> Chat
                                </button>
                                <a
                                  href={`https://wa.me/91${digits}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ color: '#16a34a', fontWeight: '600', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                >
                                  <Phone size={12} /> +91 {digits}
                                </a>
                              </div>
                            ) : (
                              `+91 ${u.phoneNumber}`
                            )}
                          </td>
                          <td>
                            <select
                              className="status-select-sm"
                              disabled={isSelf}
                              aria-label={`Role for ${u.name}`}
                              value={u.role}
                              onChange={(e) => handleAdminUpdateUser(u, { role: e.target.value })}
                            >
                              <option value="CUSTOMER">CUSTOMER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleAdminUpdateUser(u, { isActive: !u.isActive })}
                              style={{
                                border: 'none',
                                borderRadius: '999px',
                                padding: '4px 10px',
                                fontSize: '0.76rem',
                                fontWeight: '700',
                                background: u.isActive ? '#dcfce7' : '#fee2e2',
                                color: u.isActive ? '#15803d' : '#dc2626',
                                cursor: isSelf ? 'not-allowed' : 'pointer',
                                opacity: isSelf ? 0.65 : 1,
                              }}
                            >
                              {u.isActive ? 'Active' : 'Disabled'}
                            </button>
                          </td>
                          <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="admin-card">
              <div className="admin-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <h3 className="admin-card-title">Razorpay Transactions Audit Log ({filteredPayments.length})</h3>
                  <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
                    Paid: <strong style={{ color: '#15803d' }}>₹{paidPaymentsTotal.toFixed(2)}</strong> • Pending: <strong>{pendingPaymentsCount}</strong> • Failed: <strong style={{ color: '#b91c1c' }}>{failedPaymentsCount}</strong>
                    {reviewPaymentsCount > 0 && (
                      <>
                        {' '}• <button type="button" onClick={() => setPaymentReviewOnly((prev) => !prev)} style={{ border: 'none', background: paymentReviewOnly ? '#92400e' : '#fef3c7', color: paymentReviewOnly ? '#fff' : '#92400e', fontWeight: '700', padding: '2px 8px', borderRadius: '999px', fontSize: '0.76rem', cursor: 'pointer' }}>
                          {reviewPaymentsCount} Needs Review
                        </button>
                      </>
                    )}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="catalog-search-input"
                    placeholder="Search Razorpay ID, ref, customer..."
                    value={paymentSearch}
                    onChange={(e) => setPaymentSearch(e.target.value)}
                  />
                  <select
                    value={paymentTypeFilter}
                    onChange={(e) => setPaymentTypeFilter(e.target.value)}
                    aria-label="Filter payment type"
                    style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.82rem' }}
                  >
                    <option value="ALL">All Types</option>
                    <option value="ORDER">Orders</option>
                    <option value="SUBSCRIPTION">Subscriptions</option>
                  </select>
                  <select
                    value={paymentStatusFilter}
                    onChange={(e) => setPaymentStatusFilter(e.target.value)}
                    aria-label="Filter payment status"
                    style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.82rem' }}
                  >
                    <option value="ALL">All Statuses</option>
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>{ps}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Customer / Ref</th>
                      <th>Payment ID</th>
                      <th>Razorpay Order ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                          No payment transactions match your filters.
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((p) => {
                        const isSub = p.paymentType === 'SUBSCRIPTION';
                        const refId = isSub ? p.subscriptionId : p.orderId;
                        const cust = userById[p.userId];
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
                            <td>
                              <div style={{ fontWeight: '600', fontSize: '0.84rem' }}>
                                {cust?.name || 'Customer'}
                              </div>
                              <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#64748b' }}>
                                {refId ? `#${refId.slice(0, 8).toUpperCase()}` : '—'}
                              </div>
                            </td>
                            <td>
                              <strong>{p.razorpayPaymentId || 'PENDING'}</strong>
                              {p.gatewayMethod && (
                                <div style={{ fontSize: '0.72rem', color: '#475569', textTransform: 'uppercase' }}>
                                  {p.gatewayMethod}
                                </div>
                              )}
                              {p.failureReason && (
                                <div style={{ fontSize: '0.72rem', color: '#b91c1c', maxWidth: '200px' }}>
                                  {p.failureReason}
                                </div>
                              )}
                            </td>
                            <td style={{ fontFamily: 'monospace' }}>{p.razorpayOrderId}</td>
                            <td>
                              <strong>₹{Number(p.amount).toFixed(2)}</strong> {p.currency}
                              {Number(p.amountRefunded || 0) > 0 && (
                                <div style={{ fontSize: '0.72rem', color: '#b91c1c' }}>
                                  Refunded: ₹{Number(p.amountRefunded).toFixed(2)}
                                </div>
                              )}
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
                              {p.needsManualReview && (
                                <div style={{ marginTop: '4px', fontSize: '0.7rem', fontWeight: '700', color: '#92400e', background: '#fef3c7', padding: '2px 6px', borderRadius: '6px', maxWidth: '200px' }}>
                                  Review: {p.reviewNote || 'Check Razorpay Dashboard'}
                                </div>
                              )}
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
          {activeTab === 'messages' && (
            <AdminWhatsAppTab
              initialConversationId={initialWhatsAppConvId}
              onClearInitial={() => setInitialWhatsAppConvId(null)}
            />
          )}
          {activeTab === 'blog' && <AdminBlogTab />}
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
