import express from 'express';
import {
  getDashboardSummary,
  getRevenueStats,
  getTopProducts,
  getOrderStatusStats,
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router();

// Tất cả admin routes yêu cầu đăng nhập + role ADMIN
router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard',    getDashboardSummary);   // Thống kê tổng quan
router.get('/revenue',      getRevenueStats);        // Doanh thu theo tháng (?year=2026)
router.get('/top-products', getTopProducts);          // Top sản phẩm bán chạy (?limit=10)
router.get('/order-stats',  getOrderStatusStats);    // Đơn hàng theo trạng thái

// ── Quản trị tài khoản ─────────────────────────────────────
router.get('/users',        getAdminUsers);
router.post('/users',       createAdminUser);
router.patch('/users/:id',  updateAdminUser);
router.delete('/users/:id', deleteAdminUser);

export default router;
