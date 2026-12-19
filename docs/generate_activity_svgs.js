// Script to generate vertical swimlane Activity Diagrams (matching Thang Long University format)
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve('docs/diagrams');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function createSwimlaneSvg({ title, actorName = 'Khách hàng', width = 640, height = 750, elements }) {
  const midX = width / 2;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 9 5 L 0 9 z" fill="#DC2626" />
    </marker>
    <style>
      .title-text { font-family: 'Times New Roman', serif; font-size: 15px; font-weight: bold; text-anchor: middle; fill: #000; }
      .header-text { font-family: 'Times New Roman', serif; font-size: 14px; font-weight: bold; text-anchor: middle; fill: #000; }
      .node-text { font-family: 'Times New Roman', serif; font-size: 13px; text-anchor: middle; fill: #000; }
      .cond-text { font-family: 'Times New Roman', serif; font-size: 12px; font-style: italic; fill: #4B5563; }
      .box { fill: #FEF9C3; stroke: #DC2626; stroke-width: 1.5; rx: 14; ry: 14; }
      .diamond { fill: #FEF9C3; stroke: #DC2626; stroke-width: 1.5; }
      .line { stroke: #DC2626; stroke-width: 1.5; fill: none; marker-end: url(#arrow); }
      .line-no-arrow { stroke: #DC2626; stroke-width: 1.5; fill: none; }
    </style>
  </defs>

  <!-- Outer Border & Headers -->
  <rect x="5" y="5" width="${width - 10}" height="${height - 10}" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <rect x="5" y="5" width="${width - 10}" height="30" fill="#F3F4F6" stroke="#000000" stroke-width="1.5"/>
  <text x="${midX}" y="25" class="title-text">${title}</text>

  <rect x="5" y="35" width="${midX - 5}" height="30" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <text x="${midX / 2}" y="55" class="header-text">${actorName}</text>

  <rect x="${midX}" y="35" width="${midX - 5}" height="30" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <text x="${midX + midX / 2}" y="55" class="header-text">Hệ thống</text>

  <!-- Dividing vertical line -->
  <line x1="${midX}" y1="65" x2="${midX}" y2="${height - 5}" stroke="#000000" stroke-width="1.5"/>

  <!-- Content Elements -->
  ${elements}
</svg>`;
}

// 1. Giỏ hàng
const gioHangSvg = createSwimlaneSvg({
  title: 'Biểu đồ hoạt động — Quản lý Giỏ hàng',
  actorName: 'Khách hàng',
  height: 680,
  elements: `
    <!-- Start node -->
    <circle cx="160" cy="95" r="10" fill="#000000"/>
    <path d="M 160 105 L 160 125" class="line"/>

    <!-- Step 1: Chọn sản phẩm & biến thể -->
    <rect x="80" y="125" width="160" height="36" class="box"/>
    <text x="160" y="148" class="node-text">Chọn màu sắc, RAM, ROM</text>
    
    <path d="M 160 161 L 160 185" class="line"/>

    <!-- Step 2: Bấm thêm vào giỏ -->
    <rect x="80" y="185" width="160" height="36" class="box"/>
    <text x="160" y="208" class="node-text">Bấm "Thêm vào giỏ"</text>

    <!-- Arrow to system -->
    <path d="M 240 203 L 390 203" class="line"/>

    <!-- Sys 1: Kiểm tra tồn kho -->
    <rect x="390" y="185" width="170" height="36" class="box"/>
    <text x="475" y="208" class="node-text">Kiểm tra tồn kho (stock)</text>

    <path d="M 475 221 L 475 245" class="line"/>

    <!-- Diamond 1: Còn hàng? -->
    <polygon points="475,245 545,265 475,285 405,265" class="diamond"/>
    <text x="475" y="270" class="node-text">Đủ hàng?</text>

    <!-- Out of stock -> back to User -->
    <path d="M 405 265 L 240 265" class="line"/>
    <text x="315" y="258" class="cond-text">Hết hàng</text>
    <rect x="80" y="247" width="160" height="36" class="box"/>
    <text x="160" y="270" class="node-text">Hiển thị "Tạm hết hàng"</text>

    <!-- In stock -> Add to cart -->
    <path d="M 475 285 L 475 315" class="line"/>
    <text x="485" y="303" class="cond-text">Đủ hàng</text>

    <rect x="385" y="315" width="180" height="36" class="box"/>
    <text x="475" y="338" class="node-text">Cập nhật CSDL cart_items</text>

    <!-- Back to user cart -->
    <path d="M 385 333 L 240 333" class="line"/>
    <rect x="80" y="315" width="160" height="36" class="box"/>
    <text x="160" y="338" class="node-text">Cập nhật Badge & Drawer</text>

    <!-- User modifies cart -->
    <path d="M 160 351 L 160 375" class="line"/>
    <rect x="80" y="375" width="160" height="36" class="box"/>
    <text x="160" y="398" class="node-text">Tùy chỉnh số lượng (+ / -)</text>

    <path d="M 240 393 L 390 393" class="line"/>
    <rect x="390" y="375" width="170" height="36" class="box"/>
    <text x="475" y="398" class="node-text">Tính lại tổng tiền tạm tính</text>

    <!-- Branching to action -->
    <path d="M 475 411 L 475 440 L 240 440" class="line"/>
    <rect x="80" y="425" width="160" height="36" class="box"/>
    <text x="160" y="448" class="node-text">Chọn "Tiến hành đặt hàng"</text>

    <path d="M 160 461 L 160 495" class="line"/>
    <rect x="80" y="495" width="160" height="36" class="box"/>
    <text x="160" y="518" class="node-text">Chuyển sang trang Checkout</text>

    <path d="M 160 531 L 160 560 L 475 560 L 475 590" class="line"/>
    <rect x="385" y="590" width="180" height="36" class="box"/>
    <text x="475" y="613" class="node-text">Lưu trạng thái giỏ chờ chốt</text>

    <path d="M 475 626 L 475 645" class="line"/>
    <circle cx="475" cy="655" r="10" fill="#000000"/>
    <circle cx="475" cy="655" r="6" fill="#FFFFFF"/>
    <circle cx="475" cy="655" r="4" fill="#000000"/>
  `
});
fs.writeFileSync(path.join(OUT_DIR, '03_Activity_GioHang_Vertical.svg'), gioHangSvg);

// 2. Đặt hàng & Thanh toán
const datHangSvg = createSwimlaneSvg({
  title: 'Biểu đồ hoạt động — Đặt hàng & Thanh toán trực tuyến',
  actorName: 'Khách hàng',
  height: 720,
  elements: `
    <circle cx="160" cy="95" r="10" fill="#000000"/>
    <path d="M 160 105 L 160 125" class="line"/>

    <rect x="75" y="125" width="170" height="36" class="box"/>
    <text x="160" y="148" class="node-text">Chọn địa chỉ giao hàng</text>

    <path d="M 160 161 L 160 185" class="line"/>
    <rect x="75" y="185" width="170" height="36" class="box"/>
    <text x="160" y="208" class="node-text">Chọn phương thức thanh toán</text>

    <path d="M 160 221 L 160 245" class="line"/>
    <rect x="75" y="245" width="170" height="36" class="box"/>
    <text x="160" y="268" class="node-text">Bấm "Đặt hàng"</text>

    <path d="M 245 263 L 385 263" class="line"/>
    <rect x="385" y="245" width="180" height="36" class="box"/>
    <text x="475" y="268" class="node-text">Khởi tạo DB Transaction</text>

    <path d="M 475 281 L 475 305" class="line"/>
    <rect x="385" y="305" width="180" height="36" class="box"/>
    <text x="475" y="328" class="node-text">Trừ kho stock & Snapshot giá</text>

    <path d="M 475 341 L 475 365" class="line"/>
    <polygon points="475,365 545,385 475,405 405,385" class="diamond"/>
    <text x="475" y="390" class="node-text">Hình thức?</text>

    <!-- Branch COD -->
    <path d="M 405 385 L 245 385" class="line"/>
    <text x="325" y="378" class="cond-text">COD</text>
    <rect x="75" y="367" width="170" height="36" class="box"/>
    <text x="160" y="390" class="node-text">Đặt đơn COD thành công</text>

    <!-- Branch Online Payment -->
    <path d="M 475 405 L 475 440" class="line"/>
    <text x="485" y="425" class="cond-text">VNPay / SePay</text>
    <rect x="385" y="440" width="180" height="36" class="box"/>
    <text x="475" y="463" class="node-text">Tạo URL / VietQR thanh toán</text>

    <path d="M 385 458 L 245 458" class="line"/>
    <rect x="75" y="440" width="170" height="36" class="box"/>
    <text x="160" y="463" class="node-text">Quét mã QR / Nhập OTP</text>

    <path d="M 245 476 L 385 520" class="line"/>
    <rect x="385" y="510" width="180" height="36" class="box"/>
    <text x="475" y="533" class="node-text">Nhận Webhook từ đối tác</text>

    <path d="M 475 546 L 475 570" class="line"/>
    <rect x="385" y="570" width="180" height="36" class="box"/>
    <text x="475" y="593" class="node-text">Cập nhật đơn hàng: PAID</text>

    <path d="M 385 588 L 245 588" class="line"/>
    <rect x="75" y="570" width="170" height="36" class="box"/>
    <text x="160" y="593" class="node-text">Xem kết quả tại PaymentResult</text>

    <path d="M 160 606 L 160 645 L 475 645 L 475 675" class="line"/>
    <circle cx="475" cy="685" r="10" fill="#000000"/>
    <circle cx="475" cy="685" r="6" fill="#FFFFFF"/>
    <circle cx="475" cy="685" r="4" fill="#000000"/>
  `
});
fs.writeFileSync(path.join(OUT_DIR, '04_Activity_DatHang_Vertical.svg'), datHangSvg);

// 3. Chọn biến thể SKU
const chonBienTheSvg = createSwimlaneSvg({
  title: 'Biểu đồ hoạt động — Xem chi tiết & Chọn biến thể SKU',
  actorName: 'Khách hàng',
  height: 640,
  elements: `
    <circle cx="160" cy="95" r="10" fill="#000000"/>
    <path d="M 160 105 L 160 125" class="line"/>

    <rect x="75" y="125" width="170" height="36" class="box"/>
    <text x="160" y="148" class="node-text">Chọn điện thoại từ danh sách</text>

    <path d="M 245 143 L 385 143" class="line"/>
    <rect x="385" y="125" width="180" height="36" class="box"/>
    <text x="475" y="148" class="node-text">Tải thông số, album ảnh, variants</text>

    <path d="M 385 161 L 245 195" class="line"/>
    <rect x="75" y="185" width="170" height="36" class="box"/>
    <text x="160" y="208" class="node-text">Chọn dung lượng ROM (256GB)</text>

    <path d="M 160 221 L 160 245" class="line"/>
    <rect x="75" y="245" width="170" height="36" class="box"/>
    <text x="160" y="268" class="node-text">Chọn Màu sắc (Titan Tự Nhiên)</text>

    <path d="M 245 263 L 385 263" class="line"/>
    <rect x="385" y="245" width="180" height="36" class="box"/>
    <text x="475" y="268" class="node-text">Tìm variant khớp [ROM + Màu]</text>

    <path d="M 475 281 L 475 305" class="line"/>
    <polygon points="475,305 545,325 475,345 405,325" class="diamond"/>
    <text x="475" y="330" class="node-text">Tồn kho?</text>

    <!-- stock = 0 -->
    <path d="M 405 325 L 245 325" class="line"/>
    <text x="315" y="318" class="cond-text">stock = 0</text>
    <rect x="75" y="307" width="170" height="36" class="box"/>
    <text x="160" y="330" class="node-text">Hiển thị nút "Tạm hết hàng"</text>

    <!-- stock > 0 -->
    <path d="M 475 345 L 475 385" class="line"/>
    <text x="485" y="368" class="cond-text">stock > 0</text>
    <rect x="385" y="385" width="180" height="36" class="box"/>
    <text x="475" y="408" class="node-text">Cập nhật giá bán & số lượng tồn</text>

    <path d="M 385 403 L 245 403" class="line"/>
    <rect x="75" y="385" width="170" height="36" class="box"/>
    <text x="160" y="408" class="node-text">Bật nút "Thêm giỏ" / "Mua ngay"</text>

    <path d="M 160 421 L 160 455" class="line"/>
    <rect x="75" y="455" width="170" height="36" class="box"/>
    <text x="160" y="478" class="node-text">Bấm "Thêm vào giỏ hàng"</text>

    <path d="M 245 473 L 385 473" class="line"/>
    <rect x="385" y="455" width="180" height="36" class="box"/>
    <text x="475" y="478" class="node-text">Ghi nhận vào cart_items</text>

    <path d="M 475 491 L 475 530 L 160 530 L 160 560" class="line"/>
    <circle cx="160" cy="575" r="10" fill="#000000"/>
    <circle cx="160" cy="575" r="6" fill="#FFFFFF"/>
    <circle cx="160" cy="575" r="4" fill="#000000"/>
  `
});
fs.writeFileSync(path.join(OUT_DIR, '05_Activity_ChonBienThe_Vertical.svg'), chonBienTheSvg);

// 4. Đăng nhập
const dangNhapSvg = createSwimlaneSvg({
  title: 'Biểu đồ hoạt động — Đăng nhập hệ thống',
  actorName: 'Khách hàng / Quản trị viên',
  height: 600,
  elements: `
    <circle cx="160" cy="95" r="10" fill="#000000"/>
    <path d="M 160 105 L 160 125" class="line"/>

    <rect x="75" y="125" width="170" height="36" class="box"/>
    <text x="160" y="148" class="node-text">Chọn chức năng Đăng nhập</text>

    <path d="M 245 143 L 385 143" class="line"/>
    <rect x="385" y="125" width="180" height="36" class="box"/>
    <text x="475" y="148" class="node-text">Hiển thị form đăng nhập</text>

    <path d="M 385 161 L 245 195" class="line"/>
    <rect x="75" y="185" width="170" height="36" class="box"/>
    <text x="160" y="208" class="node-text">Nhập Email và Mật khẩu</text>

    <path d="M 245 203 L 385 203" class="line"/>
    <rect x="385" y="185" width="180" height="36" class="box"/>
    <text x="475" y="208" class="node-text">Kiểm tra thông tin đăng nhập</text>

    <path d="M 475 221 L 475 245" class="line"/>
    <polygon points="475,245 545,265 475,285 405,265" class="diamond"/>
    <text x="475" y="270" class="node-text">Hợp lệ?</text>

    <!-- Sai -> quay lại -->
    <path d="M 405 265 L 245 265" class="line"/>
    <text x="325" y="258" class="cond-text">Sai</text>
    <rect x="75" y="247" width="170" height="36" class="box"/>
    <text x="160" y="270" class="node-text">Báo lỗi & yêu cầu nhập lại</text>
    <path d="M 160 247 L 160 221" class="line"/>

    <!-- Đúng -->
    <path d="M 475 285 L 475 320" class="line"/>
    <text x="485" y="305" class="cond-text">Đúng</text>
    <rect x="385" y="320" width="180" height="36" class="box"/>
    <text x="475" y="343" class="node-text">Cấp Access Token & Cookie</text>

    <path d="M 475 356 L 475 385" class="line"/>
    <polygon points="475,385 545,405 475,425 405,405" class="diamond"/>
    <text x="475" y="410" class="node-text">Quyền?</text>

    <!-- Admin -->
    <path d="M 405 405 L 245 405" class="line"/>
    <text x="315" y="398" class="cond-text">ADMIN</text>
    <rect x="75" y="387" width="170" height="36" class="box"/>
    <text x="160" y="410" class="node-text">Chuyển sang Admin Dashboard</text>

    <!-- Customer -->
    <path d="M 475 425 L 475 460 L 245 460" class="line"/>
    <text x="485" y="445" class="cond-text">CUSTOMER</text>
    <rect x="75" y="442" width="170" height="36" class="box"/>
    <text x="160" y="465" class="node-text">Chuyển sang Trang chủ</text>

    <path d="M 160 478 L 160 520 L 475 520 L 475 550" class="line"/>
    <circle cx="475" cy="560" r="10" fill="#000000"/>
    <circle cx="475" cy="560" r="6" fill="#FFFFFF"/>
    <circle cx="475" cy="560" r="4" fill="#000000"/>
  `
});
fs.writeFileSync(path.join(OUT_DIR, '02_Activity_DangNhap_Vertical.svg'), dangNhapSvg);

console.log('All vertical swimlane activity diagrams generated successfully in docs/diagrams!');
