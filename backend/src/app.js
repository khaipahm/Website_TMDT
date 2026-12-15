import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import 'dotenv/config';

import authRoutes    from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import cartRoutes    from './routes/cart.routes.js';
import orderRoutes   from './routes/order.routes.js';
import reviewRoutes   from './routes/review.routes.js';
import adminRoutes    from './routes/admin.routes.js';
import locationRoutes from './routes/location.routes.js';

const app = express();

// ── Security Middlewares ───────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Request Parsing & Cookies ─────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Logging (chỉ dùng ở development) ──────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// ── Health Check Route ─────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 MobileStore API is running!',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth:       '/api/auth',
      products:   '/api/products',
      brands:     '/api/catalog/brands',
      categories: '/api/catalog/categories',
      cart:       '/api/cart',
      orders:     '/api/orders',
      reviews:    '/api/products/:id/reviews',
      admin:      '/api/admin',
    },
  });
});

// ── API Routes ─────────────────────────────────────────────
app.use('/api/auth',                        authRoutes);
app.use('/api/products',                    productRoutes);
app.use('/api/catalog',                     catalogRoutes);
app.use('/api/cart',                        cartRoutes);
app.use('/api/orders',                      orderRoutes);
app.use('/api/products/:productId/reviews', reviewRoutes);   // nested route
app.use('/api/reviews',                     reviewRoutes);   // cho PATCH visibility
app.use('/api/admin',                       adminRoutes);
app.use('/api/locations',                   locationRoutes);

// ── 404 Handler ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} không tồn tại.`,
  });
});

// ── Centralized Error Handler ──────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Lỗi máy chủ nội bộ.',
    errors: err.errors || [],
  });
});

export default app;
