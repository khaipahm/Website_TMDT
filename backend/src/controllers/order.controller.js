import asyncHandler from '../utils/asyncHandler.js';
import {
  createOrderService,
  getUserOrdersService,
  getOrderDetailService,
  getAllOrdersService,
  updateOrderStatusService,
  confirmPaymentService,
} from '../services/order.service.js';

// ── User ──────────────────────────────────────────────────
export const createOrder = asyncHandler(async (req, res) => {
  const order = await createOrderService(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công',
    data: { order },
  });
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const result = await getUserOrdersService(req.user.id, req.query);
  res.json({ success: true, data: result });
});

export const getOrderDetail = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'ADMIN';
  const order = await getOrderDetailService(req.params.id, req.user.id, isAdmin);
  res.json({ success: true, data: { order } });
});

// ── Admin ─────────────────────────────────────────────────
export const getAllOrders = asyncHandler(async (req, res) => {
  const result = await getAllOrdersService(req.query);
  res.json({ success: true, data: result });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusService(req.params.id, req.body.status);
  res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: { order } });
});

// ── Webhook (gọi từ cổng thanh toán) ─────────────────────
export const paymentWebhook = asyncHandler(async (req, res) => {
  // TODO: Thêm logic xác thực chữ ký (signature) từ VNPay/MoMo ở đây
  const { orderId, transactionId, gateway } = req.body;
  const result = await confirmPaymentService({ orderId, transactionId, gateway });
  res.json({ success: true, ...result });
});
