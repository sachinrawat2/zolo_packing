import { useState, useEffect, useMemo, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation, useSearchParams, useNavigate, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Heart,
  User,
  Menu,
  X,
  Globe2,
  Truck,
  Send,
  MessageCircle,
  Mail,
  Phone,
  Quote,
} from "lucide-react";
import type { Product } from "./data/products";
import logoImg from "../images/logo.jpg";
import { apiGet, apiPost, apiPut, apiDelete, setAuthToken, removeAuthToken } from "./utils/api";

// ---------- Types ----------
export type CartLine = {
  productId: string;
  name: string;
  image: string;
  emoji: string;
  accent: string;
  price: number;
  color: string;
  size: string;
  material: string;
  quantity: number;
};

export type WishlistItem = { productId: string };

export type AuthState = {
  loggedIn: boolean;
  user?: { name: string; email: string; avatar: string };
};

// ---------- Contexts ----------
const CartCtx = createContext<{
  lines: CartLine[];
  add: (line: CartLine) => void;
  remove: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clear: () => void;
  total: number;
  count: number;
}>({} as any);
export const useCart = () => useContext(CartCtx);
export const lineKey = (l: CartLine) => `${l.productId}|${l.color}|${l.size}|${l.material}`;

const WishCtx = createContext<{
  items: WishlistItem[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
}>({ items: [], toggle: () => {}, has: () => false });
export const useWishlist = () => useContext(WishCtx);

const AuthCtx = createContext<{
  auth: AuthState;
  login: (email: string, password?: string) => Promise<void>;
  logout: () => void;
  register: (name: string, email: string, password?: string) => Promise<void>;
}>({ auth: { loggedIn: false }, login: async () => {}, logout: () => {}, register: async () => {} });
export const useAuth = () => useContext(AuthCtx);

// ---------- Top Bar ----------
function TopBar() {
  return (
    <div className="bg-dark-950 text-white text-xs">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-primary-400" /> Free shipping on orders over ₹10000
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/order-tracking" className="hover:text-primary-400 transition-colors">Track Order</Link>
          <span className="hidden md:inline text-dark-600">|</span>
          <Link to="/contact" className="hidden md:inline hover:text-primary-400 transition-colors">Get Quote</Link>
          <span className="hidden md:inline text-dark-600">|</span>
          <button className="flex items-center gap-1 hover:text-primary-400 transition-colors">
            <Globe2 className="h-3.5 w-3.5" /> EN
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Navbar ----------
function Navbar() {
  const { items } = useWishlist();
  const { auth } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const searchParam = searchParams.get("search") || "";

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    setSearchVal(searchParam);
  }, [searchParam]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowMobileSearch(false);
    if (searchVal.trim()) {
      nav(`/products?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      nav("/products");
    }
  };

  const links = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Products" },
    { to: "/categories", label: "Categories" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${scrolled ? "shadow-md" : ""} border-b border-dark-100`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center gap-4">
        {showMobileSearch ? (
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-dark-400" />
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search packaging products..."
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-dark-200 bg-dark-50 text-sm focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() => { setShowMobileSearch(false); setSearchVal(""); }}
              className="h-9 w-9 flex items-center justify-center rounded-full hover:bg-dark-50 text-dark-500 shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </form>
        ) : (
          <>
            <Link to="/" className="flex items-center gap-2 shrink-0 rounded-xl hover:bg-dark-50/80 transition-colors px-1.5 py-1">
              <div className="flex items-center justify-center overflow-hidden shrink-0">
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl overflow-hidden flex items-center justify-center bg-white">
                  <img src={logoImg} alt="Zolo Packing Logo" className="h-full w-full object-cover" />
                </div>
              </div>
              <div className="leading-none">
                <div className="font-display font-extrabold text-lg tracking-tight text-dark-900">
                  Zolo<span className="grad-text"> Packing</span>
                </div>
                <div className="text-[9px] uppercase tracking-[0.18em] text-dark-500 mt-0.5">
                  Premium Packaging
                </div>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5 ml-6">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  className={({ isActive }) =>
                    `relative px-3.5 py-2 text-sm font-medium transition-colors rounded-lg ${
                      isActive ? "text-dark-900" : "text-dark-500 hover:text-dark-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-lg bg-dark-50"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{l.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md mx-auto hidden md:block">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-dark-400" />
                <input
                  type="text"
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder="Search packaging..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-dark-200 bg-dark-50 text-sm focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                />
              </div>
            </form>

            <div className="flex items-center gap-1 sm:gap-2 ml-auto">
              <Link to="/contact" className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-500 text-white text-xs font-bold hover:bg-primary-600 transition-colors shadow-sm shadow-primary-500/30 btn-glow">
                <Quote className="h-3.5 w-3.5" /> Get Quote
              </Link>
              <button
                onClick={() => setShowMobileSearch(true)}
                className="md:hidden h-9 w-9 flex items-center justify-center rounded-full hover:bg-dark-50 text-dark-600"
              >
                <Search className="h-4 w-4" />
              </button>
              <Link to="/dashboard" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full hover:bg-dark-50 relative">
                {auth.loggedIn ? (
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary-500 to-amber-400 text-white text-xs font-bold flex items-center justify-center">
                    {auth.user?.avatar}
                  </div>
                ) : (
                  <User className="h-4 w-4 text-dark-600" />
                )}
              </Link>
              <Link to="/dashboard" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full hover:bg-dark-50 relative">
                <Heart className="h-4 w-4 text-dark-600" />
                {items.length > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-4 px-1 flex items-center justify-center rounded-full bg-primary-500 text-[10px] font-bold text-white">
                    {items.length}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setOpen(!open)}
                className="lg:hidden h-9 w-9 flex items-center justify-center rounded-full hover:bg-dark-50"
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-dark-100"
          >
            <div className="px-4 py-3 space-y-1">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? "bg-dark-50 text-dark-900" : "text-dark-600"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-bold text-primary-600"
              >
                Get Custom Quote →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ---------- Footer ----------
function Footer() {
  const cols = [
    {
      title: "Products",
      items: [
        { label: "All Products", to: "/products" },
        { label: "Categories", to: "/categories" },
        { label: "Bestsellers", to: "/products?sort=bestseller" },
        { label: "New Arrivals", to: "/products?sort=new" },
        { label: "Custom Printing", to: "/contact" },
      ],
    },
    {
      title: "Support",
      items: [
        { label: "Contact us", to: "/contact" },
        { label: "Track order", to: "/order-tracking" },
        { label: "Shipping info", to: "/contact" },
        { label: "Returns", to: "/contact" },
        { label: "Request Quote", to: "/contact" },
      ],
    },
    {
      title: "Company",
      items: [
        { label: "About Us", to: "/contact" },
        { label: "Sustainability", to: "/contact" },
        { label: "Manufacturing", to: "/contact" },
        { label: "Careers", to: "/contact" },
      ],
    },
  ];

  return (
    <footer className="bg-dark-950 text-white">
      {/* Pre-footer CTA */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-primary-400" />
              <div>
                <div className="text-xs text-dark-400 uppercase tracking-wider">Call us</div>
                <div className="font-bold text-sm">+91 9582712626</div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <Mail className="h-5 w-5 text-primary-400" />
              <div>
                <div className="text-xs text-dark-400 uppercase tracking-wider">Email</div>
                <div className="font-bold text-sm">contact@zolopacking.com</div>
              </div>
            </div>
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30">
            <Quote className="h-4 w-4" /> Request Free Quote
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-10 w-10 rounded-xl overflow-hidden flex items-center justify-center bg-white">
                <img src={logoImg} alt="Zolo Packing Logo" className="h-full w-full object-cover" />
              </div>
              <div className="font-display text-xl font-extrabold text-white">
                Zolo<span className="grad-text"> Packing</span>
              </div>
            </div>
            <p className="text-sm text-dark-400 max-w-sm leading-relaxed">
              India's leading packaging manufacturer. Premium quality custom boxes,
              pouches, and packaging solutions for brands worldwide.
            </p>
            <div className="mt-5 flex gap-3">
              {[Send, MessageCircle, Mail, Phone].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-9 w-9 rounded-full bg-white/5 border border-white/10 hover:bg-primary-500 hover:border-primary-500 flex items-center justify-center transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <div className="font-display font-bold mb-4 text-sm">{c.title}</div>
              <ul className="space-y-2.5 text-sm">
                {c.items.map((it) => (
                  <li key={it.label}>
                    <Link to={it.to} className="text-dark-400 hover:text-white transition-colors">
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 grid gap-4 md:grid-cols-3 items-center">
          <div className="text-xs text-dark-500">
            © 2026 Zolo Packing Inc. All rights reserved.
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-dark-500">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Cookies</a>
          </div>
          <div className="flex justify-end gap-3 text-dark-500 text-[10px] uppercase tracking-wider">
            <span>Visa</span>
            <span>Mastercard</span>
            <span>Amex</span>
            <span>PayPal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ---------- ScrollToTop ----------
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as any });
  }, [pathname]);
  return null;
}

// ---------- WhatsApp ----------
function WhatsAppButton() {
  return (
    <a
      href="#"
      className="fixed bottom-6 right-6 z-30 group"
      title="Chat on WhatsApp"
    >
      <div className="relative">
        <div className="h-14 w-14 rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/40 flex items-center justify-center hover:scale-110 transition-transform">
          <MessageCircle className="h-6 w-6 text-white" />
        </div>
        <div className="absolute -top-12 right-0 hidden group-hover:block">
          <div className="bg-dark-900 text-white text-xs font-semibold px-3 py-2 rounded-lg shadow-lg whitespace-nowrap">
            Need packaging help? Chat now!
          </div>
        </div>
      </div>
    </a>
  );
}

// ---------- App ----------
export default function App() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [auth, setAuth] = useState<AuthState>(() => {
    const cachedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (cachedUser && token) {
      return { loggedIn: true, user: JSON.parse(cachedUser) };
    }
    return { loggedIn: false };
  });

  const fetchCart = async () => {
    try {
      const res = await apiGet("/cart");
      if (res.success && res.data) {
        const backendLines = res.data.lines.map((line: any) => ({
          productId: line.productId._id || line.productId,
          name: line.name,
          image: line.image,
          emoji: line.emoji || "",
          accent: line.accent || "",
          price: line.price,
          color: line.color || "",
          size: line.size || "",
          material: line.material || "",
          quantity: line.quantity
        }));
        setLines(backendLines);
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await apiGet("/wishlist");
      if (res.success && res.data) {
        const backendWishlist = res.data.products.map((p: any) => ({
          productId: p._id || p,
          name: p.name || "",
          slug: p.slug || "",
          emoji: p.emoji || "📦",
          image: p.image || "",
          price: p.price || 0
        }));
        setWishlist(backendWishlist);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    }
  };

  useEffect(() => {
    if (auth.loggedIn) {
      fetchCart();
      fetchWishlist();
    }
  }, [auth.loggedIn]);

  const add = (line: CartLine) => {
    setLines((prev) => {
      const k = lineKey(line);
      const idx = prev.findIndex((p) => lineKey(p) === k);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + line.quantity };
        return copy;
      }
      return [...prev, line];
    });

    if (localStorage.getItem("token")) {
      apiPost("/cart", {
        productId: line.productId,
        color: line.color,
        size: line.size,
        material: line.material,
        quantity: line.quantity
      }).catch((err) => console.error(err));
    }
  };

  const remove = (key: string) => {
    const foundLine = lines.find((x) => lineKey(x) === key);
    setLines((p) => p.filter((x) => lineKey(x) !== key));

    if (localStorage.getItem("token") && foundLine) {
      apiPost("/cart/remove", {
        productId: foundLine.productId,
        color: foundLine.color,
        size: foundLine.size,
        material: foundLine.material
      }).catch((err) => console.error(err));
    }
  };

  const updateQty = (key: string, qty: number) => {
    const foundLine = lines.find((x) => lineKey(x) === key);
    setLines((p) => p.map((x) => (lineKey(x) === key ? { ...x, quantity: Math.max(1, qty) } : x)));

    if (localStorage.getItem("token") && foundLine) {
      apiPut("/cart/update", {
        productId: foundLine.productId,
        color: foundLine.color,
        size: foundLine.size,
        material: foundLine.material,
        quantity: Math.max(1, qty)
      }).catch((err) => console.error(err));
    }
  };

  const clear = () => {
    setLines([]);
    if (localStorage.getItem("token")) {
      apiDelete("/cart").catch((err) => console.error(err));
    }
  };

  const total = useMemo(() => lines.reduce((s, l) => s + l.price * l.quantity, 0), [lines]);
  const count = useMemo(() => lines.reduce((s, l) => s + l.quantity, 0), [lines]);

  const toggle = (id: string) => {
    const isAlreadyInWishlist = wishlist.some((x) => x.productId === id);
    setWishlist((prev) =>
      prev.find((x) => x.productId === id)
        ? prev.filter((x) => x.productId !== id)
        : [...prev, { productId: id }],
    );

    if (localStorage.getItem("token")) {
      const url = isAlreadyInWishlist ? "/wishlist/remove" : "/wishlist";
      apiPost(url, { productId: id }).catch((err) => console.error(err));
    }
  };

  const has = (id: string) => wishlist.some((x) => x.productId === id);

  const login = async (email: string, password?: string) => {
    const res = await apiPost("/auth/login", { email, password: password || "adminpassword123" });
    if (res.success && res.data) {
      const user = {
        email: res.data.email,
        name: res.data.name,
        avatar: res.data.name.slice(0, 2).toUpperCase(),
        role: res.data.role
      };
      setAuthToken(res.data.token);
      localStorage.setItem("user", JSON.stringify(user));
      setAuth({ loggedIn: true, user });
    }
  };

  const register = async (name: string, email: string, password?: string) => {
    const res = await apiPost("/auth/register", { name, email, password: password || "adminpassword123" });
    if (res.success && res.data) {
      const user = {
        email: res.data.email,
        name: res.data.name,
        avatar: res.data.name.slice(0, 2).toUpperCase(),
        role: res.data.role
      };
      setAuthToken(res.data.token);
      localStorage.setItem("user", JSON.stringify(user));
      setAuth({ loggedIn: true, user });
      setLines([]);
      setWishlist([]);
    }
  };

  const logout = () => {
    removeAuthToken();
    localStorage.removeItem("user");
    setAuth({ loggedIn: false });
    setLines([]);
    setWishlist([]);
  };

  return (
    <AuthCtx.Provider value={{ auth, login, logout, register }}>
      <CartCtx.Provider value={{ lines, add, remove, updateQty, clear, total, count }}>
        <WishCtx.Provider value={{ items: wishlist, toggle, has }}>
          <BrowserRouter>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col">
              <TopBar />
              <Navbar />
              <AnimatedRoutes />
              <Footer />
              <WhatsAppButton />
            </div>
          </BrowserRouter>
        </WishCtx.Provider>
      </CartCtx.Provider>
    </AuthCtx.Provider>
  );
}

function AnimatedRoutes() {
  const loc = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={loc.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.3 }}
        className="flex-1"
      >
        <Routes location={loc} key={loc.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Listing />} />
          <Route path="/product/:slug" element={<Details />} />
          <Route path="/categories" element={<Categories />} />
           <Route path="/cart" element={<Navigate to="/contact" replace />} />
          <Route path="/checkout" element={<Navigate to="/contact" replace />} />
          <Route path="/order-tracking" element={<OrderTracking />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

import Home from "./pages/Home";
import Listing from "./pages/Listing";
import Details from "./pages/Details";
import Categories from "./pages/Categories";
import OrderTracking from "./pages/OrderTracking";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import Contact from "./pages/Contact";

export { TopBar, Navbar, Footer };
export type { Product };
export { CATEGORIES } from "./data/products";
