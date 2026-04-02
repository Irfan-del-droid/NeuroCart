require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const BehaviorSession = require('../models/BehaviorSession');
const Store = require('../models/Store');
const Workspace = require('../models/Workspace');

const DEMO_TENANT_ID = 'tenant_demo_001';
const DEMO_SITE_KEY = 'nc_site_e1b2de8f4eac4ee5a8ff4467';
const DEMO_API_KEY = 'nc_api_e1b2de8f4eac4ee5a8ff4467';

const categories = ['Electronics', 'Clothing', 'Home & Kitchen', 'Books', 'Sports', 'Beauty'];

const sampleProducts = [
  { name: 'AirPods Pro (3rd Gen)', description: 'Active noise cancellation, up to 30hr battery, spatial audio', price: 249, originalPrice: 279, category: 'Electronics', tags: ['audio', 'wireless', 'apple', 'earbuds'], rating: { average: 4.8, count: 2847 }, popularityScore: 95, conversionRate: 0.72, isFeatured: true, viewCount: 12400, cartAddCount: 4200, purchaseCount: 3020, images: ['https://images.unsplash.com/photo-1606741965509-717f4ca5a01e?w=400&q=80'] },
  { name: 'Sony WH-1000XM5', description: 'Industry-leading noise cancelling headphones with 30-hour battery', price: 299, originalPrice: 349, category: 'Electronics', tags: ['audio', 'wireless', 'sony', 'headphones'], rating: { average: 4.7, count: 3241 }, popularityScore: 92, conversionRate: 0.65, viewCount: 9800, cartAddCount: 3100, purchaseCount: 2015, images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'] },
  { name: 'Samsung 65" QLED TV', description: '4K Ultra HD Smart TV with Quantum Dot technology', price: 899, originalPrice: 1099, category: 'Electronics', tags: ['tv', 'samsung', '4k', 'smart'], rating: { average: 4.6, count: 1823 }, popularityScore: 88, conversionRate: 0.42, viewCount: 7600, cartAddCount: 2100, purchaseCount: 882, images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f4bab?w=400&q=80'] },
  { name: 'MacBook Air M3', description: '15.3-inch display, 18hr battery, M3 chip with 8-core GPU', price: 1299, originalPrice: 1399, category: 'Electronics', tags: ['laptop', 'apple', 'mac', 'm3'], rating: { average: 4.9, count: 4102 }, popularityScore: 98, conversionRate: 0.58, isFeatured: true, viewCount: 15800, cartAddCount: 6200, purchaseCount: 3600, images: ['https://images.unsplash.com/photo-1611186871525-ac0a5de2423b?w=400&q=80'] },
  { name: 'Nike Air Max 270', description: 'Max Air unit in the heel for all-day comfort', price: 150, originalPrice: 180, category: 'Clothing', tags: ['shoes', 'nike', 'running', 'sneakers'], rating: { average: 4.5, count: 5632 }, popularityScore: 85, conversionRate: 0.68, viewCount: 11200, cartAddCount: 4800, purchaseCount: 3264, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80'] },
  { name: 'Levi\'s 501 Original Jeans', description: 'The original straight jeans since 1873', price: 69, originalPrice: 89, category: 'Clothing', tags: ['jeans', 'levis', 'denim', 'classic'], rating: { average: 4.4, count: 8921 }, popularityScore: 82, conversionRate: 0.74, viewCount: 9400, cartAddCount: 5200, purchaseCount: 3848, images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80'] },
  { name: 'Instant Pot Duo 7-in-1', description: 'Electric pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker & warmer', price: 89, originalPrice: 119, category: 'Home & Kitchen', tags: ['cooking', 'instant-pot', 'pressure-cooker'], rating: { average: 4.7, count: 12847 }, popularityScore: 90, conversionRate: 0.76, isFeatured: true, viewCount: 8900, cartAddCount: 5100, purchaseCount: 3876, images: ['https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80'] },
  { name: 'Dyson V15 Detect', description: 'Laser reveals invisible dust. 60 minutes of fade-free power', price: 649, originalPrice: 749, category: 'Home & Kitchen', tags: ['vacuum', 'dyson', 'cordless', 'cleaning'], rating: { average: 4.8, count: 2341 }, popularityScore: 87, conversionRate: 0.48, viewCount: 6700, cartAddCount: 2100, purchaseCount: 1008, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'] },
  { name: 'Atomic Habits - James Clear', description: 'Tiny Changes, Remarkable Results. #1 NYT Bestseller', price: 16, originalPrice: 27, category: 'Books', tags: ['self-help', 'productivity', 'habits', 'bestseller'], rating: { average: 4.9, count: 52031 }, popularityScore: 99, conversionRate: 0.89, viewCount: 22100, cartAddCount: 12400, purchaseCount: 11036, images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&q=80'] },
  { name: 'Peloton Bike+', description: 'The ultimate home fitness experience with live and on-demand classes', price: 2495, originalPrice: 2995, category: 'Sports', tags: ['fitness', 'cycling', 'peloton', 'exercise'], rating: { average: 4.6, count: 3421 }, popularityScore: 78, conversionRate: 0.22, viewCount: 5400, cartAddCount: 890, purchaseCount: 198, images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80'] },
  { name: 'Oura Ring Gen3', description: 'Advanced health tracking with sleep, readiness, activity insights', price: 299, originalPrice: 299, category: 'Electronics', tags: ['health', 'fitness', 'wearable', 'sleep'], rating: { average: 4.5, count: 4231 }, popularityScore: 84, conversionRate: 0.52, viewCount: 7800, cartAddCount: 2900, purchaseCount: 1508, images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'] },
  { name: 'Charlotte Tilbury Flawless Filter', description: 'Complexion booster for a natural, radiant glow', price: 44, originalPrice: 44, category: 'Beauty', tags: ['makeup', 'foundation', 'charlotte-tilbury', 'glow'], rating: { average: 4.6, count: 8921 }, popularityScore: 88, conversionRate: 0.71, viewCount: 10200, cartAddCount: 4800, purchaseCount: 3408, images: ['https://images.unsplash.com/photo-1631214524020-3c69f85d95d3?w=400&q=80'] },
  { name: 'Kindle Paperwhite', description: '6.8" display, adjustable warm light, waterproof, 3 months battery', price: 139, originalPrice: 159, category: 'Electronics', tags: ['ereader', 'kindle', 'amazon', 'books'], rating: { average: 4.7, count: 23041 }, popularityScore: 91, conversionRate: 0.78, viewCount: 13400, cartAddCount: 7200, purchaseCount: 5616, images: ['https://images.unsplash.com/photo-1523978591478-c753949ff840?w=400&q=80'] },
  { name: 'Vitamix 5200 Blender', description: 'Variable speed control, aircraft-grade stainless steel, self-cleaning', price: 399, originalPrice: 449, category: 'Home & Kitchen', tags: ['blender', 'vitamix', 'smoothie', 'kitchen'], rating: { average: 4.8, count: 7821 }, popularityScore: 86, conversionRate: 0.55, viewCount: 6200, cartAddCount: 2400, purchaseCount: 1320, images: ['https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=400&q=80'] },
  { name: 'Patagonia Nano Puff Jacket', description: 'Lightweight, packable, weather-resistant recycled materials', price: 199, originalPrice: 249, category: 'Clothing', tags: ['jacket', 'patagonia', 'outdoor', 'insulated'], rating: { average: 4.7, count: 4103 }, popularityScore: 83, conversionRate: 0.61, viewCount: 7100, cartAddCount: 2900, purchaseCount: 1769, images: ['https://images.unsplash.com/photo-1512327428383-19dd3bbd6ba4?w=400&q=80'] },
];

// Generate realistic behavior sessions
function generateSession(tenantId, fatigueLevel) {
  const sessionId = `session_${Math.random().toString(36).slice(2, 11)}`;
  const startedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);

  const events = [];
  const productIds = sampleProducts.map((_, i) => `product_${i}`);

  let fatigueConfig;
  switch (fatigueLevel) {
    case 'critical':
      fatigueConfig = { scrollCount: 80, filterChanges: 12, productViews: 25, cartCycles: 5, duration: 22 };
      break;
    case 'high':
      fatigueConfig = { scrollCount: 50, filterChanges: 8, productViews: 16, cartCycles: 3, duration: 14 };
      break;
    case 'moderate':
      fatigueConfig = { scrollCount: 25, filterChanges: 4, productViews: 8, cartCycles: 1, duration: 8 };
      break;
    case 'low':
      fatigueConfig = { scrollCount: 12, filterChanges: 2, productViews: 4, cartCycles: 0, duration: 4 };
      break;
    default:
      fatigueConfig = { scrollCount: 5, filterChanges: 0, productViews: 2, cartCycles: 0, duration: 2 };
  }

  // Scroll events
  let direction = 'down';
  for (let i = 0; i < fatigueConfig.scrollCount; i++) {
    if (i % 8 === 0) direction = direction === 'down' ? 'up' : 'down';
    events.push({
      type: 'scroll',
      timestamp: new Date(startedAt.getTime() + i * 15000),
      data: {
        speed: 200 + Math.random() * 800 * (fatigueLevel === 'critical' ? 2 : 1),
        direction,
        position: Math.random() * 100,
      },
    });
  }

  // Filter events
  const filters = ['price', 'rating', 'category', 'brand', 'size', 'color'];
  for (let i = 0; i < fatigueConfig.filterChanges; i++) {
    events.push({
      type: 'filter',
      timestamp: new Date(startedAt.getTime() + i * 90000),
      data: {
        filterName: filters[i % filters.length],
        action: Math.random() > 0.3 ? 'apply' : 'clear',
      },
    });
  }

  // Product view events (with repeats for high fatigue)
  const viewedProducts = [];
  for (let i = 0; i < fatigueConfig.productViews; i++) {
    const pid = productIds[Math.floor(Math.random() * 5)]; // limited pool = repeats
    viewedProducts.push(pid);
    events.push({
      type: 'view',
      timestamp: new Date(startedAt.getTime() + i * 60000),
      data: { productId: pid, duration: 3000 + Math.random() * 15000 },
    });
  }

  // Cart cycle events
  for (let i = 0; i < fatigueConfig.cartCycles; i++) {
    const pid = productIds[Math.floor(Math.random() * 3)];
    events.push({
      type: 'cart',
      timestamp: new Date(startedAt.getTime() + i * 120000),
      data: { productId: pid, action: 'add' },
    });
    events.push({
      type: 'cart',
      timestamp: new Date(startedAt.getTime() + i * 120000 + 30000),
      data: { productId: pid, action: 'remove' },
    });
  }

  const converted = fatigueLevel === 'none' ? Math.random() > 0.3 : fatigueLevel === 'critical' ? Math.random() > 0.85 : Math.random() > 0.6;

  const durationMs = fatigueConfig.duration * 60 * 1000;

  return {
    sessionId,
    tenantId,
    userId: `user_${Math.random().toString(36).slice(2, 8)}`,
    startedAt,
    lastActivity: new Date(startedAt.getTime() + durationMs),
    endedAt: new Date(startedAt.getTime() + durationMs),
    events,
    fatigueScore: { none: 10, low: 30, moderate: 55, high: 72, critical: 88 }[fatigueLevel],
    fatigueLevel,
    cognitiveLoadScore: { none: 8, low: 25, moderate: 48, high: 68, critical: 85 }[fatigueLevel],
    decisionConfidence: { none: 90, low: 72, moderate: 50, high: 30, critical: 12 }[fatigueLevel],
    converted,
    uiAdaptationTriggered: ['moderate', 'high', 'critical'].includes(fatigueLevel),
    metrics: {
      filterChanges: fatigueConfig.filterChanges,
      totalProductViews: fatigueConfig.productViews,
      cartAddCount: fatigueConfig.cartCycles,
      cartRemoveCount: fatigueConfig.cartCycles,
    },
  };
}

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      BehaviorSession.deleteMany({}),
      Store.deleteMany({}),
      Workspace.deleteMany({}),
    ]);

    // Drop stale unique indexes that might have persisted from old schemas
    await Product.collection.dropIndex('slug_1').catch(() => {});

    console.log('🧹 Cleared existing data');

    // Create demo merchant user
    const demoUser = await User.create({
      name: 'Demo Merchant',
      email: 'demo@neurocart.ai',
      password: 'demo123456',
      role: 'merchant',
      plan: 'pro',
      apiKey: DEMO_API_KEY,
      tenantId: DEMO_TENANT_ID,
    });
    console.log(`✅ Created demo user: demo@neurocart.ai / demo123456`);

    // Create workspace + store for strategy key test
    const demoWorkspace = await Workspace.create({
      name: 'Demo Merchant Workspace',
      ownerId: demoUser._id,
      plan: 'pro',
      isActive: true,
    });

    await Store.create({
      workspaceId: demoWorkspace._id,
      name: 'Demo Store',
      url: 'http://localhost:3000',
      platformType: 'custom',
      businessCategory: 'electronics',
      siteKey: DEMO_SITE_KEY,
      apiKey: DEMO_API_KEY,
      verificationToken: `nc_verify_${Math.random().toString(36).slice(2, 16)}`,
      verificationStatus: 'verified',
      sdkStatus: 'active',
      connectionStatus: 'connected',
      trackingEnabled: true,
      interventionsEnabled: true,
      allowedOrigins: ['http://localhost:3000', 'http://localhost:5173'],
      settings: {
        batchInterval: 3000,
        maxBatchSize: 10,
        sessionTimeout: 30,
        enableScrollTracking: true,
        enableHoverTracking: true,
        enableCartTracking: true,
        enableFilterTracking: true,
      },
      isActive: true,
    });
    console.log(`✅ Created demo store with siteKey ${DEMO_SITE_KEY}`);

    // Create products
    const productsWithTenant = sampleProducts.map((p) => ({
      ...p,
      tenantId: DEMO_TENANT_ID,
    }));
    await Product.insertMany(productsWithTenant);
    console.log(`✅ Created ${sampleProducts.length} products`);

    // Generate behavior sessions
    const sessions = [];
    const fatigueLevels = ['none', 'low', 'moderate', 'high', 'critical'];
    const sessionCounts = { none: 40, low: 30, moderate: 50, high: 40, critical: 20 };

    for (const level of fatigueLevels) {
      for (let i = 0; i < sessionCounts[level]; i++) {
        sessions.push(generateSession(DEMO_TENANT_ID, level));
      }
    }

    await BehaviorSession.insertMany(sessions);
    console.log(`✅ Created ${sessions.length} behavior sessions`);

    console.log('\n🚀 Database seeded successfully!');
    console.log('─────────────────────────────────────');
    console.log(`Demo Login:    demo@neurocart.ai / demo123456`);
    console.log(`Tenant ID:     ${DEMO_TENANT_ID}`);
    console.log(`API Key:       ${DEMO_API_KEY}`);
    console.log('─────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seedDatabase();
