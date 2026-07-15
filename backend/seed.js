import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { Category } from './models/Category.js';
import { Product } from './models/Product.js';
import { User } from './models/User.js';
import { Promotion } from './models/Promotion.js';
import { Review } from './models/Review.js';
import { Support } from './models/Support.js';
import { Payment } from './models/Payment.js';
import { Shipping } from './models/Shipping.js';
import { Return } from './models/Return.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const categoriesData = [
  {
    id: "food",
    name: "Food Packaging",
    slug: "food-packaging",
    icon: "🍔",
    count: 5,
    subcategories: [
      { name: "Pizza Boxes", slug: "pizza-boxes", count: 1 },
      { name: "Bakery Boxes", slug: "bakery-boxes", count: 1 },
      { name: "Takeaway Containers", slug: "takeaway-containers", count: 1 },
      { name: "Burger Boxes", slug: "burger-boxes", count: 1 },
      { name: "Sweet Boxes", slug: "sweet-boxes", count: 1 }
    ]
  },
  {
    id: "pouches",
    name: "Pouches, Sachets & Bags",
    slug: "pouches-sachets-bags",
    icon: "👜",
    count: 3,
    subcategories: [
      { name: "Stand-Up Pouches", slug: "stand-up-pouches", count: 1 },
      { name: "Flat Sachets", slug: "flat-sachets", count: 1 },
      { name: "Ziplock Bags", slug: "ziplock-bags", count: 1 }
    ]
  },
  {
    id: "cans",
    name: "Cans",
    slug: "cans",
    icon: "🥫",
    count: 1,
    subcategories: [
      { name: "Tin Cans", slug: "tin-cans", count: 1 }
    ]
  },
  {
    id: "jars",
    name: "Jars",
    slug: "jars",
    icon: "🫙",
    count: 1,
    subcategories: [
      { name: "Glass Jars", slug: "glass-jars", count: 1 }
    ]
  },
  {
    id: "tubes",
    name: "Tubes",
    slug: "tubes",
    icon: "🧴",
    count: 1,
    subcategories: [
      { name: "Aluminum Tubes", slug: "aluminum-tubes", count: 1 }
    ]
  },
  {
    id: "cups",
    name: "Containers, Cups & Bowls",
    slug: "containers-cups-bowls",
    icon: "🥤",
    count: 1,
    subcategories: [
      { name: "Paper Cups", slug: "paper-cups", count: 1 }
    ]
  },
  {
    id: "apparel",
    name: "Apparel Packaging",
    slug: "apparel-packaging",
    icon: "👕",
    count: 2,
    subcategories: [
      { name: "Mailer Boxes", slug: "mailer-boxes", count: 1 },
      { name: "Shopping Bags", slug: "shopping-bags", count: 1 }
    ]
  },
  {
    id: "device",
    name: "Device Packaging",
    slug: "device-packaging",
    icon: "📱",
    count: 1,
    subcategories: [
      { name: "Phone Boxes", slug: "phone-boxes", count: 1 }
    ]
  },
  {
    id: "print",
    name: "Print Packaging",
    slug: "print-packaging",
    icon: "📦",
    count: 2,
    subcategories: [
      { name: "Mailer Boxes", slug: "mailer-boxes", count: 1 },
      { name: "Rigid Boxes", slug: "rigid-boxes", count: 1 }
    ]
  },
  {
    id: "tapes",
    name: "Packing Tapes",
    slug: "packing-tapes",
    icon: "🎗️",
    count: 2,
    subcategories: [
      { name: "Clear Packing Tape", slug: "clear-packing-tape", count: 1 },
      { name: "Printed Branding Tape", slug: "printed-branding-tape", count: 1 }
    ]
  },
  {
    id: "pharma",
    name: "Pharma Packaging",
    slug: "pharma-packaging",
    icon: "💊",
    count: 2,
    subcategories: [
      { name: "Medicine Boxes", slug: "medicine-boxes", count: 1 },
      { name: "Pill Bottles", slug: "pill-bottles", count: 1 }
    ]
  }
];

