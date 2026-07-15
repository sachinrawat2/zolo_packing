import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Heart,
  ShoppingBag,
  Settings,
  Plus,
  ArrowUpRight,
  Truck,
  CheckCircle2,
  Clock3,
  LogIn,
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Trash2,
  Edit2,
  X,
  Phone,
  MapPin,
} from "lucide-react";
import { useAuth, useWishlist } from "../App";
import { Button } from "../components/UI";
import { formatINR } from "../utils/currency";
import { apiGet, apiPost, apiPut, apiDelete } from "../utils/api";

const sidebar = [
  { icon: LayoutDashboard, label: "Overview", key: "overview" },
  { icon: ShoppingBag, label: "Orders", key: "orders" },
  { icon: Heart, label: "Wishlist", key: "wishlist" },
  { icon: Package, label: "Addresses", key: "addresses" },
  { icon: Settings, label: "Account", key: "account" },
];

export default function Dashboard() {
  const { auth, login, logout, register } = useAuth();
  const { items: wishlistItems, toggle: toggleWishlist } = useWishlist();
  
  const [tab, setTab] = useState("overview");
  const [isRegister, setIsRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "", name: "" });
  const [showPw, setShowPw] = useState(false);

  // Dynamic Dashboard States
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Address Form States
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any | null>(null);
  const [addressForm, setAddressForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
    isDefault: false
  });

  // Profile Form States
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: ""
  });

  useEffect(() => {
    if (auth.loggedIn) {
      setLoading(true);
      Promise.all([
        apiGet("/users/addresses"),
        apiGet("/orders/myorders")
      ])
        .then(([addrRes, ordRes]) => {
          if (addrRes.success) setAddresses(addrRes.data);
          if (ordRes.success) setOrders(ordRes.data);
        })
        .catch((err) => console.error("Error loading dashboard data:", err))
        .finally(() => setLoading(false));

      // Init profile form
      setProfileForm({
        name: auth.user?.name || "",
        email: auth.user?.email || "",
        currentPassword: "",
        newPassword: ""
      });
    }
  }, [auth.loggedIn]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      if (isRegister) {
        if (!loginForm.name || !loginForm.email || !loginForm.password) {
          throw new Error("All fields are required.");
        }
        await register(loginForm.name, loginForm.email, loginForm.password);
      } else {
        if (!loginForm.email || !loginForm.password) {
          throw new Error("Email and password are required.");
        }
        await login(loginForm.email, loginForm.password);
      }
    } catch (err: any) {
      setAuthError(err.message || "Authentication failed. Please try again.");
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let res;
      if (editingAddress) {
        res = await apiPut(`/users/addresses/${editingAddress._id}`, addressForm);
      } else {
        res = await apiPost("/users/addresses", addressForm);
      }
      if (res.success) {
        setAddresses(res.data);
        setShowAddressForm(false);
        setEditingAddress(null);
        // Reset form
        setAddressForm({
          name: "",
          phone: "",
          street: "",
          city: "",
          state: "",
          zipCode: "",
          country: "India",
          isDefault: false
        });
      }
    } catch (err: any) {
      alert(err.message || "Failed to save address");
    }
  };

  const startEditAddress = (addr: any) => {
    setEditingAddress(addr);
    setAddressForm({
      name: addr.name || "",
      phone: addr.phone || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      zipCode: addr.zipCode || "",
      country: addr.country || "India",
      isDefault: addr.isDefault || false
    });
    setShowAddressForm(true);
  };

  const handleAddressDelete = async (addressId: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await apiDelete(`/users/addresses/${addressId}`);
      if (res.success) {
        setAddresses(res.data);
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete address");
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body: any = {
        name: profileForm.name,
        email: profileForm.email,
      };
      if (profileForm.newPassword) {
        body.password = profileForm.newPassword;
      }
      const res = await apiPut("/users/profile", body);
      if (res.success) {
        // Update user cache
        const updatedUser = {
          name: res.data.name,
          email: res.data.email,
          avatar: res.data.name.slice(0, 2).toUpperCase(),
          role: res.data.role
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        alert("Profile updated successfully! Refreshing details...");
        window.location.reload();
      }
    } catch (err: any) {
      alert(err.message || "Failed to update profile");
    }
  };



  const inTransitCount = orders.filter((o) =>
    ["Pending", "Confirmed", "Shipped", "Out for delivery", "In transit"].includes(o.orderStatus)
  ).length;

  if (!auth.loggedIn) {
    return (
      <main className="py-16 min-h-[80vh] flex items-center">
        <div className="mx-auto max-w-md w-full px-4">
          <div className="bg-white rounded-3xl border border-ink-100 card-shadow p-8">
            <div className="text-center mb-6">
              <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-500 to-amber-400 flex items-center justify-center">
                <UserIcon className="h-7 w-7 text-white" />
              </div>
              <h1 className="font-display text-2xl font-bold">
                {isRegister ? "Create an account" : "Welcome back"}
              </h1>
              <p className="text-sm text-ink-500 mt-1">
                {isRegister ? "Join Zolo Packing for premium packaging services" : "Sign in to your Zolo Packing account"}
              </p>
            </div>

            {authError && (
              <div className="mb-4 p-3.5 text-xs text-red-600 bg-red-50 rounded-xl border border-red-100">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">Name</label>
                  <div className="relative mt-1.5">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                    <input
                      type="text"
                      required
                      value={loginForm.name}
                      onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                      placeholder="Your Name"
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                    />
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">Email</label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="you@brand.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">Password</label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                  <input
                    type={showPw ? "text" : "password"}
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full"
                size="lg"
              >
                <LogIn className="h-4 w-4" /> {isRegister ? "Create account" : "Sign in"}
              </Button>
            </form>

            <div className="mt-6 text-center text-xs text-ink-500">
              {isRegister ? (
                <>
                  Already have an account?{" "}
                  <a
                    onClick={() => { setIsRegister(false); setAuthError(""); }}
                    className="text-brand-500 font-semibold hover:underline cursor-pointer"
                  >
                    Sign in
                  </a>
                </>
              ) : (
                <>
                  Don't have an account?{" "}
                  <a
                    onClick={() => { setIsRegister(true); setAuthError(""); }}
                    className="text-brand-500 font-semibold hover:underline cursor-pointer"
                  >
                    Create one
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="bg-white rounded-2xl border border-ink-100 card-shadow p-3 h-fit lg:sticky lg:top-24">
            <div className="px-3 py-4 border-b border-ink-100 mb-2">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-amber-400 flex items-center justify-center text-white font-semibold">
                  {auth.user?.avatar}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{auth.user?.name}</div>
                  <div className="text-xs text-ink-500 truncate">{auth.user?.email}</div>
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
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-ink-600 hover:bg-ink-50 hover:text-ink-900 mt-2 border-t border-ink-100 pt-3"
              >
                <LogIn className="h-4 w-4" />
                Sign out
              </button>
            </nav>
          </aside>

          <div>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-ink-500">Dashboard</div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-ink-900">
                  Welcome back, <span className="grad-text">{auth.user?.name?.split(" ")[0]}</span>
                </h1>
              </div>
              <Link to="/products">
                <Button>
                  <Plus className="h-4 w-4" /> Shop now
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="py-20 text-center text-ink-500 text-sm">
                Loading account data...
              </div>
            ) : (
              <>
                {tab === "overview" && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { label: "Total orders", value: orders.length.toString(), icon: ShoppingBag, change: "Lifetime" },
                        { label: "In transit", value: inTransitCount.toString(), icon: Truck, change: "On track" },
                        { label: "Wishlist", value: wishlistItems.length.toString(), icon: Heart, change: "Saved items" },
                      ].map((s) => (
                        <div key={s.label} className="bg-white rounded-2xl border border-ink-100 card-shadow p-5">
                          <div className="flex items-center justify-between mb-3">
                            <div className="h-9 w-9 rounded-xl bg-brand-500/10 flex items-center justify-center">
                              <s.icon className="h-4 w-4 text-brand-500" />
                            </div>
                            <span className="text-xs text-brand-600 font-semibold">{s.change}</span>
                          </div>
                          <div className="font-display text-2xl font-bold">{s.value}</div>
                          <div className="text-xs text-ink-500 mt-1">{s.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-display text-lg font-semibold">Recent orders</h2>
                        <button
                          onClick={() => setTab("orders")}
                          className="text-xs text-brand-500 font-semibold flex items-center gap-1 hover:underline"
                        >
                          View all <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {orders.length === 0 ? (
                          <div className="text-center py-6 text-ink-500 text-sm">
                            No orders found. Start purchasing to build order history!
                          </div>
                        ) : (
                          orders.slice(0, 3).map((o) => (
                            <Link
                              key={o._id}
                              to={`/order-tracking?id=${o._id}`}
                              className="flex items-center gap-4 p-3 rounded-xl border border-ink-100 hover:border-ink-300 transition-colors"
                            >
                              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                                o.orderStatus === "Delivered" ? "bg-emerald-50" : o.orderStatus === "Cancelled" ? "bg-red-50" : "bg-amber-50"
                              }`}>
                                {o.orderStatus === "Delivered" ? (
                                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                ) : o.orderStatus === "Cancelled" ? (
                                  <X className="h-5 w-5 text-red-600" />
                                ) : (
                                  <Clock3 className="h-5 w-5 text-amber-600" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-mono text-xs text-ink-500">{o._id}</div>
                                <div className="text-sm font-medium truncate">
                                  {o.items.map((it: any) => `${it.name} × ${it.quantity}`).join(", ")}
                                </div>
                              </div>
                              <div className="text-right hidden sm:block">
                                <div className="text-xs text-ink-500">{new Date(o.createdAt).toLocaleDateString()}</div>
                                <div className="font-mono text-sm font-semibold">{formatINR(o.totalAmount)}</div>
                              </div>
                              <ArrowUpRight className="h-4 w-4 text-ink-400" />
                            </Link>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 rounded-2xl p-6 text-white relative overflow-hidden">
                      <div className="absolute inset-0 grid-bg-light opacity-20" />
                      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-brand-500/30 blur-3xl" />
                      <div className="relative">
                        <div className="text-xs uppercase tracking-[0.2em] text-brand-300 font-bold mb-2">
                          Pro membership
                        </div>
                        <h3 className="font-display text-2xl font-bold">Save 15% on every order</h3>
                        <p className="text-sm text-ink-300 mt-2 max-w-md">
                          Upgrade to Zolo Packing Pro for wholesale pricing, priority support, and exclusive
                          new products.
                        </p>
                        <Button variant="secondary" className="mt-5">
                          Upgrade to Pro <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {tab === "orders" && (
                  <div className="bg-white rounded-2xl border border-ink-100 card-shadow overflow-hidden">
                    <div className="p-5 border-b border-ink-100 font-display font-semibold">
                      Order history
                    </div>
                    {orders.length === 0 ? (
                      <div className="py-12 text-center text-ink-500">
                        You have not placed any orders yet.
                      </div>
                    ) : (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-ink-500 bg-ink-50">
                            <th className="text-left font-semibold py-3 px-5">Order ID</th>
                            <th className="text-left font-semibold py-3 px-5 hidden md:table-cell">Date</th>
                            <th className="text-left font-semibold py-3 px-5">Items</th>
                            <th className="text-left font-semibold py-3 px-5 hidden sm:table-cell">Status</th>
                            <th className="text-right font-semibold py-3 px-5">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((o) => (
                            <tr key={o._id} className="border-t border-ink-100 hover:bg-ink-50/50">
                              <td className="py-3 px-5 font-mono text-xs">
                                <Link to={`/order-tracking?id=${o._id}`} className="text-brand-500 hover:underline">
                                  {o._id}
                                </Link>
                              </td>
                              <td className="py-3 px-5 hidden md:table-cell text-ink-500">
                                {new Date(o.createdAt).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-5">
                                {o.items.map((it: any) => `${it.name} × ${it.quantity}`).join(", ")}
                              </td>
                              <td className="py-3 px-5 hidden sm:table-cell">
                                <span
                                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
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
                              <td className="py-3 px-5 text-right font-mono font-semibold">{formatINR(o.totalAmount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                {tab === "wishlist" && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {wishlistItems.length === 0 ? (
                      <div className="col-span-full text-center py-12 text-ink-500 text-sm">
                        Your wishlist is empty. Explore our catalog and hit the heart icon to save products!
                      </div>
                    ) : (
                      wishlistItems.map((w: any) => (
                        <div key={w.productId} className="bg-white rounded-2xl border border-ink-100 card-shadow overflow-hidden flex flex-col justify-between">
                          <div>
                            <div className="aspect-square bg-gradient-to-br from-ink-50 via-ink-100 to-ink-50 flex items-center justify-center text-7xl relative">
                              {w.image ? (
                                <img src={w.image} alt={w.name} className="object-contain h-4/5 w-4/5" />
                              ) : (
                                w.emoji || "📦"
                              )}
                            </div>
                            <div className="p-4">
                              <div className="font-display font-semibold text-sm line-clamp-2">{w.name}</div>
                              <div className="text-xs text-emerald-600 font-semibold mt-1">Quote on Request</div>
                            </div>
                          </div>
                          <div className="p-4 pt-0 flex gap-2">
                            <Link to={`/product/${w.slug || w.productId}`} className="flex-1">
                              <Button className="w-full" size="sm">View</Button>
                            </Link>
                            <Button variant="outline" size="sm" onClick={() => toggleWishlist(w.productId)}>Remove</Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === "addresses" && (
                  <div>
                    {showAddressForm && (
                      <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display font-semibold text-base">
                            {editingAddress ? "Edit Shipping Address" : "Add New Address"}
                          </h3>
                          <button
                            onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}
                            className="text-ink-400 hover:text-ink-700"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>
                        <form onSubmit={handleAddressSubmit} className="space-y-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <Field
                              label="Recipient Name"
                              value={addressForm.name}
                              onChange={(val) => setAddressForm({ ...addressForm, name: val })}
                              placeholder="e.g. John Doe"
                              required
                            />
                            <Field
                              label="Phone Number"
                              value={addressForm.phone}
                              onChange={(val) => setAddressForm({ ...addressForm, phone: val })}
                              placeholder="10-12 digits phone number"
                              required
                            />
                          </div>
                          <Field
                            label="Street Address"
                            value={addressForm.street}
                            onChange={(val) => setAddressForm({ ...addressForm, street: val })}
                            placeholder="e.g. Apartment, Suite, Street name"
                            required
                          />
                          <div className="grid sm:grid-cols-3 gap-4">
                            <Field
                              label="City"
                              value={addressForm.city}
                              onChange={(val) => setAddressForm({ ...addressForm, city: val })}
                              placeholder="e.g. New Delhi"
                              required
                            />
                            <Field
                              label="State"
                              value={addressForm.state}
                              onChange={(val) => setAddressForm({ ...addressForm, state: val })}
                              placeholder="e.g. Delhi"
                              required
                            />
                            <Field
                              label="ZIP / Postal Code"
                              value={addressForm.zipCode}
                              onChange={(val) => setAddressForm({ ...addressForm, zipCode: val })}
                              placeholder="e.g. 110030"
                              required
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-2">
                            <input
                              type="checkbox"
                              id="isDefault"
                              checked={addressForm.isDefault}
                              onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                              className="h-4 w-4 accent-brand-500 rounded border-ink-300"
                            />
                            <label htmlFor="isDefault" className="text-sm text-ink-600 select-none">
                              Set as default shipping address
                            </label>
                          </div>
                          <div className="flex justify-end gap-3 pt-4 border-t border-ink-100">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}
                            >
                              Cancel
                            </Button>
                            <Button type="submit">
                              Save Address
                            </Button>
                          </div>
                        </form>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      {addresses.map((a) => (
                        <div key={a._id} className="bg-white rounded-2xl border border-ink-100 card-shadow p-5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs uppercase tracking-wider text-brand-600 font-bold flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" />
                                {a.isDefault ? "Default Shipping" : "Address"}
                              </span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => startEditAddress(a)}
                                  className="text-ink-500 hover:text-ink-900 transition-colors p-1"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleAddressDelete(a._id)}
                                  className="text-ink-500 hover:text-red-600 transition-colors p-1"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="text-sm font-semibold text-ink-900">{a.name}</div>
                            <div className="text-sm mt-1 text-ink-800">{a.street}</div>
                            <div className="text-sm text-ink-600">{a.city}, {a.state} - {a.zipCode}</div>
                            <div className="text-sm text-ink-500">{a.country}</div>
                          </div>
                          <div className="text-xs text-ink-500 mt-3 pt-2 border-t border-ink-50 flex items-center gap-1.5">
                            <Phone className="h-3 w-3" /> {a.phone}
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          setEditingAddress(null);
                          setAddressForm({
                            name: "",
                            phone: "",
                            street: "",
                            city: "",
                            state: "",
                            zipCode: "",
                            country: "India",
                            isDefault: false
                          });
                          setShowAddressForm(true);
                        }}
                        className="bg-white rounded-2xl border-2 border-dashed border-ink-200 hover:border-brand-400 p-5 flex flex-col items-center justify-center gap-2 text-ink-500 hover:text-brand-500 transition-colors min-h-[160px]"
                      >
                        <Plus className="h-5 w-5" />
                        <span className="text-sm font-semibold">Add new address</span>
                      </button>
                    </div>
                  </div>
                )}

                {tab === "account" && (
                  <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-6 space-y-6">
                    <form onSubmit={handleProfileSubmit}>
                      <h2 className="font-display text-lg font-semibold mb-4">Profile Settings</h2>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">Full Name</label>
                          <input
                            type="text"
                            required
                            value={profileForm.name}
                            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                            className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">Email Address</label>
                          <input
                            type="email"
                            required
                            value={profileForm.email}
                            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                            className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none animate-pulse"
                            disabled
                            title="Email is locked to keep account identity safe."
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">New Password (leave blank to keep current)</label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={profileForm.newPassword}
                            onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                            className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                          />
                        </div>
                      </div>
                      <Button type="submit" className="mt-5">
                        Save Changes
                      </Button>
                    </form>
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

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
      />
    </div>
  );
}
