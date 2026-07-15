import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Package, Truck, CheckCircle2, MapPin, Phone, Mail } from "lucide-react";
import { useAuth } from "../App";
import { Button } from "../components/UI";
import { formatINR } from "../utils/currency";
import { apiGet } from "../utils/api";

export default function OrderTracking() {
  const { auth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlId = searchParams.get("id") || "";

  const [query, setQuery] = useState(urlId);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Load user orders list if logged in
  useEffect(() => {
    if (auth.loggedIn) {
      setLoadingOrders(true);
      apiGet("/orders/myorders")
        .then((res) => {
          if (res.success) {
            setUserOrders(res.data);
            // If there's a URL order ID, load that. Otherwise, load the latest order.
            if (urlId) {
              fetchOrderDetails(urlId);
            } else if (res.data.length > 0) {
              fetchOrderDetails(res.data[0]._id);
              setQuery(res.data[0]._id);
            }
          }
        })
        .catch((err) => console.error("Error loading user orders:", err))
        .finally(() => setLoadingOrders(false));
    } else if (urlId) {
      // Just fetch details if URL ID provided and not logged in (will fail if not authorized, backend will return 401/403)
      fetchOrderDetails(urlId);
    }
  }, [auth.loggedIn, urlId]);

  const fetchOrderDetails = async (id: string) => {
    if (!id) return;
    setLoadingDetails(true);
    setErrorMsg("");
    try {
      const res = await apiGet(`/orders/${id}`);
      if (res.success && res.data) {
        setSelectedOrder(res.data);
        setQuery(id);
      } else {
        setSelectedOrder(null);
        setErrorMsg("Order not found or access denied.");
      }
    } catch (err: any) {
      setSelectedOrder(null);
      setErrorMsg(err.message || "Failed to fetch order tracking details. Make sure you are signed in.");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ id: query.trim() });
      fetchOrderDetails(query.trim());
    }
  };

  const constructTimeline = (order: any) => {
    if (!order) return [];
    const history = order.trackingHistory || [];
    const currentStatus = order.orderStatus;
    
    // Milestones mapping
    const milestones = ["Pending", "Confirmed", "Shipped", "Delivered"];
    if (currentStatus === "Cancelled") {
      milestones.splice(2, 0, "Cancelled");
    }

    return milestones.map((status) => {
      const event = history.find((h: any) => h.status === status);
      const isDone = !!event || (status === "Pending" && history.length > 0);
      return {
        status,
        label: status === "Pending" ? "Order Placed" : status === "Confirmed" ? "Payment Confirmed" : status,
        date: event ? new Date(event.timestamp).toLocaleDateString() : "",
        time: event ? new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "",
        done: isDone,
        comment: event ? event.comment : ""
      };
    });
  };

  const timeline = constructTimeline(selectedOrder);

  return (
    <main className="py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs uppercase tracking-[0.2em] text-brand-600 font-bold mb-3">
            Order tracking
          </div>
          <h1 className="font-display text-4xl font-bold text-ink-900">
            Track your <span className="grad-text">order</span>
          </h1>
          <p className="mt-3 text-ink-500">
            Enter your order ID below to view real-time shipping status and tracking updates.
          </p>

          <form onSubmit={handleTrackSubmit} className="mt-6 flex gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order ID (e.g. 667e...)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none bg-white"
              />
            </div>
            <Button type="submit" disabled={loadingDetails}>
              {loadingDetails ? "Searching..." : "Track"}
            </Button>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Sidebar user orders list */}
          <div className="space-y-3">
            <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold px-2">
              Your Orders ({userOrders.length})
            </div>
            {loadingOrders ? (
              <div className="text-sm text-ink-500 px-2 py-4">Loading your orders...</div>
            ) : !auth.loggedIn ? (
              <div className="bg-ink-50 rounded-2xl p-4 text-xs text-ink-600 border border-ink-100">
                <Link to="/dashboard" className="text-brand-500 font-semibold hover:underline">
                  Sign in
                </Link>{" "}
                to view a list of all your past orders.
              </div>
            ) : userOrders.length === 0 ? (
              <div className="text-sm text-ink-500 px-2 py-4">No orders placed yet.</div>
            ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {userOrders.map((o) => (
                  <button
                    key={o._id}
                    onClick={() => {
                      setSearchParams({ id: o._id });
                      fetchOrderDetails(o._id);
                    }}
                    className={`w-full text-left bg-white rounded-2xl border p-4 transition-all ${
                      selectedOrder?._id === o._id
                        ? "border-ink-900 card-shadow"
                        : "border-ink-100 hover:border-ink-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold truncate max-w-[120px]">{o._id}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          o.orderStatus === "Delivered"
                            ? "bg-emerald-100 text-emerald-700"
                            : o.orderStatus === "Cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {o.orderStatus}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-ink-900 line-clamp-1">
                      {o.items.map((it: any) => `${it.name} × ${it.quantity}`).join(", ")}
                    </div>
                    <div className="text-xs text-ink-500 mt-1 flex items-center justify-between">
                      <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      <span className="font-mono">{formatINR(o.totalAmount)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Order Details View */}
          <div>
            {loadingDetails ? (
              <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-20 text-center text-ink-500 text-sm">
                Fetching shipment status details...
              </div>
            ) : errorMsg ? (
              <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-10 text-center">
                <div className="text-red-500 text-3xl mb-3">⚠️</div>
                <div className="text-sm font-semibold text-red-600 mb-2">{errorMsg}</div>
                <p className="text-xs text-ink-500 max-w-sm mx-auto">
                  Double check the ID or log into your user dashboard to view details of this shipment.
                </p>
              </div>
            ) : selectedOrder ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-ink-100 card-shadow p-6"
              >
                <div className="flex items-start justify-between flex-wrap gap-4 mb-6 pb-6 border-b border-ink-100">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-1">
                      Order ID
                    </div>
                    <div className="font-mono font-bold text-lg text-ink-900">{selectedOrder._id}</div>
                    <div className="text-xs text-ink-500 mt-1">
                      Placed on {new Date(selectedOrder.createdAt).toLocaleDateString()} at{" "}
                      {new Date(selectedOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-1">
                      Current Status
                    </div>
                    <div className={`font-display font-bold text-lg ${
                      selectedOrder.orderStatus === "Delivered"
                        ? "text-emerald-600"
                        : selectedOrder.orderStatus === "Cancelled"
                        ? "text-red-600"
                        : "text-amber-500"
                    }`}>
                      {selectedOrder.orderStatus}
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="mb-8">
                  <div className="text-sm font-semibold mb-4">Shipment Timeline</div>
                  <div className="relative">
                    {timeline.map((s, i) => (
                      <div key={i} className="flex gap-4 relative pb-6 last:pb-0">
                        {i < timeline.length - 1 && (
                          <div
                            className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                              s.done ? "bg-emerald-500" : "bg-ink-200"
                            }`}
                          />
                        )}
                        <div
                          className={`relative h-6 w-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                            s.status === "Cancelled"
                              ? "bg-red-500 text-white"
                              : s.done
                              ? "bg-emerald-500 text-white"
                              : "bg-white border-2 border-ink-200 text-ink-400"
                          }`}
                        >
                          {s.done ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-ink-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className={`font-medium text-sm ${s.done ? "text-ink-900" : "text-ink-500"}`}>
                              {s.label}
                            </span>
                            {s.date && (
                              <span className="text-[11px] text-ink-500">
                                {s.date} — {s.time}
                              </span>
                            )}
                          </div>
                          {s.comment && (
                            <div className="text-xs text-ink-500 bg-ink-50 border border-ink-100 rounded-lg p-2.5 mt-1.5 max-w-lg">
                              {s.comment}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-ink-50">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2">
                      <Truck className="h-3.5 w-3.5" /> Carrier Information
                    </div>
                    <div className="font-medium text-sm">Zolo Logistics Partner (Surya Express)</div>
                    <div className="font-mono text-xs text-ink-500 mt-1">Tracking Ref: ZL-{selectedOrder._id.slice(-6).toUpperCase()}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-ink-50">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2">
                      <MapPin className="h-3.5 w-3.5" /> Shipping Address
                    </div>
                    <div className="text-sm font-semibold text-ink-900">{selectedOrder.shippingAddress.name}</div>
                    <div className="text-xs text-ink-700 mt-0.5">{selectedOrder.shippingAddress.street}</div>
                    <div className="text-xs text-ink-600">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.zipCode}</div>
                    <div className="text-xs text-ink-500 mt-1.5 flex items-center gap-1"><Phone className="h-3 w-3" /> {selectedOrder.shippingAddress.phone}</div>
                  </div>
                </div>

                <div className="mt-6 p-4 rounded-xl border border-ink-100">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500 mb-3 border-b border-ink-50 pb-2">
                    <Package className="h-3.5 w-3.5" /> Package Items ({selectedOrder.items.length})
                  </div>
                  <div className="space-y-3">
                    {selectedOrder.items.map((it: any, index: number) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <div>
                          <span className="font-medium text-ink-900">{it.name}</span>
                          <div className="text-xs text-ink-500">
                            {it.color} · {it.size} · {it.material}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-ink-600 font-mono">
                            {formatINR(it.price)} × {it.quantity}
                          </span>
                          <div className="font-mono font-semibold text-ink-900">{formatINR(it.price * it.quantity)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-ink-100 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-ink-900">Total Invoice Amount</span>
                    <span className="font-mono font-bold text-base text-brand-600">{formatINR(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-ink-100 grid sm:grid-cols-2 gap-3">
                  <a href="tel:+919582712626" className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition-colors border border-transparent hover:border-ink-100">
                    <div className="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-brand-500" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Call Hotline</div>
                      <div className="text-xs text-ink-500">+91 9582712626</div>
                    </div>
                  </a>
                  <a href="mailto:contact@zolopacking.com" className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition-colors border border-transparent hover:border-ink-100">
                    <div className="h-10 w-10 rounded-lg bg-brand-500/10 flex items-center justify-center">
                      <Mail className="h-4 w-4 text-brand-500" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Email Desk</div>
                      <div className="text-xs text-ink-500">contact@zolopacking.com</div>
                    </div>
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-20 text-center text-ink-500 text-sm">
                Enter an Order ID above or select an order from the list to view its tracking details.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
