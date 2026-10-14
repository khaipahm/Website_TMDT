/**
 * ════════════════════════════════════════════════════════════════
 *  VNPAY SERVICE  —  Tích hợp cổng thanh toán VNPay
 *  Tài liệu gốc: https://sandbox.vnpayment.vn/apis/docs/huong-dan-tich-hop/
 *  Môi trường test: https://sandbox.vnpayment.vn/devreg/
 * ════════════════════════════════════════════════════════════════
 *
 *  🔑 ĐIỀN VÀO FILE .env CÁC GIÁ TRỊ SAU (lấy từ tài khoản VNPay Sandbox):
 *
 *    VNP_TMN_CODE=xxxxxxxx          ← Mã website (TMN Code)
 *    VNP_HASH_SECRET=xxxxxxxxxxxxxx ← Khóa bí mật tạo chữ ký (Hash Secret)
 *    VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
 *    VNP_RETURN_URL=http://localhost:5173/payment-result
 *
 *  📌 Khi deploy Production, đổi VNP_URL sang URL VNPay Live và cập nhật
 *     VNP_RETURN_URL thành domain thật của bạn (vd: https://mobilestore.vn/payment-result)
 */

import crypto from 'crypto';
import dayjs from 'dayjs';
import AppError from '../utils/AppError.js';

// ── Tiện ích: Sắp xếp object theo alphabet (Bắt buộc theo chuẩn VNPay) ──
function sortObject(obj) {
  return Object.fromEntries(
    Object.entries(obj)
      .sort(([a], [b]) => a.localeCompare(b))
  );
}

// ── Tiện ích: Build query string đúng kiểu VNPay (không encode lại ký tự đặc biệt) ──
function buildQuery(params) {
  return Object.entries(params)
    .map(([k, v]) => `${k}=${v}`)
    .join('&');
}

// ═══════════════════════════════════════════════════════════════
//  TẠO URL THANH TOÁN VNPAY (Khách sẽ được chuyển hướng tới đây)
// ═══════════════════════════════════════════════════════════════
export const createVNPayUrl = ({ req, orderId, amount, orderInfo }) => {
  // 🔑 ĐIỀN VÀO ĐÂY — Lấy từ biến môi trường .env sau khi đăng ký VNPay
  const tmnCode   = process.env.VNP_TMN_CODE;
  const secretKey = process.env.VNP_HASH_SECRET;
  const vnpUrl    = process.env.VNP_URL;
  const returnUrl = process.env.VNP_RETURN_URL;

  if (!tmnCode || !secretKey || !vnpUrl) {
    throw new AppError('VNPay chưa được cấu hình. Kiểm tra biến môi trường VNP_*', 500);
  }

  const createDate = dayjs().format('YYYYMMDDHHmmss');
  const ipAddr = req.headers['x-forwarded-for'] ||
                 req.socket?.remoteAddress ||
                 '127.0.0.1';

  const params = sortObject({
    vnp_Version:   '2.1.0',
    vnp_Command:   'pay',
    vnp_TmnCode:   tmnCode,
    vnp_Locale:    'vn',
    vnp_CurrCode:  'VND',
    vnp_TxnRef:    String(orderId),
    vnp_OrderInfo: encodeURIComponent(orderInfo || `Thanh toan don hang #${orderId} MobileStore`),
    vnp_OrderType: 'other',
    vnp_Amount:    Number(amount) * 100,   // VNPay tính theo đơn vị xu (× 100)
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr:    ipAddr,
    vnp_CreateDate: createDate,
  });

  // Tạo chữ ký HMAC SHA512
  const signData = buildQuery(params);
  const signed   = crypto
    .createHmac('sha512', secretKey)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  return `${vnpUrl}?${signData}&vnp_SecureHash=${signed}`;
};

// ═══════════════════════════════════════════════════════════════
//  XÁC THỰC CHỮ KÝ TỪ VNPAY (Dùng cho IPN Webhook & Return URL)
// ═══════════════════════════════════════════════════════════════
export const verifyVNPaySignature = (rawParams) => {
  const params     = { ...rawParams };
  const secureHash = params['vnp_SecureHash'];

  // Loại bỏ các trường hash trước khi kiểm tra
  delete params['vnp_SecureHash'];
  delete params['vnp_SecureHashType'];

  const sortedParams = sortObject(params);
  const signData     = buildQuery(sortedParams);

  // 🔑 ĐIỀN VÀO ĐÂY — Lấy từ biến môi trường
  const secretKey = process.env.VNP_HASH_SECRET;

  const checkHash = crypto
    .createHmac('sha512', secretKey)
    .update(Buffer.from(signData, 'utf-8'))
    .digest('hex');

  return checkHash === secureHash;
};

// ═══════════════════════════════════════════════════════════════
//  PARSE KẾT QUẢ TỪ VNPAY WEBHOOK / RETURN URL
// ═══════════════════════════════════════════════════════════════
export const parseVNPayResult = (params) => ({
  isSuccess:     params['vnp_ResponseCode'] === '00',
  orderId:       params['vnp_TxnRef'],
  transactionId: params['vnp_TransactionNo'],
  amount:        Number(params['vnp_Amount']) / 100,  // Chia lại 100 để ra VND
  bankCode:      params['vnp_BankCode'],
  payDate:       params['vnp_PayDate'],
  responseCode:  params['vnp_ResponseCode'],
  message:       params['vnp_OrderInfo'],
});
