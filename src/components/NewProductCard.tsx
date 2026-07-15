import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Quote } from "lucide-react";
import type { Product } from "../data/products";
import { useWishlist } from "../App";
import { Heart, Zap } from "lucide-react";
import PackagingMockup from "./PackagingMockup";
import { useState } from "react";

const typeToMockup: Record<string, "mailer" | "shipping" | "pizza" | "cosmetic" | "pouch" | "jar" | "tube" | "rigid" | "tuck" | "bag"> = {
  mailer: "mailer",
  shipping: "shipping",
  corrugated: "shipping",
  cosmetic: "tuck",
  gift: "rigid",
  bottle: "jar",
  pouch: "pouch",
  food: "pizza",
  apparel: "bag",
  device: "rigid",
  print: "mailer",
  paper: "tuck",
};

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { toggle, has } = useWishlist();
  const wishlisted = has(product.id);
  const [hovered, setHovered] = useState(false);

  const mockupType = typeToMockup[product.category] || "mailer";
  const hasRealImage = /^(\/|https?:|data:)/.test(product.image) || /\.(png|jpg|jpeg|webp|svg)$/i.test(product.image);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ y: -6 }}
      className="group bg-white rounded-2xl overflow-hidden card-shadow card-shadow-hover transition-all border border-dark-100 flex flex-col"
    >
      <Link to={`/product/${product.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-dark-50 to-dark-100">
        <motion.div
          animate={{ scale: hovered ? 1.08 : 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="absolute inset-0 flex items-center justify-center p-4"
        >
          {hasRealImage ? (
            <img src={product.image} alt={product.name} className="h-full w-full object-contain rounded-xl bg-white/70 p-3" />
          ) : (
            <PackagingMockup type={mockupType} color={product.accent} className="w-full h-full" />
          )}
        </motion.div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.bestseller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              <Zap className="h-2.5 w-2.5" /> Bestseller
            </span>
          )}
          {product.newArrival && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              New
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); toggle(product.id); }}
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-all shadow-md"
        >
          <Heart className={`h-4 w-4 transition-colors ${wishlisted ? "fill-primary-500 text-primary-500" : "text-dark-500"}`} />
        </button>

        {/* Hover Overlay with Quick Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: hovered ? 1 : 0 }}
          className="absolute inset-0 bg-dark-950/40 backdrop-blur-[2px] flex items-end justify-center p-4"
        >
          <div className="flex gap-2 w-full">
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white text-dark-900 text-xs font-semibold hover:bg-primary-500 hover:text-white transition-colors">
              <Eye className="h-3.5 w-3.5" /> Quick View
            </button>
            <button className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary-500 text-white text-xs font-semibold hover:bg-primary-600 transition-colors">
              <Quote className="h-3.5 w-3.5" /> Quote
            </button>
          </div>
        </motion.div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-wider text-primary-600 font-bold">{product.materials[0]}</span>
          <span className="text-dark-300 text-xs">·</span>
          <span className="text-[10px] uppercase tracking-wider text-dark-500 font-semibold">MOQ {product.moq}</span>
        </div>

        <Link to={`/product/${product.slug}`} className="flex-1">
          <h3 className="font-display font-bold text-dark-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors text-sm">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 mt-2 text-xs">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className={`h-3 w-3 ${i < Math.round(product.rating) ? "text-amber-400 fill-current" : "text-dark-200 fill-current"}`} viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.293z" />
              </svg>
            ))}
            <span className="font-semibold text-dark-800 ml-1">{product.rating}</span>
          </div>
          <span className="text-dark-400">({product.reviews})</span>
        </div>

        <div className="mt-3 pt-3 border-t border-dark-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-dark-500">Min. Order (MOQ)</div>
            <div className="font-display text-sm font-bold text-dark-900 leading-none">
              {product.moq} {product.unit}s
            </div>
          </div>
          <Link
            to={`/product/${product.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-900 text-white text-xs font-semibold hover:bg-primary-500 transition-colors btn-glow"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function LargeProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const mockupType = typeToMockup[product.category] || "mailer";
  const hasRealImage = /^(\/|https?:|data:)/.test(product.image) || /\.(png|jpg|jpeg|webp|svg)$/i.test(product.image);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ y: -8 }}
      className="group relative bg-white rounded-3xl overflow-hidden card-shadow-lg border border-dark-100"
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="aspect-square bg-gradient-to-br from-dark-50 to-dark-100 relative overflow-hidden">
          <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 flex items-center justify-center p-6"
          >
            {hasRealImage ? (
              <img src={product.image} alt={product.name} className="h-full w-full object-contain p-3" />
            ) : (
              <PackagingMockup type={mockupType} color={product.accent} className="w-full h-full" />
            )}
          </motion.div>
          {product.bestseller && (
            <div className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              <Zap className="h-2.5 w-2.5" /> Bestseller
            </div>
          )}
        </div>
        <div className="p-6">
          <div className="text-[10px] uppercase tracking-wider text-primary-600 font-bold mb-1">
            {product.materials[0]}
          </div>
          <h3 className="font-display text-lg font-bold text-dark-900 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
          <div className="flex items-end justify-between mt-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-dark-500">Min. Order (MOQ)</div>
              <div className="font-display text-sm font-bold text-dark-900">
                {product.moq} {product.unit}s
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
