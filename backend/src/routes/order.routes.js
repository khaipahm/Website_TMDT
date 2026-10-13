import express from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderDetail,
  getAllOrders,
  updateOrderStatus,
  paymentWebhook,
} from '../controllers/order.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router();

// ── Webhook (public — gọi từ cổng thanh toán bên ngoài) ───
router.post('/webhook', paymentWebhook);

// ── User routes (yêu cầu đăng nhập) ──────────────────────
router.post('/', authenticate, createOrder);
router.get('/my', authenticate, getUserOrders);
router.get('/:id', authenticate, getOrderDetail);

// ── Admin routes ──────────────────────────────────────────
router.get('/', authenticate, authorize('ADMIN'), getAllOrders);
router.patch('/:id/status', authenticate, authorize('ADMIN'), updateOrderStatus);

export default router;
