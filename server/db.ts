import fs from 'fs';
import path from 'path';
import { Product, Order, User, Category, OrderStatus, Stats } from '../src/types.js';

interface DatabaseSchema {
  users: User[];
  products: Product[];
  categories: Category[];
  orders: Order[];
}

const DB_FILE = path.join(process.cwd(), 'server', 'data', 'ecommerce_db.json');

const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Electronics', slug: 'electronics', description: 'Headphones, wearables, smart audio & devices', iconName: 'Headphones', itemCount: 6 },
  { id: 'cat-2', name: 'Apparel & Wear', slug: 'apparel', description: 'Premium casual wear, jackets, and footwear', iconName: 'Shirt', itemCount: 4 },
  { id: 'cat-3', name: 'Home & Office', slug: 'home-office', description: 'Ergonomic workspace gear and modern living essentials', iconName: 'Laptop', itemCount: 4 },
  { id: 'cat-4', name: 'Accessories', slug: 'accessories', description: 'Wallets, bags, smart travel gear & timepieces', iconName: 'Watch', itemCount: 4 }
];

const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    name: 'Alex Rivera (Store Admin)',
    email: 'admin@novamart.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '+1 (555) 987-6543',
    createdAt: new Date('2026-01-10T08:00:00Z').toISOString()
  },
  {
    id: 'usr-cust-1',
    name: 'Sarah Chen',
    email: 'sarah.customer@novamart.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    phone: '+1 (555) 234-5678',
    address: {
      street: '742 Evergreen Terrace',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'United States'
    },
    createdAt: new Date('2026-01-15T10:30:00Z').toISOString()
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'AeroPulse Wireless ANC Headphones',
    slug: 'aeropulse-wireless-anc-headphones',
    description: 'High-fidelity audio engineered with active hybrid noise cancellation, custom 40mm beryllium acoustic drivers, 48-hour battery life, and ultra-plush memory foam earcups.',
    price: 249.99,
    originalPrice: 299.99,
    category: 'Electronics',
    stock: 24,
    rating: 4.9,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Best Seller', 'ANC', 'Wireless', 'Bluetooth 5.3'],
    specs: {
      'Driver Size': '40mm Beryllium',
      'Battery Life': 'Up to 48 Hours',
      'Connectivity': 'Bluetooth 5.3 + 3.5mm Aux',
      'Weight': '250g',
      'Water Resistance': 'IPX4 Splashproof'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-01T00:00:00Z').toISOString()
  },
  {
    id: 'prod-2',
    name: 'Chronos Horizon Smartwatch Series X',
    slug: 'chronos-horizon-smartwatch-x',
    description: 'Aerospace-grade titanium chassis with vivid sapphire AMOLED display, continuous ECG & SpO2 biometric tracking, dual-band GPS, and 14-day battery reserve.',
    price: 389.00,
    originalPrice: 429.00,
    category: 'Electronics',
    stock: 12,
    rating: 4.8,
    reviewsCount: 98,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Titanium', 'GPS', 'ECG', 'Waterproof 50m'],
    specs: {
      'Display': '1.43" AMOLED 466x466',
      'Material': 'Grade 5 Titanium & Sapphire',
      'Battery': '14 Days Typical',
      'Sensors': 'Optical Heart, SpO2, ECG, Barometer',
      'Water Rating': '5 ATM / 50 meters'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-02T00:00:00Z').toISOString()
  },
  {
    id: 'prod-3',
    name: 'Minimalist Matte Mechanical Keyboard',
    slug: 'minimalist-matte-mechanical-keyboard',
    description: '75% compact layout featuring hot-swappable tactile switches, sound-dampening silicone gaskets, customizable RGB backlighting, and CNC anodized aluminum frame.',
    price: 139.50,
    originalPrice: 165.00,
    category: 'Home & Office',
    stock: 18,
    rating: 4.7,
    reviewsCount: 76,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Hot-Swap', 'RGB', 'Compact 75%', 'Aluminum'],
    specs: {
      'Layout': '75% ANSI (82 Keys)',
      'Switches': 'Gateron Pro Brown (Tactile)',
      'Connection': 'Tri-mode (Type-C, 2.4Ghz, BT 5.1)',
      'Keycaps': 'PBT Double-Shot OEM Profile',
      'Battery': '4000 mAh'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-05T00:00:00Z').toISOString()
  },
  {
    id: 'prod-4',
    name: 'Nordic Ceramic Coffee Carafe & Dripper',
    slug: 'nordic-ceramic-coffee-carafe',
    description: 'Handcrafted stoneware pour-over dripper with thermal insulated glass carafe. Engineered for optimal extraction balance and modern kitchen aesthetics.',
    price: 58.00,
    originalPrice: 70.00,
    category: 'Home & Office',
    stock: 35,
    rating: 4.9,
    reviewsCount: 64,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Handcrafted', 'Ceramic', 'Coffee Gear', 'Eco-friendly'],
    specs: {
      'Capacity': '600 ml (2-4 cups)',
      'Material': 'Lead-free Stoneware + Borosilicate Glass',
      'Filter Compatibility': 'V60 02 standard filters',
      'Dishwasher Safe': 'Yes'
    },
    isFeatured: false,
    createdAt: new Date('2026-01-08T00:00:00Z').toISOString()
  },
  {
    id: 'prod-5',
    name: 'Solstice All-Weather Technical Parka',
    slug: 'solstice-all-weather-parka',
    description: '3-layer waterproof breathable shell with taped seams, magnetic pocket closures, recycled thermal fill, and an articulated storm hood for extreme cold climate versatility.',
    price: 215.00,
    originalPrice: 260.00,
    category: 'Apparel & Wear',
    stock: 8,
    rating: 4.8,
    reviewsCount: 52,
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Waterproof', 'Thermal Insulated', 'Limited Run'],
    specs: {
      'Waterproof Rating': '20,000mm hydrostatic head',
      'Insulation': 'PrimaLoft Eco 160g',
      'Pockets': '6 exterior fleece lined + 2 internal zippered',
      'Fit': 'Tailored Athletic Fit'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-12T00:00:00Z').toISOString()
  },
  {
    id: 'prod-6',
    name: 'Orbit Lumbar Ergonomic Office Task Chair',
    slug: 'orbit-lumbar-ergonomic-chair',
    description: 'Dynamic self-adjusting lumbar curve, breathable 4D mesh back, multi-directional 3D armrests, and synchro-tilt mechanism engineered for 12+ hour daily focus.',
    price: 349.99,
    originalPrice: 420.00,
    category: 'Home & Office',
    stock: 6,
    rating: 4.9,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1580481077198-c827b320097f?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Ergonomic', 'Mesh', 'Adjustable', 'BIFMA Certified'],
    specs: {
      'Weight Capacity': '330 lbs (150 kg)',
      'Recline Angle': '90° - 135°',
      'Base': 'Heavy-duty polished steel',
      'Warranty': '5-Year Structural'
    },
    isFeatured: false,
    createdAt: new Date('2026-01-14T00:00:00Z').toISOString()
  },
  {
    id: 'prod-7',
    name: 'Vanguard Full-Grain Leather Weekender Bag',
    slug: 'vanguard-leather-weekender-bag',
    description: 'Vegetable-tanned full-grain Italian leather duffel with dedicated padded 16" laptop sleeve, water-resistant shoe compartment, and solid brass hardware.',
    price: 189.00,
    originalPrice: 225.00,
    category: 'Accessories',
    stock: 14,
    rating: 4.9,
    reviewsCount: 110,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    additionalImages: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80'
    ],
    tags: ['Italian Leather', 'Travel', 'Handmade', 'TSA Compliant'],
    specs: {
      'Dimensions': '52cm x 28cm x 26cm (38 Liters)',
      'Laptop Sleeve': 'Fits up to 16" MacBook Pro',
      'Hardware': 'Antiqued solid brass YKK zippers',
      'Strap': 'Removable padded leather shoulder strap'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-18T00:00:00Z').toISOString()
  },
  {
    id: 'prod-8',
    name: 'Apex Studio 4K Ultra-Wide Monitor Light Bar',
    slug: 'apex-studio-monitor-light-bar',
    description: 'Asymmetrical optical glare-free design that illuminates your entire desk without reflecting on screens. Touch wireless puck controller with auto-dimming ambient lux sensor.',
    price: 79.99,
    originalPrice: 99.99,
    category: 'Electronics',
    stock: 29,
    rating: 4.7,
    reviewsCount: 43,
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80',
    tags: ['Desk Setup', 'Eye Care', 'USB-C', 'Wireless Dial'],
    specs: {
      'Color Temperature': '2700K - 6500K Stepless',
      'Color Rendering': 'Ra > 95 High CRI',
      'Power Source': 'USB Type-C (5V 2A)',
      'Mounting': 'Gravity pivot clip fits curved & flat monitors'
    },
    isFeatured: false,
    createdAt: new Date('2026-01-20T00:00:00Z').toISOString()
  },
  {
    id: 'prod-9',
    name: 'Velocity Low-Top Knit Running Trainers',
    slug: 'velocity-knit-running-trainers',
    description: 'Breathable engineered jacquard upper with high-energy rebound nitrogen-infused EVA foam midsole and targeted carbon-composite plate for effortless strides.',
    price: 129.99,
    originalPrice: 155.00,
    category: 'Apparel & Wear',
    stock: 20,
    rating: 4.6,
    reviewsCount: 67,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    tags: ['Lightweight', 'Running', 'Breathable', 'Carbon Plate'],
    specs: {
      'Weight': '210g (Size 9)',
      'Drop': '8mm heel-to-toe drop',
      'Midsole': 'Nitro-Foam Pro High Rebound',
      'Outsole': 'Continental Rubber traction grip'
    },
    isFeatured: false,
    createdAt: new Date('2026-01-22T00:00:00Z').toISOString()
  },
  {
    id: 'prod-10',
    name: 'Strata Minimalist RFID Bifold Wallet',
    slug: 'strata-rfid-bifold-wallet',
    description: 'Slimline aerospace aluminum inner core wrapped in top-grain crazy-horse leather. Quick-draw thumb ejector holds up to 8 cards with integrated cash strap.',
    price: 45.00,
    originalPrice: 55.00,
    category: 'Accessories',
    stock: 45,
    rating: 4.8,
    reviewsCount: 88,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
    tags: ['RFID Blocking', 'Slim', 'Everyday Carry'],
    specs: {
      'Card Capacity': 'Up to 8 cards + 6 folded bills',
      'RFID Protection': 'Blocks 13.56 MHz frequencies',
      'Thickness': 'Just 9mm empty',
      'Weight': '55g'
    },
    isFeatured: false,
    createdAt: new Date('2026-01-25T00:00:00Z').toISOString()
  },
  {
    id: 'prod-11',
    name: 'Pulse Pro Wireless Charging Pad 3-in-1',
    slug: 'pulse-pro-3-in-1-wireless-charger',
    description: 'Fast charge your phone, smartwatch, and earbuds simultaneously on a single sleek magnetic folding stand. Solid aluminum base with soft-touch silicone pads.',
    price: 69.99,
    originalPrice: 89.99,
    category: 'Electronics',
    stock: 3, // Low stock demo!
    rating: 4.7,
    reviewsCount: 39,
    image: 'https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=800&auto=format&fit=crop&q=80',
    tags: ['Low Stock', 'MagSafe', 'Fast Charge 15W', 'Travel Foldable'],
    specs: {
      'Output': '15W Phone + 5W Watch + 5W Earbuds',
      'Input': 'USB-C PD 30W Adapter included',
      'Compatibility': 'MagSafe & Qi Wireless enabled devices'
    },
    isFeatured: true,
    createdAt: new Date('2026-01-28T00:00:00Z').toISOString()
  },
  {
    id: 'prod-12',
    name: 'Elemental Matte Stainless Water Flask (1L)',
    slug: 'elemental-stainless-water-flask',
    description: 'Double-wall vacuum insulation keeps ice cold for 28 hours or steaming hot for 14 hours. Powder coated exterior with leakproof spout lid and paracord carry loop.',
    price: 38.00,
    originalPrice: 48.00,
    category: 'Accessories',
    stock: 50,
    rating: 4.9,
    reviewsCount: 115,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
    tags: ['BPA Free', 'Vacuum Insulated', 'Outdoor'],
    specs: {
      'Volume': '32 oz / 1000 ml',
      'Steel Grade': '18/8 Food-Grade 304 Stainless Steel',
      'Insulation': 'TempShield double wall vacuum'
    },
    isFeatured: false,
    createdAt: new Date('2026-02-01T00:00:00Z').toISOString()
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'NM-98241',
    userId: 'usr-cust-1',
    customerName: 'Sarah Chen',
    customerEmail: 'sarah.customer@novamart.com',
    customerPhone: '+1 (555) 234-5678',
    shippingAddress: {
      fullName: 'Sarah Chen',
      email: 'sarah.customer@novamart.com',
      phone: '+1 (555) 234-5678',
      street: '742 Evergreen Terrace',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'United States'
    },
    items: [
      {
        productId: 'prod-1',
        name: 'AeroPulse Wireless ANC Headphones',
        price: 249.99,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        category: 'Electronics'
      },
      {
        productId: 'prod-10',
        name: 'Strata Minimalist RFID Bifold Wallet',
        price: 45.00,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
        category: 'Accessories'
      }
    ],
    subtotal: 294.99,
    discount: 29.50,
    discountCode: 'WELCOME10',
    shippingFee: 0.00,
    tax: 23.89,
    total: 289.38,
    status: 'out_for_delivery',
    paymentMethod: 'credit_card',
    paymentStatus: 'paid',
    trackingNumber: 'TRK-NV-88392019',
    carrier: 'FedEx Express Air',
    estimatedDelivery: 'Today by 6:00 PM',
    timeline: [
      {
        status: 'pending',
        title: 'Order Confirmed',
        description: 'Payment authorization verified and order registered into warehouse system.',
        timestamp: '2026-02-27T14:20:00Z',
        location: 'Seattle Fulfilment Center'
      },
      {
        status: 'processing',
        title: 'Packed & Barcode Scanned',
        description: 'Items securely packed with eco-protective foam and assigned to logistics sorting bin.',
        timestamp: '2026-02-28T09:15:00Z',
        location: 'Seattle Hub 4'
      },
      {
        status: 'shipped',
        title: 'In Transit with FedEx',
        description: 'Departed regional sorting facility. In transit to local carrier dispatch unit.',
        timestamp: '2026-02-28T18:40:00Z',
        location: 'Pacific NW Logistics Park'
      },
      {
        status: 'out_for_delivery',
        title: 'Out for Final Delivery',
        description: 'Package is aboard delivery van #42 and scheduled for delivery before 6:00 PM.',
        timestamp: '2026-03-01T08:30:00Z',
        location: 'Seattle Downtown Delivery Route'
      }
    ],
    notes: 'Customer requested signature release on front porch.',
    createdAt: '2026-02-27T14:20:00Z',
    updatedAt: '2026-03-01T08:30:00Z'
  },
  {
    id: 'ord-1002',
    orderNumber: 'NM-97430',
    userId: 'usr-cust-1',
    customerName: 'Sarah Chen',
    customerEmail: 'sarah.customer@novamart.com',
    customerPhone: '+1 (555) 234-5678',
    shippingAddress: {
      fullName: 'Sarah Chen',
      email: 'sarah.customer@novamart.com',
      phone: '+1 (555) 234-5678',
      street: '742 Evergreen Terrace',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'United States'
    },
    items: [
      {
        productId: 'prod-4',
        name: 'Nordic Ceramic Coffee Carafe & Dripper',
        price: 58.00,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
        category: 'Home & Office'
      }
    ],
    subtotal: 58.00,
    discount: 0.00,
    shippingFee: 5.99,
    tax: 4.80,
    total: 68.79,
    status: 'delivered',
    paymentMethod: 'credit_card',
    paymentStatus: 'paid',
    trackingNumber: 'TRK-NV-77192834',
    carrier: 'UPS Ground',
    estimatedDelivery: 'Delivered on Feb 20, 2026',
    timeline: [
      {
        status: 'pending',
        title: 'Order Confirmed',
        description: 'Payment authorized.',
        timestamp: '2026-02-18T11:00:00Z',
        location: 'Seattle Fulfilment Center'
      },
      {
        status: 'processing',
        title: 'Items Picked & Boxed',
        description: 'Package ready for carrier pickup.',
        timestamp: '2026-02-18T16:20:00Z',
        location: 'Seattle Hub 4'
      },
      {
        status: 'shipped',
        title: 'Dispatched with UPS',
        description: 'On transit vehicle.',
        timestamp: '2026-02-19T08:00:00Z',
        location: 'Seattle Distribution'
      },
      {
        status: 'delivered',
        title: 'Successfully Delivered',
        description: 'Delivered to front door recipient.',
        timestamp: '2026-02-20T13:45:00Z',
        location: 'Seattle, WA'
      }
    ],
    createdAt: '2026-02-18T11:00:00Z',
    updatedAt: '2026-02-20T13:45:00Z'
  },
  {
    id: 'ord-1003',
    orderNumber: 'NM-99120',
    userId: 'usr-cust-2',
    customerName: 'Marcus Vance',
    customerEmail: 'marcus.vance@techcorp.io',
    customerPhone: '+1 (555) 888-9911',
    shippingAddress: {
      fullName: 'Marcus Vance',
      email: 'marcus.vance@techcorp.io',
      phone: '+1 (555) 888-9911',
      street: '1200 Innovation Way, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      country: 'United States'
    },
    items: [
      {
        productId: 'prod-2',
        name: 'Chronos Horizon Smartwatch Series X',
        price: 389.00,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        category: 'Electronics'
      },
      {
        productId: 'prod-3',
        name: 'Minimalist Matte Mechanical Keyboard',
        price: 139.50,
        quantity: 2,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
        category: 'Home & Office'
      }
    ],
    subtotal: 668.00,
    discount: 50.00,
    discountCode: 'PRODEV',
    shippingFee: 0.00,
    tax: 55.62,
    total: 673.62,
    status: 'processing',
    paymentMethod: 'paypal',
    paymentStatus: 'paid',
    trackingNumber: 'TRK-NV-90118234',
    carrier: 'DHL Express',
    estimatedDelivery: 'March 3, 2026',
    timeline: [
      {
        status: 'pending',
        title: 'Order Confirmed',
        description: 'Payment authorized via PayPal.',
        timestamp: '2026-03-01T06:10:00Z',
        location: 'Bay Area Hub'
      },
      {
        status: 'processing',
        title: 'Processing in Clean Room',
        description: 'Quality audit and accessory packaging in progress.',
        timestamp: '2026-03-01T09:30:00Z',
        location: 'Bay Area Warehouse 2'
      }
    ],
    createdAt: '2026-03-01T06:10:00Z',
    updatedAt: '2026-03-01T09:30:00Z'
  }
];

class DatabaseService {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private ensureDir() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    this.ensureDir();
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.products && parsed.orders && parsed.users) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read existing db, initializing fresh seed data.', e);
    }

    const initialData: DatabaseSchema = {
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: INITIAL_ORDERS
    };
    this.saveData(initialData);
    return initialData;
  }

  private saveData(dataToSave?: DatabaseSchema) {
    this.ensureDir();
    const data = dataToSave || this.data;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write database file:', e);
    }
  }

  public resetDatabase(): DatabaseSchema {
    this.data = {
      users: JSON.parse(JSON.stringify(INITIAL_USERS)),
      products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
      categories: JSON.parse(JSON.stringify(INITIAL_CATEGORIES)),
      orders: JSON.parse(JSON.stringify(INITIAL_ORDERS))
    };
    this.saveData();
    return this.data;
  }

  // USERS
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.saveData();
    return newUser;
  }

  // PRODUCTS
  public getProducts(filters?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sortBy?: string;
  }): Product[] {
    let result = [...this.data.products];

    if (filters?.category && filters.category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filters?.minPrice !== undefined) {
      result = result.filter(p => p.price >= filters.minPrice!);
    }

    if (filters?.maxPrice !== undefined && filters.maxPrice > 0) {
      result = result.filter(p => p.price <= filters.maxPrice!);
    }

    if (filters?.inStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    if (filters?.sortBy) {
      switch (filters.sortBy) {
        case 'price-asc':
          result.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          result.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          result.sort((a, b) => b.rating - a.rating);
          break;
        case 'newest':
          result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case 'featured':
        default:
          result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
          break;
      }
    }

    return result;
  }

  public getProductById(id: string): Product | undefined {
    return this.data.products.find(p => p.id === id);
  }

  public createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'slug'>): Product {
    const slug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      slug,
      createdAt: new Date().toISOString()
    };
    this.data.products.unshift(newProduct);
    this.saveData();
    return newProduct;
  }

  public updateProduct(id: string, updates: Partial<Product>): Product | null {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;

    if (updates.name && !updates.slug) {
      updates.slug = updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    this.data.products[idx] = {
      ...this.data.products[idx],
      ...updates
    };
    this.saveData();
    return this.data.products[idx];
  }

  public deleteProduct(id: string): boolean {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.data.products.splice(idx, 1);
    this.saveData();
    return true;
  }

  public updateStock(productId: string, delta: number): Product | null {
    const product = this.data.products.find(p => p.id === productId);
    if (!product) return null;
    product.stock = Math.max(0, product.stock + delta);
    this.saveData();
    return product;
  }

  // CATEGORIES
  public getCategories(): Category[] {
    // dynamically recount items
    return this.data.categories.map(cat => ({
      ...cat,
      itemCount: this.data.products.filter(p => p.category.toLowerCase() === cat.name.toLowerCase()).length
    }));
  }

  // ORDERS
  public getOrders(userId?: string, role?: string): Order[] {
    if (role === 'admin' || !userId) {
      return [...this.data.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return this.data.orders
      .filter(o => o.userId === userId || o.customerEmail.toLowerCase() === userId.toLowerCase())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getOrderById(id: string): Order | undefined {
    return this.data.orders.find(o => o.id === id || o.orderNumber === id || o.trackingNumber === id);
  }

  public createOrder(orderInput: {
    userId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: any;
    items: { productId: string; quantity: number }[];
    paymentMethod: 'credit_card' | 'paypal' | 'cod' | 'apple_pay';
    discountCode?: string;
    shippingOption?: { name: string; price: number };
    notes?: string;
  }): { order: Order; success: boolean; error?: string } {
    // Validate stock
    const lineItems = [];
    let subtotal = 0;

    for (const item of orderInput.items) {
      const product = this.data.products.find(p => p.id === item.productId);
      if (!product) {
        return { order: null as any, success: false, error: `Product ID ${item.productId} not found.` };
      }
      if (product.stock < item.quantity) {
        return { order: null as any, success: false, error: `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${item.quantity}.` };
      }
      subtotal += product.price * item.quantity;
      lineItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
        category: product.category
      });
    }

    // Deduct stock
    for (const item of orderInput.items) {
      this.updateStock(item.productId, -item.quantity);
    }

    // Calculate discount
    let discount = 0;
    if (orderInput.discountCode?.toUpperCase() === 'SAVE20') {
      discount = subtotal * 0.20;
    } else if (orderInput.discountCode?.toUpperCase() === 'WELCOME10') {
      discount = subtotal * 0.10;
    } else if (orderInput.discountCode?.toUpperCase() === 'PRODEV') {
      discount = 50.00;
    }

    const shippingFee = orderInput.shippingOption ? orderInput.shippingOption.price : (subtotal > 100 ? 0 : 9.99);
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
    const total = Math.max(0, Math.round((subtotal - discount + shippingFee + tax) * 100) / 100);

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `NM-${randomDigits}`;
    const trackingNumber = `TRK-NV-${Math.floor(10000000 + Math.random() * 90000000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: orderInput.userId,
      customerName: orderInput.customerName,
      customerEmail: orderInput.customerEmail,
      customerPhone: orderInput.customerPhone,
      shippingAddress: orderInput.shippingAddress,
      items: lineItems,
      subtotal: Math.round(subtotal * 100) / 100,
      discount: Math.round(discount * 100) / 100,
      discountCode: orderInput.discountCode,
      shippingFee,
      tax,
      total,
      status: 'pending',
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: 'paid',
      trackingNumber,
      carrier: 'Nova Express Logistics',
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      timeline: [
        {
          status: 'pending',
          title: 'Order Confirmed & Payment Verified',
          description: `Order ${orderNumber} successfully placed via ${orderInput.paymentMethod.replace('_', ' ').toUpperCase()}.`,
          timestamp: new Date().toISOString(),
          location: 'Central Fulfilment Hub'
        }
      ],
      notes: orderInput.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.orders.unshift(newOrder);
    this.saveData();

    return { order: newOrder, success: true };
  }

  public updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    customNote?: string,
    location?: string
  ): Order | null {
    const order = this.data.orders.find(o => o.id === orderId || o.orderNumber === orderId);
    if (!order) return null;

    order.status = newStatus;
    order.updatedAt = new Date().toISOString();

    const statusTitles: Record<OrderStatus, string> = {
      pending: 'Order Placed & In Queue',
      processing: 'Order Packed & Ready for Carrier',
      shipped: 'Shipped & In Transit',
      out_for_delivery: 'Out for Local Delivery',
      delivered: 'Package Delivered Successfully',
      cancelled: 'Order Cancelled'
    };

    const statusDescriptions: Record<OrderStatus, string> = {
      pending: 'Order received and confirmed in warehouse queue.',
      processing: 'Item picked from inventory racks, passed quality audit, and boxed.',
      shipped: `Dispatched with carrier ${order.carrier}. Tracking #${order.trackingNumber}`,
      out_for_delivery: 'Package is on route with local courier driver.',
      delivered: 'Delivered directly to designated recipient delivery address.',
      cancelled: 'Order has been cancelled and refunded to payment method.'
    };

    order.timeline.push({
      status: newStatus,
      title: statusTitles[newStatus],
      description: customNote || statusDescriptions[newStatus],
      timestamp: new Date().toISOString(),
      location: location || 'Regional Logistics Hub'
    });

    this.saveData();
    return order;
  }

  public deleteOrder(orderId: string): boolean {
    const idx = this.data.orders.findIndex(o => o.id === orderId || o.orderNumber === orderId);
    if (idx === -1) return false;
    this.data.orders.splice(idx, 1);
    this.saveData();
    return true;
  }

  // STATS & ANALYTICS
  public getStats(): Stats {
    const orders = this.data.orders;
    const products = this.data.products;

    const totalRevenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((acc, curr) => acc + curr.total, 0);

    const totalOrders = orders.length;
    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.stock <= 5).length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const revByCatMap: Record<string, { revenue: number; count: number }> = {};
    for (const order of orders) {
      if (order.status === 'cancelled') continue;
      for (const item of order.items) {
        const cat = item.category || 'General';
        if (!revByCatMap[cat]) {
          revByCatMap[cat] = { revenue: 0, count: 0 };
        }
        revByCatMap[cat].revenue += item.price * item.quantity;
        revByCatMap[cat].count += item.quantity;
      }
    }

    const revenueByCategory = Object.entries(revByCatMap).map(([category, val]) => ({
      category,
      revenue: Math.round(val.revenue * 100) / 100,
      count: val.count
    }));

    const orderStatusCounts: Record<OrderStatus, number> = {
      pending: 0,
      processing: 0,
      shipped: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0
    };

    for (const order of orders) {
      if (orderStatusCounts[order.status] !== undefined) {
        orderStatusCounts[order.status]++;
      }
    }

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      totalProducts,
      lowStockCount,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      revenueByCategory,
      orderStatusCounts,
      recentOrders: orders.slice(0, 5)
    };
  }

  // SCHEMA & RAW DATA INTROSPECTION FOR STUDENTS / USERS
  public getSchemaInfo() {
    return {
      databaseEngine: 'Embedded Relational JSON / ACID File Store (Simulates PostgreSQL/MySQL relational schema)',
      tables: [
        {
          name: 'users',
          description: 'Store registered customer accounts and role-based permissions (admin/user)',
          rowCount: this.data.users.length,
          columns: [
            { name: 'id', type: 'VARCHAR(64) PRIMARY KEY', description: 'Unique user identifier' },
            { name: 'name', type: 'VARCHAR(255) NOT NULL', description: 'Full customer name' },
            { name: 'email', type: 'VARCHAR(255) UNIQUE NOT NULL', description: 'Email address (indexed)' },
            { name: 'role', type: "ENUM('admin', 'user')", description: 'Access tier and permissions' },
            { name: 'address', type: 'JSONB', description: 'Saved shipping address' },
            { name: 'created_at', type: 'TIMESTAMP DEFAULT NOW()', description: 'Registration timestamp' }
          ]
        },
        {
          name: 'products',
          description: 'Product catalog inventory, pricing, ratings, and specifications',
          rowCount: this.data.products.length,
          columns: [
            { name: 'id', type: 'VARCHAR(64) PRIMARY KEY', description: 'Unique SKU / product ID' },
            { name: 'name', type: 'VARCHAR(255) NOT NULL', description: 'Product title' },
            { name: 'slug', type: 'VARCHAR(255) UNIQUE', description: 'SEO URL slug' },
            { name: 'price', type: 'DECIMAL(10,2) NOT NULL', description: 'Retail sale price' },
            { name: 'original_price', type: 'DECIMAL(10,2)', description: 'MSRP before discount' },
            { name: 'category', type: 'VARCHAR(100) NOT NULL', description: 'Associated category' },
            { name: 'stock', type: 'INTEGER DEFAULT 0', description: 'Available warehouse units' },
            { name: 'rating', type: 'DECIMAL(2,1)', description: 'Average user star rating' },
            { name: 'specs', type: 'JSONB', description: 'Key technical attributes' },
            { name: 'is_featured', type: 'BOOLEAN DEFAULT FALSE', description: 'Homepage highlight flag' }
          ]
        },
        {
          name: 'orders',
          description: 'Placed customer orders, payment status, totals, and live shipment tracking',
          rowCount: this.data.orders.length,
          columns: [
            { name: 'id', type: 'VARCHAR(64) PRIMARY KEY', description: 'Internal order identifier' },
            { name: 'order_number', type: 'VARCHAR(32) UNIQUE', description: 'Human-readable order ID (e.g. NM-98241)' },
            { name: 'user_id', type: 'VARCHAR(64) REFERENCES users(id)', description: 'Customer ID' },
            { name: 'subtotal', type: 'DECIMAL(10,2)', description: 'Sum of items price' },
            { name: 'discount', type: 'DECIMAL(10,2)', description: 'Applied discount amount' },
            { name: 'tax', type: 'DECIMAL(10,2)', description: 'Calculated sales tax' },
            { name: 'shipping_fee', type: 'DECIMAL(10,2)', description: 'Delivery fee' },
            { name: 'total', type: 'DECIMAL(10,2) NOT NULL', description: 'Final order total' },
            { name: 'status', type: "ENUM('pending','processing','shipped','out_for_delivery','delivered','cancelled')", description: 'Current fulfilment status' },
            { name: 'tracking_number', type: 'VARCHAR(64) UNIQUE', description: 'Carrier shipment tracking code' },
            { name: 'timeline', type: 'JSONB', description: 'Array of timestamped status events' }
          ]
        },
        {
          name: 'categories',
          description: 'Product taxonomy and merchandising departments',
          rowCount: this.data.categories.length,
          columns: [
            { name: 'id', type: 'VARCHAR(64) PRIMARY KEY', description: 'Category identifier' },
            { name: 'name', type: 'VARCHAR(100) NOT NULL', description: 'Display name' },
            { name: 'slug', type: 'VARCHAR(100) UNIQUE', description: 'URL slug' },
            { name: 'description', type: 'TEXT', description: 'Department summary' }
          ]
        }
      ],
      rawData: {
        usersCount: this.data.users.length,
        productsCount: this.data.products.length,
        ordersCount: this.data.orders.length,
        categoriesCount: this.data.categories.length
      }
    };
  }

  public getRawData() {
    return this.data;
  }
}

export const db = new DatabaseService();
