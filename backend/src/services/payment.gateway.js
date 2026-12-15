/**
 * ════════════════════════════════════════════════════════════════
 *  PAYMENT GATEWAY  —  Bộ điều phối cổng thanh toán (Strategy Pattern)
 *
 *  Mỗi phương thức thanh toán là 1 module độc lập (vnpay/momo/sepay).
 *  File này đóng vai trò "Router" — nhận vào `paymentMethod` và
 *  gọi đúng service tương ứng, trả về cùng 1 cấu trúc kết quả chuẩn.
 *
 *  Để thêm cổng mới: chỉ cần viết thêm 1 case trong switch bên dưới.
 * ════════════════════════════════════════════════════════════════
 */

import { createVNPayUrl, verifyVNPaySignature, parseVNPayResult }     from './vnpay.service.js';
import { createMoMoPayment, verifyMoMoSignature, parseMoMoResult }    from './momo.service.js';
import { createSepayQRInfo, verifySepayWebhook, parseSepayWebhook }   from './sepay.service.js';
import prisma    from '../config/db.js';
import AppError  from '../utils/AppError.js';

// ══════════════════════════════════════════════════════════════
//  KHỞI TẠO PHIÊN THANH TOÁN  (Gọi ngay sau khi tạo Order)
// ══════════════════════════════════════════════════════════════
/**
 * @returns {Object}
 *   - COD:    { type: 'cod' }
 *   - VNPay:  { type: 'redirect', paymentUrl }
 *   - MoMo:   { type: 'redirect', paymentUrl, qrCodeUrl, deeplink }
 *   - SePay:  { type: 'qr', bankAccount, bankName, accountName,
 *                            amount, transferContent, qrImageUrl, expiresInMinutes }
 */
export const initiatePayment = async ({ req, order, paymentMethod }) => {
  const { id: orderId, totalAmount } = order;

  switch (paymentMethod) {

    // ── COD: Thanh toán khi nhận hàng ────────────────────────
    case 'cod': {
      // Không cần làm gì thêm — Đơn ở trạng thái PENDING, Admin xác nhận thủ công
      return { type: 'cod' };
    }

    // ── VNPAY ─────────────────────────────────────────────────
    case 'vnpay': {
      // 🔑 ĐIỀN VÀO ĐÂY (trong .env):
      //    VNP_TMN_CODE, VNP_HASH_SECRET, VNP_URL, VNP_RETURN_URL
      const paymentUrl = createVNPayUrl({
        req,
        orderId,
        amount:    totalAmount,
        orderInfo: `Thanh toan don hang #${orderId} MobileStore`,
      });
      return { type: 'redirect', paymentUrl };
    }

    // ── MOMO ──────────────────────────────────────────────────
    case 'momo': {
      // Nếu đã cấu hình MoMo Business API -> dùng cổng redirect tự động
      if (
        process.env.MOMO_PARTNER_CODE &&
        process.env.MOMO_ACCESS_KEY &&
        process.env.MOMO_SECRET_KEY
      ) {
        const result = await createMoMoPayment({
          orderId,
          amount:    totalAmount,
          orderInfo: `Thanh toan don hang #${orderId} MobileStore`,
        });
        return {
          type:       'redirect',
          paymentUrl: result.payUrl,
          qrCodeUrl:  result.qrCodeUrl,
          deeplink:   result.deeplink,
        };
      }

      // Chế độ QR MoMo cá nhân (hiển thị ảnh QR MoMo của shop)
      return {
        type:             'qr',
        gateway:          'momo',
        bankName:         'Ví điện tử MoMo',
        bankBranch:       'Quét mã QR MoMo / VietQR Napas 247',
        bankAccount:      process.env.MOMO_PHONE || '*******507',
        accountName:      process.env.MOMO_ACCOUNT_NAME || 'PHAM VAN KHAI',
        amount:           totalAmount,
        transferContent:  `MOBILESTORE${orderId}`,
        staticQrImageUrl: '/images/momo-qr.jpg',
        expiresInMinutes: 15,
      };
    }

    // ── SEPAY / VIETQR (Chuyển khoản ngân hàng) ───────────────
    case 'sepay': {
      // 🔑 ĐIỀN VÀO ĐÂY (trong .env):
      //    SEPAY_BANK_ACCOUNT, SEPAY_BANK_NAME, SEPAY_ACCOUNT_NAME,
      //    SEPAY_WEBHOOK_TOKEN, SEPAY_TEMPLATE_CODE
      const qrInfo = createSepayQRInfo({ orderId, amount: totalAmount });
      return { type: 'qr', gateway: 'sepay', ...qrInfo };
    }

    default:
      throw new AppError(`Phương thức thanh toán "${paymentMethod}" không được hỗ trợ`, 400);
  }
};

