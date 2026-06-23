// Mock Database of Products
const MOCK_PRODUCTS = [
  {
    id: 101,
    title: "AeroSound Max Wireless Headphones",
    category: "Electronics",
    price: 189.99,
    originalPrice: 249.99,
    rating: 4.8,
    reviewsCount: 142,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Experience acoustic perfection with the AeroSound Max. Featuring hybrid active noise cancellation (ANC), up to 45 hours of battery life, and high-fidelity custom drivers, these headphones isolate your music from the world. Made with memory foam earcups covered in breathable mesh fabric for ultimate long-wear comfort.",
    specs: {
      "Driver Size": "40mm Dynamic",
      "Battery Life": "Up to 45 Hours (ANC Off)",
      "Connectivity": "Bluetooth 5.2 & 3.5mm Aux",
      "Weight": "250g",
      "Water Resistance": "IPX4 Splash Proof"
    },
    reviews: [
      { name: "Marcus V.", rating: 5, comment: "Incredible sound quality and the active noise cancellation is top notch. Easily beats headphones twice the price!", date: "2026-05-12" },
      { name: "Sophia K.", rating: 4, comment: "Very comfortable for long working hours. The bass is clean and not overwhelming. Battery life is amazing.", date: "2026-06-01" },
      { name: "Liam O.", rating: 5, comment: "Fast shipping and superb packaging. Connects instantly to my phone and laptop simultaneously.", date: "2026-06-18" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: 102,
    title: "Chronos Smart Watch Series 5",
    category: "Electronics",
    price: 219.99,
    originalPrice: 299.99,
    rating: 4.6,
    reviewsCount: 98,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Stay connected, active, and healthy with the Chronos Smart Watch Series 5. Boasting a vibrant 1.78\" Always-On AMOLED display, dual-band GPS, advanced heart rate tracking, blood oxygen monitoring, and sleep analysis. Its aerospace-grade aluminum casing ensures elegance and durability in any setting.",
    specs: {
      "Display": "1.78\" Always-On AMOLED",
      "Battery Life": "Up to 7 Days (Typical Use)",
      "Sensors": "Heart Rate, SpO2, Accelerometer, Gyroscope",
      "Water Resistance": "5ATM (Up to 50m)",
      "Compatibility": "iOS & Android"
    },
    reviews: [
      { name: "Emma R.", rating: 5, comment: "I love the screen! It is so bright even under direct sunlight. Sleep tracking is highly accurate.", date: "2026-04-30" },
      { name: "David C.", rating: 4, comment: "Good battery life, lasts about 6 days for me with normal usage. Custom watch faces are very nice.", date: "2026-05-22" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: 103,
    title: "Apex Pro Mechanical Keyboard",
    category: "Electronics",
    price: 129.99,
    originalPrice: 159.99,
    rating: 4.9,
    reviewsCount: 215,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80"
    ],
    description: "The Apex Pro mechanical keyboard features custom linear red switches designed for smooth, rapid-fire typing. It boasts individually backlit keys with 16.8 million color options, custom macro programming, and a premium magnetic wrist rest. Crafted with an aircraft-grade aluminum alloy top frame.",
    specs: {
      "Switch Type": "Linear Red Mechanical",
      "Backlight": "Per-Key RGB Customization",
      "Layout": "Tenkeyless (TKL)",
      "Keycaps": "Double-shot PBT",
      "Interface": "Detachable USB Type-C"
    },
    reviews: [
      { name: "Alex P.", rating: 5, comment: "Absolutely phenomenal typing experience. The keystrokes feel buttery smooth. Build quality is solid as a rock.", date: "2026-05-15" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: 105,
    title: "Nomad Canvas Adventure Backpack",
    category: "Fashion",
    price: 79.99,
    originalPrice: 99.99,
    rating: 4.7,
    reviewsCount: 112,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Built for city streets and mountain trails alike, the Nomad Backpack is crafted from water-resistant wax-coated cotton canvas and premium full-grain leather straps. Features a dedicated padded 15.6\" laptop compartment, multiple quick-access utility pockets, and ventilated mesh back padding.",
    specs: {
      "Capacity": "28 Liters",
      "Material": "Water-resistant Waxed Canvas & Leather",
      "Laptop Sleeve": "Up to 16-inch Macbook Pro",
      "Dimensions": "48 x 30 x 18 cm",
      "Weight": "1.1kg"
    },
    reviews: [
      { name: "John T.", rating: 5, comment: "Strong stitches and very roomy. Holds all my books, a water bottle, and my laptop comfortably.", date: "2026-05-20" },
      { name: "Chloe M.", rating: 4, comment: "Beautiful retro look. The leather accents are genuine and smell nice. Fits well as a flight carry-on.", date: "2026-06-12" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: 106,
    title: "Vanguard Classic Leather Jacket",
    category: "Fashion",
    price: 249.99,
    originalPrice: 349.99,
    rating: 4.8,
    reviewsCount: 84,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=600&auto=format&fit=crop&q=80"
    ],
    description: "A timeless masterpiece, the Vanguard Leather Jacket is tailored from premium grade lambskin leather. Features a classic asymmetrical zipper closure, polished stainless steel hardware, zippered cuffs, and three front pockets. Soft polyester lining ensures comfort during any season.",
    specs: {
      "Material": "100% Genuine Lambskin Leather",
      "Lining": "100% Polyester Satin",
      "Closure": "YKK Asymmetrical Zipper",
      "Pockets": "3 Exterior Zip Pockets, 2 Interior Pockets",
      "Fit": "Slim / Modern Fit"
    },
    reviews: [
      { name: "James D.", rating: 5, comment: "Supple, soft leather and fits me perfectly. It feels expensive and heavy. Extremely pleased.", date: "2026-04-18" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: 107,
    title: "Urban Knit Comfort Sneakers",
    category: "Fashion",
    price: 69.99,
    originalPrice: 89.99,
    rating: 4.4,
    reviewsCount: 154,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Engineered for active lifestyles, these sneakers feature an engineered knit upper that molds dynamically to your foot for a sock-like fit. A lightweight EVA midsole provides outstanding energy return and joint cushioning, while the rubber outsole delivers durable multi-surface traction.",
    specs: {
      "Upper Material": "Breathable Fly-knit Mesh",
      "Midsole": "Ultra-lightweight EVA Cushioning",
      "Outsole": "Slip-resistant Rubber Grip",
      "Arch Support": "Neutral",
      "Closure": "Lace-up Elastic Collar"
    },
    reviews: [
      { name: "Natalie H.", rating: 4, comment: "Very lightweight, feels like walking on clouds. Excellent for walking around the city. Size runs slightly large.", date: "2026-05-30" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: 108,
    title: "Solstice Polarized Sunglasses",
    category: "Fashion",
    price: 49.99,
    originalPrice: 69.99,
    rating: 4.6,
    reviewsCount: 73,
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Protect your eyes with flair. The Solstice sunglasses feature polarized tri-acetate cellulose (TAC) lenses that block 99% of harmful UVA & UVB rays. The lightweight TR90 frame provides incredible flexibility, making it impact-resistant and comfortable for sports and daily leisure.",
    specs: {
      "Lens Material": "Polarized TAC (Tri-Acetate Cellulose)",
      "Frame Material": "TR90 Flexible Polymer",
      "UV Protection": "UV400 (100% Protection)",
      "Lens Width": "54mm",
      "Bridge Width": "18mm"
    },
    reviews: [
      { name: "Lucas M.", rating: 5, comment: "Unbelievable clarity. They cut glare perfectly when driving. High-quality build, feels robust.", date: "2026-06-08" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: 109,
    title: "FlexiBand Resistance Set",
    category: "Fitness & Home",
    price: 34.99,
    originalPrice: 49.99,
    rating: 4.7,
    reviewsCount: 190,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Get a full body workout anywhere. The FlexiBand set includes 5 stackable latex resistance bands ranging from 10 lbs to 50 lbs, totaling 150 lbs of resistance. Complete with 2 cushioned handles, 2 ankle straps, a heavy-duty door anchor, and a compact carrying pouch.",
    specs: {
      "Material": "100% Natural Latex",
      "Bands Included": "5 Color-coded Bands (10/20/30/40/50 lbs)",
      "Max Resistance": "150 lbs Combined",
      "Accessories": "2 Handles, 2 Ankle Straps, 1 Door Anchor, Carry Bag",
      "Exercise Guide": "Included PDF Link"
    },
    reviews: [
      { name: "Tyler B.", rating: 5, comment: "Heavy-duty clips and the bands feel very thick and safe. Perfect replacement for bulky gym equipment.", date: "2026-05-10" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: 110,
    title: "HydraSip Insulated Flask",
    category: "Fitness & Home",
    price: 24.99,
    originalPrice: 34.99,
    rating: 4.8,
    reviewsCount: 310,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1589362473230-cf11208b5866?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Keep your drinks ice-cold for up to 24 hours or piping hot for up to 12 hours. Constructed with premium 18/8 food-grade stainless steel double-walled vacuum insulation. Features a durable powder-coated finish that won't sweat, and a leakproof straw lid.",
    specs: {
      "Capacity": "32 oz (approx. 946 ml)",
      "Material": "18/8 Food-grade Stainless Steel",
      "Insulation": "Double-wall Vacuum Sealed",
      "Hot/Cold Retain": "24h Cold / 12h Hot",
      "BPA Free": "Yes"
    },
    reviews: [
      { name: "Sophia A.", rating: 5, comment: "I left it in my hot car for 8 hours and my water still had ice cubes in it! Highly recommend.", date: "2026-06-05" },
      { name: "Daniel W.", rating: 4, comment: "Solid bottle, great straw mechanism. Doesn't leak at all. A bit heavy when full, but that's expected.", date: "2026-06-15" }
    ],
    inStock: true,
    featured: true
  },
  {
    id: 111,
    title: "ZenMat Eco Yoga Mat",
    category: "Fitness & Home",
    price: 39.99,
    originalPrice: 54.99,
    rating: 4.5,
    reviewsCount: 52,
    image: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Practice mindfully on our ZenMat. Made from eco-friendly thermoplastic elastomer (TPE), this mat is completely non-toxic, PVC-free, and biodegradable. The dual-sided non-slip texture offers exceptional grip and superior joint cushioning (6mm thickness) for stable balancing poses.",
    specs: {
      "Material": "Eco-friendly TPE (Thermal Plastic Elastomer)",
      "Thickness": "6mm",
      "Dimensions": "183cm x 61cm",
      "Weight": "850g",
      "Texture": "Dual-sided Non-slip Grip"
    },
    reviews: [
      { name: "Elena G.", rating: 4, comment: "Very good grip even when hands get sweaty. Love that it doesn't smell like plastic. Soft on my knees.", date: "2026-05-25" }
    ],
    inStock: true,
    featured: false
  },
  {
    id: 112,
    title: "AuraGlow Smart Desk Lamp",
    category: "Fitness & Home",
    price: 59.99,
    originalPrice: 79.99,
    rating: 4.7,
    reviewsCount: 125,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=600&auto=format&fit=crop&q=80"
    ],
    description: "Illuminate your workspaces and charge your devices seamlessly. The AuraGlow Smart Lamp provides 5 color temperature modes and 10 brightness levels controlled via an intuitive touch panel. Built with a 10W wireless fast-charging pad on its base and an auto-off timer.",
    specs: {
      "Brightness": "Up to 600 Lumens",
      "Color Temp": "2700K - 6500K (5 levels)",
      "Wireless Charging": "10W Qi Fast Charge Base",
      "USB Output": "5V/1A USB Port",
      "Adjustability": "Multi-angle Foldable Arm & Head"
    },
    reviews: [
      { name: "Robert H.", rating: 5, comment: "The touch panel is highly responsive. Wireless charger works perfectly through my phone case. Looks very futuristic.", date: "2026-06-14" }
    ],
    inStock: true,
    featured: true
  }
];
