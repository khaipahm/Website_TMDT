/**
 * ════════════════════════════════════════════════════════════════
 *  MOMO SERVICE  —  Tích hợp cổng thanh toán MoMo
 *  Tài liệu gốc: https://developers.momo.vn/v3/docs/payment/api/wallet
 *  Môi trường test: https://test-payment.momo.vn
 * ════════════════════════════════════════════════════════════════
 *
 *  🔑 ĐIỀN VÀO FILE .env CÁC GIÁ TRỊ SAU (lấy từ tài khoản MoMo Business Sandbox):
 *
 *    MOMO_PARTNER_CODE=MOMO          ← Mã đối tác (lấy từ dashboard MoMo)
 *    MOMO_ACCESS_KEY=xxxxxxxxxxxxxxx ← Access Key
 *    MOMO_SECRET_KEY=xxxxxxxxxxxxxxx ← Secret Key (để tạo chữ ký HMAC SHA256)
 *    MOMO_ENDPOINT=https://test-payment.momo.vn/v2/gateway/api/create
 *    MOMO_RETURN_URL=http://localhost:5173/payment-result
 *    MOMO_NOTIFY_URL=https://yourdomain.com/api/orders/webhook/momo
 *
 *  📌 Lưu ý: MOMO_NOTIFY_URL phải là URL PUBLIC mà server MoMo có thể gọi vào.
 *     Khi dev local, dùng ngrok để expose: ngrok http 3000
 *     Sau đó set MOMO_NOTIFY_URL=https://xxxx.ngrok.io/api/orders/webhook/momo
 */

import crypto from 'crypto';
import AppError from '../utils/AppError.js';

// ═══════════════════════════════════════════════════════════════
//  TẠO REQUEST BODY GỬI LÊN MOMO (Phương thức captureWallet)
// ═══════════════════════════════════════════════════════════════
export const createMoMoPayment = async ({ orderId, amount, orderInfo }) => {
  // 🔑 ĐIỀN VÀO ĐÂY — Lấy từ .env sau khi đăng ký MoMo Business
  const partnerCode = process.env.MOMO_PARTNER_CODE;
  const accessKey   = process.env.MOMO_ACCESS_KEY;
  const secretKey   = process.env.MOMO_SECRET_KEY;
  const endpoint    = process.env.MOMO_ENDPOINT;
  const returnUrl   = process.env.MOMO_RETURN_URL;
  const notifyUrl   = process.env.MOMO_NOTIFY_URL;

  if (!partnerCode || !accessKey || !secretKey) {
    throw new AppError('MoMo chưa được cấu hình. Kiểm tra biến môi trường MOMO_*', 500);
  }

  const requestId   = `${partnerCode}${Date.now()}`;
  const requestType = 'captureWallet';
  const extraData   = '';  // Có thể mã hóa Base64 thêm thông tin đơn hàng

  // ── Chuỗi ký theo đúng chuẩn MoMo (Thứ tự KHÔNG được thay đổi) ──
  const rawSignature =
    `accessKey=${accessKey}` +
    `&amount=${amount}` +
    `&extraData=${extraData}` +
    `&ipnUrl=${notifyUrl}` +
    `&orderId=${String(orderId)}` +
    `&orderInfo=${orderInfo || `Thanh toan don hang #${orderId} MobileStore`}` +
    `&partnerCode=${partnerCode}` +
    `&redirectUrl=${returnUrl}` +
    `&requestId=${requestId}` +
    `&requestType=${requestType}`;

  // 🔑 ĐIỀN VÀO ĐÂY — secretKey lấy từ MoMo Dashboard
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(rawSignature)
    .digest('hex');

  const body = {
    partnerCode,
    accessKey,
    requestId,
    amount:      String(amount),
    orderId:     String(orderId),
    orderInfo:   orderInfo || `Thanh toan don hang #${orderId} MobileStore`,
    redirectUrl: returnUrl,
    ipnUrl:      notifyUrl,
    extraData,
    requestType,
    signature,
    lang: 'vi',
  };

  // Gọi API MoMo
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (data.resultCode !== 0) {
    throw new AppError(`MoMo lỗi: ${data.message} (code: ${data.resultCode})`, 400);
  }

  // MoMo trả về payUrl — chuyển hướng khách tới đây để quét mã
  return {
    payUrl:    data.payUrl,
    deeplink:  data.deeplink,    // App MoMo mở trực tiếp trên điện thoại
    qrCodeUrl: data.qrCodeUrl,   // Link ảnh QR Code
    requestId: data.requestId,
  };
};

// ═══════════════════════════════════════════════════════════════
//  XÁC THỰC CHỮ KÝ TỪ MOMO WEBHOOK (IPN)
// ═══════════════════════════════════════════════════════════════
export const verifyMoMoSignature = (body) => {
  const {
    accessKey, amount, extraData, message, orderId,
    orderInfo, orderType, partnerCode, payType,
    requestId, responseTime, resultCode, transId,
    signature: receivedSignature,
  } = body;

  // 🔑 ĐIỀN VÀO ĐÂY
  const secretKey = process.env.MOMO_SECRET_KEY;

  const rawSignature =
    `accessKey=${accessKey}` +
    `&amount=${amount}` +
    `&extraData=${extraData}` +
    `&message=${message}` +
    `&orderId=${orderId}` +
    `&orderInfo=${orderInfo}` +
    `&orderType=${orderType}` +
    `&partnerCode=${partnerCode}` +
    `&payType=${payType}` +
    `&requestId=${requestId}` +
    `&responseTime=${responseTime}` +
    `&resultCode=${resultCode}` +
    `&transId=${transId}`;

  const checkSignature = crypto
    .createHmac('sha256', secretKey)
    .update(rawSignature)
    .digest('hex');

  return checkSignature === receivedSignature;
};

// ═══════════════════════════════════════════════════════════════
//  PARSE KẾT QUẢ TỪ MOMO WEBHOOK / REDIRECT
// ═══════════════════════════════════════════════════════════════
export const parseMoMoResult = (body) => ({
  isSuccess:     body.resultCode === 0 || body.resultCode === '0',
  orderId:       body.orderId,
  transactionId: String(body.transId),
  amount:        Number(body.amount),
  message:       body.message,
  resultCode:    body.resultCode,
});