const productsData = [
  {
    name: "Kraft Mailer Box — Eco Series",
    slug: "kraft-mailer-box-eco",
    category: "print-packaging",
    subcategory: "mailer-boxes",
    moq: 50,
    unit: "piece",
    image: "/images/kraft mailer box.png",
    emoji: "📦",
    accent: "#D4A574",
    description: "Premium recyclable kraft mailer box with tamper-evident seal. Ideal for e-commerce brands committed to sustainability.",
    shortDesc: "Eco-friendly kraft mailer with custom print.",
    sizes: ['6×4×2"', '8×6×4"', '10×8×4"'],
    materials: ["Corrugated E-flute", "Recycled Kraft"],
    rating: 4.9,
    reviews: 1284,
    tags: ["eco", "bestseller", "mailers"],
    bestseller: true,
    inStock: true,
    stockCount: 150,
    features: ["100% recyclable", "Tamper-evident", "Full-color print", "FSC certified"]
  },
  {
    name: "Stand-Up Pouch with Resealable Zipper",
    slug: "stand-up-pouch-zipper",
    category: "pouches-sachets-bags",
    subcategory: "stand-up-pouches",
    moq: 500,
    unit: "piece",
    image: "/images/pouch.png",
    emoji: "👜",
    accent: "#F5B041",
    description: "Multi-layer stand-up pouch with resealable zipper. Perfect for snacks, coffee, tea, and dry goods.",
    shortDesc: "Resealable pouch with matte finish.",
    sizes: ["100g", "250g", "500g", "1kg"],
    materials: ["PET/PE", "Kraft/PET", "Aluminum Foil"],
    rating: 4.8,
    reviews: 842,
    tags: ["food-safe", "zipper"],
    newArrival: true,
    inStock: true,
    stockCount: 5000,
    features: ["Food-grade", "Resealable", "Barrier protection", "Custom print"]
  },
  {
    name: "Glass Jar with Bamboo Lid",
    slug: "glass-jar-bamboo",
    category: "jars",
    subcategory: "glass-jars",
    moq: 100,
    unit: "piece",
    image: "/images/glass jar.png",
    emoji: "🫙",
    accent: "#7FC4A7",
    description: "Elegant borosilicate glass jar with natural bamboo lid and silicone seal. Great for spices, tea, cosmetics.",
    shortDesc: "Premium glass jar with bamboo lid.",
    sizes: ["120ml", "250ml", "500ml"],
    materials: ["Borosilicate Glass", "Natural Bamboo"],
    rating: 4.9,
    reviews: 623,
    tags: ["premium", "eco"],
    bestseller: true,
    inStock: true,
    stockCount: 300,
    features: ["Airtight seal", "Food-safe", "Dishwasher safe", "Custom label"]
  },
  {
    name: "Aluminum Cosmetic Tube",
    slug: "aluminum-cosmetic-tube",
    category: "tubes",
    subcategory: "aluminum-tubes",
    moq: 300,
    unit: "piece",
    image: "/images/aluminum tube.png",
    emoji: "🧴",
    accent: "#B8860B",
    description: "Squeezable aluminum tube with premium screw cap. Ideal for hand creams, lotions, and ointments.",
    shortDesc: "Premium aluminum squeeze tube.",
    sizes: ["30ml", "50ml", "100ml"],
    materials: ["Aluminum", "Plastic Laminate"],
    rating: 4.7,
    reviews: 418,
    tags: ["cosmetic", "premium"],
    inStock: true,
    stockCount: 800,
    features: ["Airtight", "Tamper-evident", "Offset print", "Recyclable"]
  },
  {
    name: "Biodegradable Pizza Box",
    slug: "biodegradable-pizza-box",
    category: "food-packaging",
    subcategory: "pizza-boxes",
    moq: 100,
    unit: "piece",
    image: "/images/pizza box.png",
    emoji: "🍕",
    accent: "#E74C3C",
    description: "Heat-retaining biodegradable pizza box made from recycled corrugated cardboard. Features vent holes to prevent sogginess.",
    shortDesc: "Eco corrugated pizza box.",
    sizes: ["7 inch", "9 inch", "12 inch", "15 inch"],
    materials: ["Corrugated Cardboard", "FSC Recycled Paper"],
    rating: 4.8,
    reviews: 512,
    tags: ["food", "recyclable"],
    bestseller: true,
    inStock: true,
    stockCount: 2000,
    features: ["Ventilation holes", "Grease-resistant lining", "Biodegradable", "High structural strength"]
  },
  {
    name: "Gourmet Burger Box",
    slug: "gourmet-burger-box",
    category: "food-packaging",
    subcategory: "burger-boxes",
    moq: 200,
    unit: "piece",
    image: "/images/burger box.png",
    emoji: "🍔",
    accent: "#E67E22",
    description: "Sturdy clamshell burger box with greaseproof interior coating. Features dynamic ventilation to keep buns crisp.",
    shortDesc: "Premium greaseproof burger packaging.",
    sizes: ["Standard", "Large Double"],
    materials: ["Kraft Paperboard", "PE coating"],
    rating: 4.6,
    reviews: 320,
    tags: ["food", "takeaway"],
    inStock: true,
    stockCount: 1500,
    features: ["Grease-proof lining", "Quick lock tabs", "Microwave safe", "Stackable design"]
  },
  {
    name: "Clear Packing Tape - heavy duty",
    slug: "clear-packing-tape-heavy",
    category: "packing-tapes",
    subcategory: "clear-packing-tape",
    moq: 6,
    unit: "roll",
    image: "/images/clear packing tape.png",
    emoji: "🎗️",
    accent: "#95A5A6",
    description: "Ultra-adhesive clear packing tape for secure box sealing. Resists splitting and tearing during transport.",
    shortDesc: "Strong clear shipping tape.",
    sizes: ["2 inch x 65m", "3 inch x 65m"],
    materials: ["BOPP Film", "Acrylic Adhesive"],
    rating: 4.7,
    reviews: 290,
    tags: ["shipping", "supplies"],
    inStock: true,
    stockCount: 1200,
    features: ["High tensile strength", "UV resistant adhesive", "Standard core size", "Silent release"]
  }
];

