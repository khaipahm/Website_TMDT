import express from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderDetail,
  getAllOrders,
  updateOrderStatus,
  webhookVNPay,
  webhookMoMo,
  webhookSePay,
} from '../controllers/order.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize }    from '../middlewares/authorize.js';

const router = express.Router();

// ══════════════════════════════════════════════════════════════
//  WEBHOOK ENDPOINTS — Public (Cổng thanh toán gọi về)
//  ⚠️  Phải đặt TRƯỚC middleware authenticate
//  ⚠️  Khi deploy, thêm IP whitelist của VNPay/MoMo/SePay ở đây
// ══════════════════════════════════════════════════════════════
// 🔑 VNPay gửi kết quả qua GET query string (IPN dùng POST theo cấu hình)
router.post('/webhook/vnpay',  webhookVNPay);
router.get('/webhook/vnpay',   webhookVNPay);   // VNPay Return URL (khách quay lại)

// 🔑 MoMo IPN luôn dùng POST
router.post('/webhook/momo',   webhookMoMo);

// 🔑 SePay Webhook dùng POST với Bearer Token
router.post('/webhook/sepay',  webhookSePay);

// ══════════════════════════════════════════════════════════════
//  USER ROUTES — Yêu cầu đăng nhập
// ══════════════════════════════════════════════════════════════
router.post('/',    authenticate, createOrder);     // Tạo đơn hàng mới
router.get('/my',   authenticate, getUserOrders);   // Lịch sử đơn của tôi
router.get('/:id',  authenticate, getOrderDetail);  // Chi tiết 1 đơn (user hoặc admin)

// ══════════════════════════════════════════════════════════════
//  ADMIN ROUTES — Yêu cầu đăng nhập + role ADMIN
// ══════════════════════════════════════════════════════════════
router.get('/',              authenticate, authorize('ADMIN'), getAllOrders);
router.patch('/:id/status',  authenticate, authorize('ADMIN'), updateOrderStatus);

export default router;
