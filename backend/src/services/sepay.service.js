/**
 * ════════════════════════════════════════════════════════════════
 *  SEPAY SERVICE  —  Tích hợp thanh toán VietQR qua SePay
 *  Tài liệu gốc: https://docs.sepay.vn/
 *  Dashboard:    https://app.sepay.vn/
 * ════════════════════════════════════════════════════════════════
 *
 *  📌 SePay là lớp trung gian: Bạn không cần tài khoản ngân hàng doanh nghiệp.
 *     Chỉ cần 1 tài khoản ngân hàng cá nhân (VCB, Techcombank, MB...) rồi kết
 *     nối SePay để nhận Webhook tự động khi có tiền về.
 *
 *  📌 Đây là cách đơn giản nhất để nhận thanh toán chuyển khoản QR tại VN.
 *
 *  🔑 ĐIỀN VÀO FILE .env CÁC GIÁ TRỊ SAU (lấy từ SePay Dashboard):
 *
 *    SEPAY_WEBHOOK_TOKEN=xxxxxxxxxxxxxxxxxxxxxx ← Token để xác thực webhook
 *    SEPAY_BANK_ACCOUNT=1234567890             ← Số tài khoản ngân hàng của bạn
 *    SEPAY_BANK_NAME=Vietcombank               ← Tên ngân hàng
 *    SEPAY_ACCOUNT_NAME=NGUYEN VAN A           ← Tên chủ tài khoản (ALLCAPS)
 *    SEPAY_TEMPLATE_CODE=compact2              ← Template mã QR (compact/compact2/qr_only)
 *
 *  📌 Cách hoạt động của SePay:
 *     1. Khách hàng chuyển khoản với nội dung = `MOBILESTORE{orderId}` (mã cố định)
 *     2. SePay giám sát tài khoản ngân hàng, khi có giao dịch khớp nội dung
 *        → SePay tự động gọi Webhook của bạn: POST /api/orders/webhook/sepay
 *     3. Backend xác thực token và cập nhật trạng thái đơn hàng
 */

import AppError from '../utils/AppError.js';

// ═══════════════════════════════════════════════════════════════
//  TẠO THÔNG TIN VietQR ĐỂ HIỂN THỊ CHO KHÁCH CHUYỂN KHOẢN
// ═══════════════════════════════════════════════════════════════
export const createSepayQRInfo = ({ orderId, amount }) => {
  // Lấy từ .env (mặc định dùng tài khoản VietinBank đã cấu hình)
  const bankAccount   = process.env.SEPAY_BANK_ACCOUNT || '105879669225';
  const bankName      = process.env.SEPAY_BANK_NAME || 'VietinBank';
  const accountName   = process.env.SEPAY_ACCOUNT_NAME || 'PHAM VAN KHAI';
  const templateCode  = process.env.SEPAY_TEMPLATE_CODE || 'compact2';

  if (!bankAccount || !bankName) {
    throw new AppError('SePay chưa được cấu hình. Kiểm tra biến môi trường SEPAY_*', 500);
  }

  // Nội dung chuyển khoản — Khách PHẢI ghi đúng để SePay nhận diện tự động
  const transferContent = `MOBILESTORE${orderId}`;

  // ── Tạo link ảnh QR Code từ API VietQR công cộng ──
  // Định dạng: https://img.vietqr.io/image/{bankId}-{accountNo}-{template}.png
  const bankIdMap = {
    'Vietcombank': 'VCB',
    'VietinBank':  'ICB',
    'Techcombank': 'TCB',
    'MB Bank':     'MB',
    'ACB':         'ACB',
    'VPBank':      'VPB',
    'Agribank':    'AGRIBANK',
    'BIDV':        'BIDV',
  };

  const bankId  = bankIdMap[bankName] || bankName.toUpperCase();
  const qrImageUrl =
    `https://img.vietqr.io/image/${bankId}-${bankAccount}-${templateCode}.png` +
    `?amount=${amount}` +
    `&addInfo=${encodeURIComponent(transferContent)}` +
    `&accountName=${encodeURIComponent(accountName)}`;

  return {
    bankAccount,
    bankName,
    bankBranch: 'CN DONG HAI PHONG - PGD DO SON',
    accountName,
    amount,
    transferContent,
    staticQrImageUrl: '/images/vietqr-bank.jpg',
    qrImageUrl,       // URL ảnh QR động theo số tiền
    expiresInMinutes: 15,  // QR hết hạn sau 15 phút
  };
};

// ═══════════════════════════════════════════════════════════════
//  XÁC THỰC WEBHOOK TỪ SEPAY (Dùng Bearer Token)
// ═══════════════════════════════════════════════════════════════
export const verifySepayWebhook = (req) => {
  // 🔑 ĐIỀN VÀO ĐÂY — Token tạo trong SePay Dashboard → Webhook → Add Webhook
  const expectedToken = process.env.SEPAY_WEBHOOK_TOKEN;

  if (!expectedToken) {
    throw new AppError('SEPAY_WEBHOOK_TOKEN chưa được cấu hình', 500);
  }

  const authHeader = req.headers['authorization'] || req.headers['x-api-key'] || '';
  const token      = String(authHeader).replace(/^(Bearer|Apikey)\s+/i, '').trim();
  return token === expectedToken;
};

// ═══════════════════════════════════════════════════════════════
//  PARSE WEBHOOK PAYLOAD TỪ SEPAY
// ═══════════════════════════════════════════════════════════════
export const parseSepayWebhook = (body) => {
  /*
   * SePay gửi payload dạng:
   * {
   *   "id": 12345,
   *   "gateway": "Vietcombank",
   *   "transactionDate": "2026-10-14 10:00:00",
   *   "accountNumber": "1234567890",
   *   "subAccount": null,
   *   "code": "MOBILESTORE42",         ← Đây là transferContent khớp với đơn hàng
   *   "content": "MOBILESTORE42 Chuyen khoan",
   *   "transferType": "in",            ← "in" = tiền vào tài khoản
   *   "transferAmount": 29490000,
   *   "accumulated": 29490000,
   *   "referenceCode": "FT26287123456",
   *   "description": "...",
   *   "id": 12345
   * }
   */
  const content = `${body.code || ''} ${body.content || ''}`.trim();

  // Tách mã đơn hàng từ nội dung chuyển khoản (MOBILESTORE{orderId})
  const match = content.match(/MOBILESTORE(\d+)/i);
  const orderId = match ? match[1] : null;

  return {
    isValid:       body.transferType === 'in' && orderId !== null,
    orderId,
    transactionId: String(body.referenceCode || body.id),
    amount:        Number(body.transferAmount),
    gateway:       body.gateway,
    transferDate:  body.transactionDate,
    rawContent:    content,
  };
};
