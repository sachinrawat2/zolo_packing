import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { ArrowRight, Sparkles, Zap, ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  id: number;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  ctaVariant?: "primary" | "secondary";
  badge?: string;
  emoji: string;
  gradient: string;
  accentColor: string;
  textColor: string;
  bgPattern: string;
};

const slides: Slide[] = [
  {
    id: 1,
    title: "Premium Packaging Products",
    subtitle: "Discover 30,000+ high-quality packaging solutions for every brand and industry",
    ctaText: "Shop Now",
    ctaLink: "/products",
    ctaVariant: "secondary",
    badge: "30,000+ Products",
    emoji: "📦",
    gradient: "from-orange-500 via-orange-600 to-amber-600",
    accentColor: "#f97316",
    textColor: "text-white",
    bgPattern: "from-orange-500/20 to-amber-500/20",
  },
  {
    id: 2,
    title: "Custom Printed Boxes",
    subtitle: "Design your own branded packaging with no die charges and fast turnaround",
    ctaText: "Start Customizing",
    ctaLink: "/products",
    badge: "No Die Charges",
    emoji: "🎨",
    gradient: "from-ink-900 via-ink-800 to-ink-900",
    accentColor: "#141b2d",
    textColor: "text-white",
    bgPattern: "from-ink-900/20 to-ink-800/20",
  },
  {
    id: 3,
    title: "Mailer Boxes Collection",
    subtitle: "Premium black mailer boxes and eco-friendly options at unbeatable prices",
    ctaText: "Explore Collection",
    ctaLink: "/products?category=print-packaging",
    ctaVariant: "secondary",
    badge: "Best Seller",
    emoji: "📮",
    gradient: "from-amber-500 via-orange-500 to-red-500",
    accentColor: "#f59e0b",
    textColor: "text-white",
    bgPattern: "from-amber-500/20 to-orange-500/20",
  },
  {
    id: 4,
    title: "Food Packaging Solutions",
    subtitle: "FDA-approved, food-safe packaging for restaurants, bakeries, and food brands",
    ctaText: "View Products",
    ctaLink: "/products?category=food-packaging",
    badge: "FDA Approved",
    emoji: "🍕",
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    accentColor: "#10b981",
    textColor: "text-white",
    bgPattern: "from-emerald-500/20 to-teal-500/20",
  },
  {
    id: 5,
    title: "Stand-Up Pouches & Bags",
    subtitle: "Resealable, barrier-protected pouches perfect for snacks, coffee, and supplements",
    ctaText: "Shop Pouches",
    ctaLink: "/products?category=pouches-sachets-bags",
    ctaVariant: "secondary",
    badge: "Resealable",
    emoji: "👜",
    gradient: "from-violet-500 via-purple-500 to-fuchsia-500",
    accentColor: "#8b5cf6",
    textColor: "text-white",
    bgPattern: "from-violet-500/20 to-purple-500/20",
  },
  {
    id: 6,
    title: "Talk To Packaging Expert",
    subtitle: "Get instant quotation and expert advice for your custom packaging needs",
    ctaText: "Get Free Quote",
    ctaLink: "/contact",
    badge: "Free Consultation",
    emoji: "💬",
    gradient: "from-brand-500 via-brand-600 to-amber-500",
    accentColor: "#ff5a36",
    textColor: "text-white",
    bgPattern: "from-brand-500/20 to-amber-500/20",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(next, 5000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [next, isPaused]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x < -threshold) next();
    else if (info.offset.x > threshold) prev();
  };

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95,
    }),
  };

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-orange-50/50 via-white to-amber-50/50 py-8 sm:py-12 lg:py-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      ref={containerRef}
    >
      <div className="absolute inset-0 dot-bg opacity-30" />
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-orange-200/30 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-amber-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 mb-4 card-shadow"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-500" />
            New: 2026 Spring Collection — 120+ products
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-ink-900 leading-[1.05]"
          >
            Premium Packaging,
            <br />
            <span className="grad-text">Delivered Fast.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-lg text-ink-500 max-w-2xl mx-auto"
          >
            Shop 2,400+ production-ready packaging products — from mailer boxes to luxury jars.
          </motion.p>
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Navigation Arrows */}
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-4 z-20 h-12 w-12 rounded-full bg-white card-shadow border border-ink-100 flex items-center justify-center hover:bg-ink-50 hover:scale-110 transition-all text-ink-700"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-4 z-20 h-12 w-12 rounded-full bg-white card-shadow border border-ink-100 flex items-center justify-center hover:bg-ink-50 hover:scale-110 transition-all text-ink-700"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Slides Container */}
          <div className="overflow-hidden px-4 sm:px-8">
            <motion.div
              drag="x"
              dragConstraints={containerRef}
              dragElastic={0.2}
              onDragEnd={handleDragEnd}
              className="cursor-grab active:cursor-grabbing"
            >
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={current}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.3 },
                    scale: { duration: 0.3 },
                  }}
                  className="grid gap-4 sm:gap-6"
                  style={{
                    gridTemplateColumns: "repeat(3, 1fr)",
                  }}
                >
                  {slides.map((_, index) => {
                    // Show 3 slides: current, next, next+1 (circular)
                    const visibleIndex = (current + index) % slides.length;
                    const visibleSlide = slides[visibleIndex];

                    return (
                      <motion.div
                        key={visibleSlide.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -8, transition: { duration: 0.3 } }}
                        className={`relative overflow-hidden rounded-3xl card-shadow border border-ink-100 bg-gradient-to-br ${visibleSlide.gradient} p-6 sm:p-8 group cursor-pointer min-h-[320px] sm:min-h-[380px] flex flex-col`}
                      >
                        {/* Background Pattern */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${visibleSlide.bgPattern} opacity-50`} />
                        <div className="absolute inset-0 dot-bg opacity-20" />

                        {/* Floating Decorative Elements */}
                        <motion.div
                          animate={{ y: [0, -10, 0] }}
                          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          className="absolute -top-4 -right-4 text-6xl opacity-20 group-hover:opacity-30 transition-opacity"
                        >
                          {visibleSlide.emoji}
                        </motion.div>
                        <motion.div
                          animate={{ y: [0, 10, 0], rotate: [0, 10, 0] }}
                          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                          className="absolute -bottom-6 -left-6 text-7xl opacity-10 group-hover:opacity-20 transition-opacity"
                        >
                          📦
                        </motion.div>

                        {/* Content */}
                        <div className="relative z-10 flex flex-col flex-1">
                          {/* Badge */}
                          {visibleSlide.badge && (
                            <motion.div
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.3 }}
                              className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full bg-white/20 backdrop-blur text-xs font-bold text-white mb-4 border border-white/30"
                            >
                              <Zap className="h-3 w-3" />
                              {visibleSlide.badge}
                            </motion.div>
                          )}

                          {/* Large Emoji */}
                          <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                            className="text-7xl sm:text-8xl mb-4 group-hover:scale-110 transition-transform duration-500 drop-shadow-lg"
                          >
                            {visibleSlide.emoji}
                          </motion.div>

                          {/* Title */}
                          <h3 className={`font-display text-xl sm:text-2xl font-extrabold ${visibleSlide.textColor} leading-tight mb-2`}>
                            {visibleSlide.title}
                          </h3>

                          {/* Subtitle */}
                          <p className={`text-sm sm:text-base ${visibleSlide.textColor}/80 leading-relaxed mb-6 flex-1`}>
                            {visibleSlide.subtitle}
                          </p>

                          {/* CTA Button */}
                          <Link to={visibleSlide.ctaLink} className="block">
                            <motion.div
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold shadow-lg transition-all ${
                                visibleSlide.ctaVariant === "secondary"
                                  ? "bg-white text-ink-900 hover:bg-ink-50"
                                  : "bg-white/20 backdrop-blur text-white border border-white/30 hover:bg-white/30"
                              }`}
                            >
                              {visibleSlide.ctaText}
                              <ArrowRight className="h-4 w-4" />
                            </motion.div>
                          </Link>
                        </div>

                        {/* Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goTo(index)}
                className={`transition-all duration-300 rounded-full ${
                  index === current
                    ? "w-8 h-2.5 bg-brand-500"
                    : "w-2.5 h-2.5 bg-ink-300 hover:bg-ink-400"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