// ══════════════════════════════════════════════════════════════
//  XỬ LÝ WEBHOOK — Nhận callback từ cổng thanh toán
// ══════════════════════════════════════════════════════════════
/**
 * Hàm duy nhất xử lý webhook từ tất cả cổng.
 * Controller sẽ gọi hàm này, truyền vào `gateway` để phân loại.
 *
 * @param {string} gateway   - 'vnpay' | 'momo' | 'sepay'
 * @param {Object} req       - Express Request object
 * @returns {{ isSuccess, orderId, transactionId, amount }}
 */
export const handlePaymentWebhook = async ({ gateway, req }) => {
  let parsed;

  switch (gateway) {

    // ── VNPay IPN ────────────────────────────────────────────
    case 'vnpay': {
      const params = req.query; // VNPay gửi qua query string

      // 🔑 ĐIỀN VÀO ĐÂY — VNP_HASH_SECRET trong .env
      const isValid = verifyVNPaySignature({ ...params });
      if (!isValid) throw new AppError('Chữ ký VNPay không hợp lệ', 400);

      parsed = parseVNPayResult(params);
      break;
    }

    // ── MoMo IPN ─────────────────────────────────────────────
    case 'momo': {
      const body = req.body;

      // 🔑 ĐIỀN VÀO ĐÂY — MOMO_SECRET_KEY trong .env
      const isValid = verifyMoMoSignature(body);
      if (!isValid) throw new AppError('Chữ ký MoMo không hợp lệ', 400);

      parsed = parseMoMoResult(body);
      break;
    }

    // ── SePay IPN ────────────────────────────────────────────
    case 'sepay': {
      // 🔑 ĐIỀN VÀO ĐÂY — SEPAY_WEBHOOK_TOKEN trong .env
      const isValidToken = verifySepayWebhook(req);
      if (!isValidToken) throw new AppError('Token SePay không hợp lệ', 401);

      parsed = parseSepayWebhook(req.body);
      if (!parsed.isValid) throw new AppError('Nội dung chuyển khoản không khớp', 400);
      parsed.isSuccess = true;
      break;
    }

    default:
      throw new AppError(`Gateway webhook "${gateway}" không nhận dạng được`, 400);
  }

  // ── Cập nhật Database nếu thanh toán thành công ──────────
  if (parsed.isSuccess) {
    const payment = await prisma.payment.findFirst({
      where: { orderId: Number(parsed.orderId) },
    });

    if (!payment) throw new AppError(`Không tìm thấy Payment cho đơn #${parsed.orderId}`, 404);

    // Kiểm tra chưa xử lý (tránh trường hợp webhook bắn 2 lần)
    if (payment.status !== 'SUCCESS') {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status:        'SUCCESS',
            transactionId: parsed.transactionId,
          },
        }),
        prisma.order.update({
          where: { id: Number(parsed.orderId) },
          data:  { status: 'PAID' },
        }),
        prisma.notification.create({
          data: {
            userId:  (await prisma.order.findUnique({ where: { id: Number(parsed.orderId) }, select: { userId: true } })).userId,
            message: `Đơn hàng #${parsed.orderId} đã được thanh toán thành công qua ${gateway.toUpperCase()}. Cảm ơn bạn!`,
            type:    'payment_success',
          },
        }),
      ]);
    }
  }

  return parsed;
};
