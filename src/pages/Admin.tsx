import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  Trash2,
  BarChart3,
  Lock,
} from "lucide-react";
import { useAuth } from "../App";
import { Button } from "../components/UI";
import { formatINR } from "../utils/currency";
import { apiGet, apiPut, apiDelete } from "../utils/api";

const sidebar = [
  { icon: LayoutDashboard, label: "Overview", key: "overview" },
  { icon: Package, label: "Products Catalog", key: "products" },
  { icon: ShoppingBag, label: "All Orders", key: "orders" },
  { icon: Users, label: "Users & Roles", key: "customers" },
];

export default function Admin() {
  const { auth } = useAuth();
  const isAdmin = (auth.user as any)?.role === "admin";

  const [tab, setTab] = useState("overview");
  const [filter, setFilter] = useState("all");

  // State for dynamic admin data
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await apiGet("/admin/dashboard");
      if (statsRes.success) setDashboardStats(statsRes.data);

      const ordersRes = await apiGet("/admin/orders?limit=50");
      if (ordersRes.success) setOrders(ordersRes.data.orders);

      const usersRes = await apiGet("/admin/users?limit=50");
      if (usersRes.success) setUsers(usersRes.data.users);

      const prodRes = await apiGet("/products?limit=100");
      if (prodRes.success) setDbProducts(prodRes.data.products);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await apiPut(`/admin/orders/${orderId}/status`, {
        status: newStatus,
        comment: `Order status updated to ${newStatus} by Zolo Administrator.`
      });
      if (res.success) {
        alert("Order status updated successfully!");
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || "Failed to update order status.");
    }
  };

  const handlePaymentChange = async (orderId: string, newPaymentStatus: string) => {
    try {
      const res = await apiPut(`/admin/orders/${orderId}/payment`, {
        status: newPaymentStatus
      });
      if (res.success) {
        alert("Payment status updated successfully!");
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || "Failed to update payment status.");
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await apiPut(`/admin/users/${userId}/role`, {
        role: newRole
      });
      if (res.success) {
        alert("User role updated successfully!");
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || "Failed to change user role.");
    }
  };

  const handleProductDelete = async (prodId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this product?")) return;
    try {
      const res = await apiDelete(`/products/${prodId}`);
      if (res.success) {
        alert("Product deleted successfully from catalog!");
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete product.");
    }
  };

  if (!auth.loggedIn || !isAdmin) {
    return (
      <main className="py-20 min-h-[75vh] flex items-center justify-center bg-dark-50">
        <div className="max-w-md w-full px-4 text-center">
          <div className="mx-auto mb-5 h-16 w-16 rounded-full bg-red-100 flex items-center justify-center text-red-600">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Access Denied</h1>
          <p className="text-sm text-dark-500 mt-2">
            You must be logged in as an administrator to access the Zolo Packing management console.
          </p>
          <div className="mt-6">
            <Link to="/dashboard">
              <Button>Go to Login</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Filter logic for orders tab / recent orders
  const getFilteredOrders = () => {
    if (filter === "all") return orders;
    return orders.filter((o) => o.orderStatus.toLowerCase() === filter.toLowerCase());
  };

  const filteredOrdersList = getFilteredOrders();

  // Stats calculation
  const totalRevenue = dashboardStats?.totalRevenue || 0;
  const totalOrders = dashboardStats?.totalOrders || 0;
  const totalUsers = dashboardStats?.totalUsers || 0;
  const totalProducts = dbProducts.length || dashboardStats?.totalProducts || 0;

  const statsList = [
    { label: "Total Revenue", value: formatINR(totalRevenue), change: "All Time", up: true, icon: DollarSign },
    { label: "Registered Users", value: totalUsers.toString(), change: "Active database", up: true, icon: Users },
    { label: "Order Volume", value: totalOrders.toString(), change: "Checkouts count", up: true, icon: ShoppingBag },
    { label: "Active Products", value: totalProducts.toString(), change: "Catalog items", up: true, icon: Package },
  ];

  return (
    <main className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Admin Sidebar */}
          <aside className="bg-white rounded-2xl border border-ink-100 card-shadow p-3 h-fit lg:sticky lg:top-24">
            <div className="px-3 py-4 border-b border-ink-100 mb-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-amber-400 flex items-center justify-center text-white">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Admin Console</div>
                  <div className="text-[10px] text-ink-500 uppercase tracking-wider">Zolo Packing HQ</div>
                </div>
              </div>
            </div>
            <nav className="space-y-1">
              {sidebar.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setTab(s.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    tab === s.key
                      ? "bg-ink-900 text-white"
                      : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                  }`}
                >
                  <s.icon className="h-4 w-4" />
                  {s.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Console Area */}
          <div>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-ink-500">Admin Control</div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-ink-900">
                  Platform <span className="grad-text">{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-500">
                  Platform Status:
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="font-semibold text-emerald-600">Online & Live</span>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-ink-500 text-sm">
                Refreshing database state...
              </div>
            ) : (
              <>
                {/* 1. OVERVIEW TAB */}
                {tab === "overview" && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {statsList.map((s) => (
                        <div key={s.label} className="bg-white rounded-2xl border border-ink-100 card-shadow p-5">
                          <div className="flex items-center justify-between mb-3">
                            <div className="h-9 w-9 rounded-xl bg-ink-50 border border-ink-100 flex items-center justify-center">
                              <s.icon className="h-4 w-4 text-ink-500" />
                            </div>
                            <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">
                              {s.change}
                            </span>
                          </div>
                          <div className="font-display text-2xl font-bold">{s.value}</div>
                          <div className="text-xs text-ink-500 mt-1">{s.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                      {/* Recent Orders List */}
                      <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-5 lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="font-display text-lg font-semibold text-ink-900">Latest Checkout Logs</h2>
                          <button onClick={() => setTab("orders")} className="text-xs text-brand-500 font-bold hover:underline">
                            View All Orders →
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-xs uppercase tracking-wider text-ink-500 border-b border-ink-100 pb-2">
                                <th className="text-left font-semibold py-2">Order ID</th>
                                <th className="text-left font-semibold py-2 hidden md:table-cell">Customer</th>
                                <th className="text-left font-semibold py-2">Status</th>
                                <th className="text-right font-semibold py-2">Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {orders.slice(0, 5).map((o) => (
                                <tr key={o._id} className="border-t border-ink-50 hover:bg-ink-50/50">
                                  <td className="py-3">
                                    <div className="font-mono text-xs font-bold text-ink-900">{o._id}</div>
                                    <div className="text-xs text-ink-500 md:hidden">{o.userId?.name || "Guest"}</div>
                                  </td>
                                  <td className="py-3 hidden md:table-cell">
                                    <div className="text-sm font-semibold">{o.userId?.name || "Guest"}</div>
                                    <div className="text-xs text-ink-500">{o.userId?.email || ""}</div>
                                  </td>
                                  <td className="py-3">
                                    <span
                                      className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                                        o.orderStatus === "Delivered"
                                          ? "bg-emerald-100 text-emerald-700"
                                          : o.orderStatus === "Cancelled"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-amber-100 text-amber-700"
                                      }`}
                                    >
                                      {o.orderStatus}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right font-mono font-bold text-ink-900">
                                    {formatINR(o.totalAmount)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Top Brands Card */}
                      <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-5">
                        <h2 className="font-display text-lg font-semibold mb-4 text-ink-900">Database Breakdown</h2>
                        <div className="space-y-4">
                          <div className="p-3.5 bg-ink-50 rounded-xl border border-ink-100">
                            <div className="text-xs text-ink-500 uppercase tracking-wider font-semibold">Active Catalog Size</div>
                            <div className="text-2xl font-extrabold mt-1 text-ink-900">{totalProducts} Products</div>
                          </div>
                          <div className="p-3.5 bg-ink-50 rounded-xl border border-ink-100">
                            <div className="text-xs text-ink-500 uppercase tracking-wider font-semibold">Registered User Base</div>
                            <div className="text-2xl font-extrabold mt-1 text-ink-900">{totalUsers} Accounts</div>
                          </div>
                          <div className="p-3.5 bg-ink-50 rounded-xl border border-ink-100">
                            <div className="text-xs text-ink-500 uppercase tracking-wider font-semibold">Checkout Transactions</div>
                            <div className="text-2xl font-extrabold mt-1 text-ink-900">{totalOrders} Checkout logs</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. PRODUCTS CATALOG TAB */}
                {tab === "products" && (
                  <div className="bg-white rounded-2xl border border-ink-100 card-shadow overflow-hidden">
                    <div className="p-5 border-b border-ink-100 flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <h2 className="font-display text-lg font-semibold">Products Master Inventory</h2>
                        <p className="text-xs text-ink-500">Live products retrieved directly from Mongoose</p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-ink-500 bg-ink-50">
                            <th className="text-left font-semibold py-3 px-5">Product Details</th>
                            <th className="text-left font-semibold py-3 px-5 hidden md:table-cell">Category</th>
                            <th className="text-left font-semibold py-3 px-5 hidden lg:table-cell">Price</th>
                            <th className="text-left font-semibold py-3 px-5 hidden sm:table-cell">Warehouse Stock</th>
                            <th className="text-right font-semibold py-3 px-5">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dbProducts.map((p) => (
                            <tr key={p._id} className="border-t border-ink-100 hover:bg-ink-50/50">
                              <td className="py-3 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="h-10 w-10 rounded-lg overflow-hidden border border-ink-100 flex items-center justify-center text-xl bg-ink-50">
                                    {p.image ? (
                                      <img src={p.image} alt={p.name} className="object-contain h-4/5 w-4/5" />
                                    ) : (
                                      p.emoji || "📦"
                                    )}
                                  </div>
                                  <div>
                                    <div className="font-semibold text-ink-900 line-clamp-1">{p.name}</div>
                                    <div className="text-[10px] text-ink-500 font-mono">ID: {p._id}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-5 hidden md:table-cell capitalize text-ink-600">
                                {p.category}
                              </td>
                              <td className="py-3 px-5 hidden lg:table-cell font-mono font-semibold">
                                {formatINR(p.price)}
                              </td>
                              <td className="py-3 px-5 hidden sm:table-cell">
                                <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                                  p.stockCount > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                                }`}>
                                  {p.stockCount} {p.unit || "pcs"} in stock
                                </span>
                              </td>
                              <td className="py-3 px-5 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => handleProductDelete(p._id)}
                                    className="p-1.5 rounded-lg hover:bg-red-50 text-ink-500 hover:text-red-600"
                                    title="Delete product"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. ALL ORDERS TAB WITH STATUS AND PAYMENT WORKFLOW */}
                {tab === "orders" && (
                  <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-5">
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                      <h2 className="font-display text-lg font-semibold text-ink-900 font-bold">Checkout Database</h2>
                      <div className="flex gap-1 p-1 rounded-lg bg-ink-50">
                        {["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((f) => (
                          <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                              filter === f ? "bg-white text-ink-900 shadow-sm" : "text-ink-500"
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-ink-500 border-b border-ink-100 pb-2">
                            <th className="text-left font-semibold py-2">Order ID</th>
                            <th className="text-left font-semibold py-2">Customer info</th>
                            <th className="text-left font-semibold py-2">Payment Status</th>
                            <th className="text-left font-semibold py-2">Delivery Milestone</th>
                            <th className="text-right font-semibold py-2">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredOrdersList.map((o) => (
                            <tr key={o._id} className="border-t border-ink-50 hover:bg-ink-50/50">
                              <td className="py-4 font-mono text-xs font-bold text-ink-900">
                                <Link to={`/order-tracking?id=${o._id}`} className="text-brand-500 hover:underline">
                                  {o._id}
                                </Link>
                              </td>
                              <td className="py-4">
                                <div className="text-sm font-semibold">{o.userId?.name || "Guest Customer"}</div>
                                <div className="text-xs text-ink-500">{o.shippingAddress?.phone}</div>
                              </td>
                              <td className="py-4">
                                <select
                                  value={o.paymentStatus}
                                  onChange={(e) => handlePaymentChange(o._id, e.target.value)}
                                  className="px-2 py-1 bg-ink-50 text-xs rounded border border-ink-200 outline-none text-ink-700 font-semibold"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Failed">Failed</option>
                                </select>
                              </td>
                              <td className="py-4">
                                <select
                                  value={o.orderStatus}
                                  onChange={(e) => handleStatusChange(o._id, e.target.value)}
                                  className="px-2 py-1 bg-brand-50 text-brand-900 text-xs rounded border border-brand-200 outline-none font-semibold"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Out for Delivery">Out for Delivery</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td className="py-4 text-right font-mono font-bold text-ink-900">{formatINR(o.totalAmount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. USERS & ROLES TAB */}
                {tab === "customers" && (
                  <div className="bg-white rounded-2xl border border-ink-100 card-shadow overflow-hidden">
                    <div className="p-5 border-b border-ink-100">
                      <h2 className="font-display text-lg font-semibold">User Role Registry</h2>
                      <p className="text-xs text-ink-500">Configure administrative access for system accounts</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-ink-500 bg-ink-50">
                            <th className="text-left font-semibold py-3 px-5">Name</th>
                            <th className="text-left font-semibold py-3 px-5">Email Address</th>
                            <th className="text-left font-semibold py-3 px-5">Access Level Role</th>
                            <th className="text-left font-semibold py-3 px-5">Member Since</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => (
                            <tr key={u._id} className="border-t border-ink-100 hover:bg-ink-50/50">
                              <td className="py-3 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-amber-400 flex items-center justify-center text-white text-xs font-bold">
                                    {u.name.slice(0, 2).toUpperCase()}
                                  </div>
                                  <div className="font-semibold text-ink-900">{u.name}</div>
                                </div>
                              </td>
                              <td className="py-3 px-5 text-ink-600">{u.email}</td>
                              <td className="py-3 px-5">
                                <select
                                  value={u.role}
                                  onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                  className="px-2 py-1 bg-ink-50 text-xs rounded border border-ink-200 outline-none text-ink-700 font-semibold"
                                >
                                  <option value="user">User</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </td>
                              <td className="py-3 px-5 text-ink-500 text-xs">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
