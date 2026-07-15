import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Lock,
  Truck,
  ShieldCheck,
  Check,
  ArrowLeft,
  Loader2,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { useCart, useAuth, lineKey } from "../App";
import { Button } from "../components/UI";
import { formatINR } from "../utils/currency";
import { apiGet, apiPost } from "../utils/api";

export default function Checkout() {
  const { lines, total, clear } = useCart();
  const { auth } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [form, setForm] = useState({
    email: auth.user?.email || "",
    name: auth.user?.name || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    cardNumber: "",
    cardExp: "",
    cardCvc: "",
    cardName: "",
  });

  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [createdOrderId, setCreatedOrderId] = useState("");

  const shipping = total > 10000 ? 0 : 499;
  const tax = +(total * 0.18).toFixed(2); // 18% GST standard for packaging in India
  const grand = +(total + tax + shipping).toFixed(2);

  // Load user addresses if logged in
  useEffect(() => {
    if (auth.loggedIn) {
      apiGet("/users/addresses")
        .then((res) => {
          if (res.success && res.data.length > 0) {
            setAddresses(res.data);
            // Default select default address
            const def = res.data.find((a: any) => a.isDefault) || res.data[0];
            setSelectedAddressId(def._id);
            autofillAddress(def);
          }
        })
        .catch((err) => console.error("Error loading checkout addresses:", err));
    }
  }, [auth.loggedIn]);

  const autofillAddress = (addr: any) => {
    setForm((prev) => ({
      ...prev,
      name: addr.name || prev.name,
      phone: addr.phone || prev.phone,
      address: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      zip: addr.zipCode || "",
      country: addr.country || "India",
    }));
  };

  const handleAddressSelectChange = (id: string) => {
    setSelectedAddressId(id);
    if (id === "new") {
      setForm((prev) => ({
        ...prev,
        phone: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        country: "India",
      }));
    } else {
      const match = addresses.find((a) => a._id === id);
      if (match) autofillAddress(match);
    }
  };

  if (lines.length === 0 && step !== 3) {
    return (
      <main className="py-20 min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">🛒</div>
          <h1 className="font-display text-2xl font-bold mb-2">Your cart is empty</h1>
          <Link to="/products" className="text-brand-500 font-semibold hover:underline">
            ← Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    setPaymentError("");

    // Simulate 3D-Secure payment processor loader
    await new Promise((resolve) => setTimeout(resolve, 2200));

    try {
      // 1. Submit order details to backend
      const orderPayload = {
        items: lines.map((l) => ({
          productId: l.productId,
          name: l.name,
          image: l.image,
          emoji: l.emoji,
          accent: l.accent,
          price: l.price,
          color: l.color,
          size: l.size,
          material: l.material,
          quantity: l.quantity,
        })),
        shippingAddress: {
          name: form.name,
          phone: form.phone,
          street: form.address,
          city: form.city,
          state: form.state,
          zipCode: form.zip,
          country: form.country,
        },
        totalAmount: grand,
      };

      const res = await apiPost("/orders", orderPayload);
      if (res.success && res.data) {
        setCreatedOrderId(res.data._id);
        clear();
        setStep(3);
      } else {
        throw new Error(res.message || "Failed to create order.");
      }
    } catch (err: any) {
      setPaymentError(err.message || "Payment authentication failed. Insufficient stock or invalid details.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <main className="py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900 mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
        </Link>

        {/* Progress Timeline */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[
            { n: 1, label: "Shipping" },
            { n: 2, label: "Payment" },
            { n: 3, label: "Confirmation" },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center gap-2">
              <div
                className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step >= s.n
                    ? "bg-ink-900 text-white"
                    : "bg-ink-100 text-ink-400"
                }`}
              >
                {step > s.n ? <Check className="h-4 w-4" /> : s.n}
              </div>
              <span
                className={`text-sm font-medium hidden sm:block ${
                  step >= s.n ? "text-ink-900" : "text-ink-400"
                }`}
              >
                {s.label}
              </span>
              {i < 2 && (
                <div className={`h-0.5 w-10 sm:w-16 ${step > s.n ? "bg-ink-900" : "bg-ink-200"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div>
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-ink-100 card-shadow p-6"
              >
                <h2 className="font-display text-xl font-bold mb-5">Shipping Information</h2>
                
                {/* Saved Address Selector */}
                {auth.loggedIn && addresses.length > 0 && (
                  <div className="mb-6 p-4 bg-ink-50 rounded-2xl border border-ink-100">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-600 block mb-2 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-500" /> Use Saved Shipping Address
                    </label>
                    <select
                      value={selectedAddressId}
                      onChange={(e) => handleAddressSelectChange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-ink-200 bg-white text-sm focus:border-brand-400 outline-none"
                    >
                      {addresses.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name} — {a.street}, {a.city} ({a.zipCode})
                        </option>
                      ))}
                      <option value="new">+ Enter New Address</option>
                    </select>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      label="Email Address"
                      type="email"
                      value={form.email}
                      onChange={(v) => setForm({ ...form, email: v })}
                    />
                    <Field
                      label="Recipient Full Name"
                      value={form.name}
                      onChange={(v) => setForm({ ...form, name: v })}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      label="Contact Phone"
                      value={form.phone}
                      onChange={(v) => setForm({ ...form, phone: v })}
                      placeholder="10-digit number"
                    />
                    <Field
                      label="Street Address"
                      value={form.address}
                      onChange={(v) => setForm({ ...form, address: v })}
                      placeholder="House/Office number, street name"
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <Field
                      label="City"
                      value={form.city}
                      onChange={(v) => setForm({ ...form, city: v })}
                    />
                    <Field
                      label="State"
                      value={form.state}
                      onChange={(v) => setForm({ ...form, state: v })}
                      placeholder="e.g. Maharashtra"
                    />
                    <Field
                      label="ZIP / Postal Code"
                      value={form.zip}
                      onChange={(v) => setForm({ ...form, zip: v })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                      Country
                    </label>
                    <select
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none bg-white"
                    >
                      <option>India</option>
                      <option>United States</option>
                      <option>Canada</option>
                      <option>United Kingdom</option>
                      <option>Australia</option>
                    </select>
                  </div>

                  <div className="pt-4 border-t border-ink-100">
                    <div className="text-sm font-semibold mb-3">Shipping Method</div>
                    <div className="space-y-2">
                      {[
                        { label: "Standard Surface Delivery (5-8 days)", price: total > 10000 ? "Free" : formatINR(499), selected: true },
                        { label: "Priority Air Cargo (2-3 days)", price: formatINR(1499), selected: false },
                      ].map((m) => (
                        <label
                          key={m.label}
                          className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer ${
                            m.selected
                              ? "border-ink-900 bg-ink-50"
                              : "border-ink-200 hover:border-ink-400"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="shipping"
                              defaultChecked={m.selected}
                              className="accent-ink-900"
                            />
                            <div>
                              <div className="text-sm font-semibold">{m.label}</div>
                              <div className="text-xs text-ink-500">
                                {m.selected ? "Eco-friendly land transport" : "Express shipping via partner airlines"}
                              </div>
                            </div>
                          </div>
                          <div className="font-mono text-sm font-semibold">{m.price}</div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    if (!form.name || !form.phone || !form.address || !form.city || !form.zip) {
                      alert("Please fill in all shipping details before continuing.");
                      return;
                    }
                    setStep(2);
                  }}
                  size="lg"
                  className="w-full mt-6"
                >
                  Continue to payment <Lock className="h-4 w-4" />
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-ink-100 card-shadow p-6"
              >
                <h2 className="font-display text-xl font-bold mb-5">Payment Details</h2>
                <div className="flex gap-2 mb-5">
                  {["UPI", "Visa", "Mastercard", "NetBanking"].map((p) => (
                    <div key={p} className="px-3 py-1.5 rounded-lg bg-ink-50 text-xs font-semibold text-ink-600">
                      {p}
                    </div>
                  ))}
                </div>

                {paymentError && (
                  <div className="mb-4 p-4 text-sm text-red-700 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
                    <div>{paymentError}</div>
                  </div>
                )}

                <div className="space-y-4">
                  <Field
                    label="Card number"
                    value={form.cardNumber}
                    onChange={(v) => setForm({ ...form, cardNumber: v })}
                    placeholder="4242 4242 4242 4242 (Use mock inputs)"
                  />
                  <Field
                    label="Name on card"
                    value={form.cardName}
                    onChange={(v) => setForm({ ...form, cardName: v })}
                    placeholder="e.g. Johnathan Doe"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="Expiry (MM/YY)"
                      value={form.cardExp}
                      onChange={(v) => setForm({ ...form, cardExp: v })}
                      placeholder="12/28"
                    />
                    <Field
                      label="CVC"
                      value={form.cardCvc}
                      onChange={(v) => setForm({ ...form, cardCvc: v })}
                      placeholder="123"
                    />
                  </div>
                </div>

                <div className="mt-5 p-4 rounded-xl bg-ink-50 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-ink-600">
                    Your mock transaction is secured with high-grade testing credentials. No real funds will be charged.
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} disabled={isProcessingPayment}>
                    Back
                  </Button>
                  <Button
                    onClick={handlePlaceOrder}
                    variant="secondary"
                    size="lg"
                    className="flex-1"
                    disabled={isProcessingPayment}
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Authorizing Payment...
                      </>
                    ) : (
                      `Pay & Place Order · ${formatINR(grand)}`
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl border border-ink-100 card-shadow p-10 text-center"
              >
                <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Check className="h-10 w-10 text-emerald-600" strokeWidth={3} />
                </div>
                <h1 className="font-display text-3xl font-bold">Order confirmed! 🎉</h1>
                <p className="mt-3 text-ink-500 max-w-md mx-auto">
                  Thank you, {form.name || "friend"}! Your order has been placed successfully in our database. We are processing it now.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ink-50 font-mono text-sm border border-ink-100">
                  Order ID: <span className="font-bold text-brand-600">{createdOrderId}</span>
                </div>
                <div className="mt-8 flex flex-wrap gap-3 justify-center">
                  <Link to={`/order-tracking?id=${createdOrderId}`}>
                    <Button variant="secondary">
                      <Truck className="h-4 w-4" /> Track order
                    </Button>
                  </Link>
                  <Link to="/products">
                    <Button variant="outline">Continue shopping</Button>
                  </Link>
                </div>
                <div className="mt-8 text-xs text-ink-500">
                  A confirmation summary has been linked to your account orders history.
                </div>
              </motion.div>
            )}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-6">
              <h2 className="font-display font-bold mb-4">Your order ({lines.length})</h2>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {lines.map((l) => (
                  <div key={lineKey(l)} className="flex gap-3 items-start">
                    <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-ink-100 flex items-center justify-center text-2xl bg-ink-50 shrink-0">
                      {l.image ? (
                        <img src={l.image} alt={l.name} className="object-contain h-4/5 w-4/5" />
                      ) : (
                        l.emoji || "📦"
                      )}
                      <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-ink-900 text-white text-[10px] font-bold flex items-center justify-center">
                        {l.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium line-clamp-1">{l.name}</div>
                      <div className="text-xs text-ink-500">{l.color} · {l.size} · {l.material}</div>
                    </div>
                    <div className="text-sm font-mono font-semibold shrink-0">
                      {formatINR(l.price * l.quantity)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-ink-100 space-y-2 text-sm">
                <div className="flex justify-between text-ink-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatINR(total)}</span>
                </div>
                <div className="flex justify-between text-ink-600">
                  <span>Shipping</span>
                  <span className="font-mono">{shipping === 0 ? "Free" : formatINR(shipping)}</span>
                </div>
                <div className="flex justify-between text-ink-600">
                  <span>GST (18%)</span>
                  <span className="font-mono">{formatINR(tax)}</span>
                </div>
                <div className="border-t border-ink-100 pt-2 flex justify-between text-base font-bold">
                  <span>Grand Total</span>
                  <span className="font-mono grad-text">{formatINR(grand)}</span>
                </div>
              </div>
            </div>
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div className="w-full">
      <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full px-3 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none bg-white"
      />
    </div>
  );
}
