import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Helper middleware for logging API requests
  app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.url}`);
    }
    next();
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'NovaMart E-Commerce API' });
  });

  // AUTH ROUTES
  app.get('/api/auth/demo-users', (req: Request, res: Response) => {
    const users = db.getUsers().map(({ id, name, email, role, avatar }) => ({
      id, name, email, role, avatar
    }));
    res.json({ users });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    let user = db.getUserByEmail(email);

    if (!user) {
      // Auto-create demo user if not found or registered
      const isDemoAdmin = email.includes('admin');
      user = db.createUser({
        name: isDemoAdmin ? 'Demo Admin' : email.split('@')[0].replace('.', ' '),
        email,
        role: role || (isDemoAdmin ? 'admin' : 'user'),
        avatar: isDemoAdmin
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
      });
    }

    res.json({
      success: true,
      user,
      token: `demo-token-${user.id}-${Date.now()}`
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, role, address, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const newUser = db.createUser({
      name,
      email,
      role: role === 'admin' ? 'admin' : 'user',
      address,
      phone,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
    });

    res.status(201).json({
      success: true,
      user: newUser,
      token: `demo-token-${newUser.id}-${Date.now()}`
    });
  });

  // PRODUCTS ROUTES
  app.get('/api/products', (req: Request, res: Response) => {
    const { category, search, minPrice, maxPrice, inStock, sort } = req.query;

    const products = db.getProducts({
      category: category as string,
      search: search as string,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      inStockOnly: inStock === 'true',
      sortBy: sort as string
    });

    res.json({
      success: true,
      count: products.length,
      products
    });
  });

  app.get('/api/products/:id', (req: Request, res: Response) => {
    const product = db.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, product });
  });

  app.post('/api/products', (req: Request, res: Response) => {
    const { name, description, price, originalPrice, category, stock, image, additionalImages, tags, specs, isFeatured } = req.body;
    
    if (!name || !price || !category) {
      return res.status(400).json({ error: 'Name, price, and category are required' });
    }

    const newProduct = db.createProduct({
      name,
      description: description || '',
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
      category,
      stock: stock !== undefined ? parseInt(stock, 10) : 10,
      rating: 5.0,
      reviewsCount: 1,
      image: image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      additionalImages: additionalImages || [],
      tags: tags || ['New Arrival'],
      specs: specs || {},
      isFeatured: !!isFeatured
    });

    res.status(201).json({ success: true, product: newProduct });
  });

  app.put('/api/products/:id', (req: Request, res: Response) => {
    const updated = db.updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, product: updated });
  });

  app.patch('/api/products/:id/stock', (req: Request, res: Response) => {
    const { delta } = req.body;
    if (delta === undefined) {
      return res.status(400).json({ error: 'Delta value required' });
    }
    const updated = db.updateStock(req.params.id, parseInt(delta, 10));
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, product: updated });
  });

  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const deleted = db.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  });

  // CATEGORIES ROUTES
  app.get('/api/categories', (req: Request, res: Response) => {
    const categories = db.getCategories();
    res.json({ success: true, categories });
  });

  // ORDERS ROUTES
  app.get('/api/orders', (req: Request, res: Response) => {
    const { userId, role } = req.query;
    const orders = db.getOrders(userId as string, role as string);
    res.json({ success: true, count: orders.length, orders });
  });

  app.get('/api/orders/:id', (req: Request, res: Response) => {
    const order = db.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found with provided ID or tracking number' });
    }
    res.json({ success: true, order });
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    const {
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      paymentMethod,
      discountCode,
      shippingOption,
      notes
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Cart items cannot be empty' });
    }
    if (!customerEmail || !customerName) {
      return res.status(400).json({ error: 'Customer contact details are required' });
    }

    const result = db.createOrder({
      userId: userId || `guest-${Date.now()}`,
      customerName,
      customerEmail,
      customerPhone: customerPhone || '+1 (555) 000-0000',
      shippingAddress: shippingAddress || {
        fullName: customerName,
        email: customerEmail,
        phone: customerPhone,
        street: '123 Main St',
        city: 'Metropolis',
        state: 'NY',
        zipCode: '10001',
        country: 'United States'
      },
      items,
      paymentMethod: paymentMethod || 'credit_card',
      discountCode,
      shippingOption,
      notes
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json({ success: true, order: result.order });
  });

  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const { status, note, location } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updated = db.updateOrderStatus(req.params.id, status, note, location);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ success: true, order: updated });
  });

  app.delete('/api/orders/:id', (req: Request, res: Response) => {
    const deleted = db.deleteOrder(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ success: true, message: 'Order deleted successfully' });
  });

  // STATS & ANALYTICS
  app.get('/api/stats', (req: Request, res: Response) => {
    const stats = db.getStats();
    res.json({ success: true, stats });
  });

  // DATABASE SCHEMA & RELATIONAL INTROSPECTION (Learning & Transparency)
  app.get('/api/db/schema', (req: Request, res: Response) => {
    const schema = db.getSchemaInfo();
    res.json({ success: true, schema });
  });

  app.get('/api/db/raw', (req: Request, res: Response) => {
    const raw = db.getRawData();
    res.json({ success: true, data: raw });
  });

  app.post('/api/db/reset', (req: Request, res: Response) => {
    const resetData = db.resetDatabase();
    res.json({
      success: true,
      message: 'Database reset to initial sample inventory and orders successfully.',
      data: {
        productsCount: resetData.products.length,
        ordersCount: resetData.orders.length,
        usersCount: resetData.users.length
      }
    });
  });

  // --- VITE MIDDLEWARE & STATIC ASSETS ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NovaMart server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to boot server:', err);
});
