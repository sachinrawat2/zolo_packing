import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  ShieldCheck,
  CreditCard,
  Tag,
} from "lucide-react";
import { useCart, lineKey } from "../App";
import { Button } from "../components/UI";
import { formatINR } from "../utils/currency";

export default function Cart() {
  const { lines, remove, updateQty, total, clear } = useCart();
  const shipping = total > 250 || total === 0 ? 0 : 19.99;
  const tax = +(total * 0.08).toFixed(2);
  const grand = +(total + tax + shipping).toFixed(2);

  if (lines.length === 0) {
    return (
      <main className="relative py-20 min-h-[70vh] flex items-center">
        <div className="mx-auto max-w-xl px-4 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-ink-50 border border-ink-100 card-shadow"
          >
            <ShoppingBag className="h-10 w-10 text-ink-300" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Your cart is empty</h1>
          <p className="mt-3 text-ink-500 max-w-md mx-auto">
            Browse thousands of premium packaging products and start building your order.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link to="/products">
              <Button>
                Browse products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/categories">
              <Button variant="outline">Shop by category</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-ink-500">Shopping cart</div>
            <h1 className="font-display text-3xl font-bold mt-1 text-ink-900">
              {lines.length} {lines.length === 1 ? "item" : "items"}
            </h1>
          </div>
          <button
            onClick={clear}
            className="text-xs text-ink-500 hover:text-red-500 font-medium"
          >
            Clear cart
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-3">
            {lines.map((line, i) => (
              <motion.div
                key={lineKey(line)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white rounded-2xl border border-ink-100 card-shadow p-4 sm:p-5 flex gap-4 items-start"
              >
                <Link
                  to={`/product/${line.productId}`}
                  className={`shrink-0 h-24 w-24 rounded-xl bg-gradient-to-br ${line.image} flex items-center justify-center text-5xl overflow-hidden`}
                >
                  {line.emoji}
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/product/${line.productId}`}
                        className="font-display font-semibold text-ink-900 hover:text-brand-600 line-clamp-1"
                      >
                        {line.name}
                      </Link>
                      <div className="text-xs text-ink-500 mt-1 space-y-0.5">
                        <div>Color: <span className="font-medium text-ink-700">{line.color}</span></div>
                        <div>Size: <span className="font-medium text-ink-700">{line.size}</span> · Material: <span className="font-medium text-ink-700">{line.material}</span></div>
                      </div>
                    </div>
                    <button
                      onClick={() => remove(lineKey(line))}
                      className="text-ink-400 hover:text-red-500"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
                    <div className="inline-flex items-center rounded-lg border border-ink-200 bg-white">
                      <button
                        onClick={() => updateQty(lineKey(line), line.quantity - 1)}
                        className="p-2 hover:bg-ink-50 rounded-l-lg"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <div className="px-3 text-sm font-mono font-semibold min-w-[2.5rem] text-center">
                        {line.quantity}
                      </div>
                      <button
                        onClick={() => updateQty(lineKey(line), line.quantity + 1)}
                        className="p-2 hover:bg-ink-50 rounded-r-lg"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-lg font-bold text-ink-900">
                        {formatINR(line.price * line.quantity)}
                      </div>
                      <div className="text-xs text-ink-500 font-mono">
                        {formatINR(line.price)} × {line.quantity}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <Tag className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                {total < 250 ? (
                  <>
                    Add <span className="font-bold">{formatINR(250 - total)}</span> more to get{" "}
                    <span className="font-bold">free shipping!</span>
                  </>
                ) : (
                  <>🎉 You've unlocked <span className="font-bold">free shipping</span> on this order.</>
                )}
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-24 h-fit">
            <div className="bg-white rounded-2xl border border-ink-100 card-shadow p-6">
              <h2 className="font-display text-lg font-bold text-ink-900 mb-5">Order summary</h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-ink-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatINR(total)}</span>
                </div>
                <div className="flex justify-between text-ink-600">
                  <span>Shipping</span>
                  <span className="font-mono">{shipping === 0 ? "Free" : formatINR(shipping)}</span>
                </div>
                <div className="flex justify-between text-ink-600">
                  <span>Tax (est.)</span>
                  <span className="font-mono">{formatINR(tax)}</span>
                </div>
                <div className="border-t border-ink-100 my-3" />
                <div className="flex justify-between text-lg font-bold text-ink-900">
                  <span>Total</span>
                  <span className="font-mono grad-text">{formatINR(grand)}</span>
                </div>
              </div>

              <div className="mt-5">
                <input
                  placeholder="Promo code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-ink-200 text-sm focus:border-brand-400 outline-none"
                />
              </div>

              <Link to="/checkout" className="mt-5 block">
                <Button className="w-full" size="lg">
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-500">
                <CreditCard className="h-3 w-3" />
                Secure checkout powered by Stripe
              </div>

              <div className="mt-6 pt-5 border-t border-ink-100 space-y-3">
                {[
                  { icon: Truck, text: "Free shipping over ₹250" },
                  { icon: ShieldCheck, text: "Quality guaranteed" },
                  { icon: CreditCard, text: "Pay in 4 installments" },
                ].map((p) => (
                  <div key={p.text} className="flex items-center gap-2.5 text-xs text-ink-600">
                    <p.icon className="h-4 w-4 text-brand-500" />
                    {p.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
