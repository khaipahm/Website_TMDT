import asyncHandler from '../utils/asyncHandler.js';
import { createOrderService, getUserOrdersService, getOrderDetailService, getAllOrdersService, updateOrderStatusService } from '../services/order.service.js';
import { initiatePayment, handlePaymentWebhook } from '../services/payment.gateway.js';

// ══════════════════════════════════════════════════════════════
//  USER — Tạo đơn hàng mới + Khởi tạo cổng thanh toán
// ══════════════════════════════════════════════════════════════
export const createOrder = asyncHandler(async (req, res) => {
  const { paymentMethod = 'cod', ...rest } = req.body;

  // 1. Tạo đơn hàng (trừ kho atomic)
  const order = await createOrderService(req.user.id, { ...rest, paymentMethod });

  // 2. Khởi tạo phiên thanh toán tương ứng với phương thức đã chọn
  const paymentInfo = await initiatePayment({ req, order, paymentMethod });

  /*
   * paymentInfo sẽ có dạng:
   *
   *  COD:    { type: 'cod' }
   *  VNPay:  { type: 'redirect', paymentUrl: 'https://sandbox.vnpayment.vn/...' }
   *  MoMo:   { type: 'redirect', paymentUrl, qrCodeUrl, deeplink }
   *  SePay:  { type: 'qr', bankAccount, bankName, accountName,
   *                         amount, transferContent, qrImageUrl, expiresInMinutes }
   *
   *  Frontend nhận xong:
   *   - type='redirect' → window.location.href = paymentUrl
   *   - type='qr'       → Hiển thị ảnh QR + thông tin tài khoản
   *   - type='cod'      → Chuyển sang trang xác nhận đơn hàng thành công
   */

  res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công',
    data: {
      order: {
        id:          order.id,
        status:      order.status,
        totalAmount: order.totalAmount,
        items:       order.items,
      },
      payment: paymentInfo,   // Frontend dùng object này để điều hướng hoặc hiển thị QR
    },
  });
});

// ══════════════════════════════════════════════════════════════
//  WEBHOOK — VNPay IPN (Callback server-to-server)
//  Endpoint: POST /api/orders/webhook/vnpay
// ══════════════════════════════════════════════════════════════
export const webhookVNPay = asyncHandler(async (req, res) => {
  // 🔑 VNPay gửi kết quả qua query string (req.query), không phải req.body
  const result = await handlePaymentWebhook({ gateway: 'vnpay', req });

  // VNPay yêu cầu phải phản hồi đúng định dạng này
  if (result.isSuccess) {
    return res.json({ RspCode: '00', Message: 'Confirm Success' });
  }
  return res.json({ RspCode: '01', Message: 'Payment Failed' });
});

// ══════════════════════════════════════════════════════════════
//  WEBHOOK — MoMo IPN
//  Endpoint: POST /api/orders/webhook/momo
// ══════════════════════════════════════════════════════════════
export const webhookMoMo = asyncHandler(async (req, res) => {
  await handlePaymentWebhook({ gateway: 'momo', req });
  // MoMo không yêu cầu phản hồi định dạng đặc biệt
  res.json({ success: true });
});

// ══════════════════════════════════════════════════════════════
//  WEBHOOK — SePay (VietQR Chuyển khoản)
//  Endpoint: POST /api/orders/webhook/sepay
// ══════════════════════════════════════════════════════════════
export const webhookSePay = asyncHandler(async (req, res) => {
  await handlePaymentWebhook({ gateway: 'sepay', req });
  // SePay yêu cầu phản hồi { success: true }
  res.json({ success: true });
});

// ══════════════════════════════════════════════════════════════
//  USER — Xem lịch sử đơn hàng
// ══════════════════════════════════════════════════════════════
export const getUserOrders = asyncHandler(async (req, res) => {
  const result = await getUserOrdersService(req.user.id, req.query);
  res.json({ success: true, data: result });
});

// ══════════════════════════════════════════════════════════════
//  USER & ADMIN — Xem chi tiết 1 đơn hàng
// ══════════════════════════════════════════════════════════════
export const getOrderDetail = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'ADMIN';
  const order = await getOrderDetailService(req.params.id, req.user.id, isAdmin);
  res.json({ success: true, data: { order } });
});

// ══════════════════════════════════════════════════════════════
//  ADMIN — Xem toàn bộ đơn hàng
// ══════════════════════════════════════════════════════════════
export const getAllOrders = asyncHandler(async (req, res) => {
  const result = await getAllOrdersService(req.query);
  res.json({ success: true, data: result });
});

// ══════════════════════════════════════════════════════════════
//  ADMIN — Cập nhật trạng thái đơn hàng (tự động hoàn kho nếu CANCEL)
// ══════════════════════════════════════════════════════════════
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusService(req.params.id, req.body.status);
  res.json({ success: true, message: 'Cập nhật trạng thái thành công', data: { order } });
});