const promotionsData = [
  {
    code: "SUMMER21",
    discountType: "percent",
    discountAmount: 10,
    description: "10% off summer sale",
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    usageLimit: 1000,
    usedCount: 0
  },
  {
    code: "WELCOME50",
    discountType: "flat",
    discountAmount: 50,
    description: "Flat ₹50 off on first order",
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    usageLimit: 5000,
    usedCount: 0
  }
];

const seedDB = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected!');

    // Clear collections
    console.log('Clearing old collections...');
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Promotion.deleteMany();
    await Review.deleteMany();
    await Support.deleteMany();
    await Payment.deleteMany();
    await Shipping.deleteMany();
    await Return.deleteMany();
    console.log('Cleared!');

    // Seed Categories
    console.log('Seeding categories...');
    const createdCategories = await Category.insertMany(categoriesData);
    console.log(`Seeded ${createdCategories.length} categories!`);

    // Seed Products
    console.log('Seeding products...');
    const createdProducts = await Product.insertMany(productsData);
    console.log(`Seeded ${createdProducts.length} products!`);

    // Seed Users
    console.log('Seeding admin and customer users...');
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@zolopacking.com',
      password: 'adminpassword123',
      role: 'admin',
      addresses: [
        {
          name: 'Zolo HQ Office',
          phone: '9876543210',
          street: '456 Business Park, Phase II',
          city: 'New Delhi',
          state: 'DL',
          zipCode: '110001',
          country: 'India',
          isDefault: true
        }
      ]
    });
    
    const customerUser = await User.create({
      name: 'Alice Cooper',
      email: 'customer@zolopacking.com',
      password: 'customerpassword123',
      role: 'user',
      addresses: [
        {
          name: 'Alice Home',
          phone: '9123456789',
          street: '123 Market St, Colaba',
          city: 'Mumbai',
          state: 'MH',
          zipCode: '400001',
          country: 'India',
          isDefault: true
        }
      ]
    });
    console.log('Seeded users successfully!');

    // Seed Promotions
    console.log('Seeding promotions/coupons...');
    const createdPromotions = await Promotion.insertMany(promotionsData);
    console.log(`Seeded ${createdPromotions.length} promotions!`);

    // Seed Reviews for some seeded products
    console.log('Seeding reviews...');
    if (createdProducts.length > 0) {
      const p1 = createdProducts[0];
      const p2 = createdProducts[1];
      
      await Review.create({
        productId: p1._id,
        userId: customerUser._id,
        rating: 5,
        comment: 'Absolutely amazing kraft mailer boxes! Strong corrugated material and excellent sustainable unboxing experience.'
      });

      await Review.create({
        productId: p2._id,
        userId: customerUser._id,
        rating: 4,
        comment: 'High quality stand-up pouches, zipper works very smoothly. Will definitely buy again.'
      });

      // Update product rating calculations
      p1.reviews = 1;
      p1.rating = 5;
      await p1.save();

      p2.reviews = 1;
      p2.rating = 4;
      await p2.save();
      console.log('Seeded reviews successfully!');
    }

    // Seed Support Ticket
    console.log('Seeding support tickets...');
    await Support.create({
      userId: customerUser._id,
      subject: 'Custom Printing Resolution Query',
      message: 'Hello, I uploaded my PDF logo for custom printing on mailer boxes. Can you confirm if the logo resolution of 300 DPI is sufficient?',
      status: 'Open',
      replies: [
        {
          senderId: adminUser._id,
          message: 'Hi Alice, yes! A resolution of 300 DPI is perfect for printing on our corrugated E-flute Kraft boxes. We will send a digital proof shortly.',
          timestamp: new Date()
        }
      ]
    });
    console.log('Seeded support tickets successfully!');

    console.log('Seeding database completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error during seeding: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
