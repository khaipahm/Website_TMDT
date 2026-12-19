// Script to generate Swimlane Sơ đồ Quy trình Mua hàng Tổng thể (Hình 3.1)
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve('docs/diagrams');

const width = 720;
const height = 800;
const colW = width / 3; // 240 each: User | Staff/Admin | System

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 9 5 L 0 9 z" fill="#DC2626" />
    </marker>
    <style>
      .title-text { font-family: 'Times New Roman', serif; font-size: 16px; font-weight: bold; text-anchor: middle; fill: #000; }
      .header-text { font-family: 'Times New Roman', serif; font-size: 14px; font-weight: bold; text-anchor: middle; fill: #000; }
      .node-text { font-family: 'Times New Roman', serif; font-size: 13px; text-anchor: middle; fill: #000; }
      .cond-text { font-family: 'Times New Roman', serif; font-size: 12px; font-style: italic; fill: #DC2626; }
      .box { fill: #FEF9C3; stroke: #DC2626; stroke-width: 1.5; rx: 12; ry: 12; }
      .diamond { fill: #FEF9C3; stroke: #DC2626; stroke-width: 1.5; }
      .line { stroke: #DC2626; stroke-width: 1.5; fill: none; marker-end: url(#arrow); }
      .line-no-arrow { stroke: #DC2626; stroke-width: 1.5; fill: none; }
    </style>
  </defs>

  <!-- Outer Border -->
  <rect x="5" y="5" width="${width - 10}" height="${height - 10}" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>

  <!-- Main Title -->
  <rect x="5" y="5" width="${width - 10}" height="32" fill="#F3F4F6" stroke="#000000" stroke-width="1.5"/>
  <text x="${width / 2}" y="26" class="title-text">Sơ đồ Quy trình Mua hàng trên Website MobileStore</text>

  <!-- 3 Column Headers -->
  <!-- Col 1: Khách hàng (User) -->
  <rect x="5" y="37" width="${colW - 5}" height="30" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <text x="${colW / 2}" y="57" class="header-text">Khách hàng (User)</text>

  <!-- Col 2: Hệ thống (System) -->
  <rect x="${colW}" y="37" width="${colW}" height="30" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <text x="${colW + colW / 2}" y="57" class="header-text">Hệ thống (System / API)</text>

  <!-- Col 3: Quản trị viên (Admin) -->
  <rect x="${colW * 2}" y="37" width="${colW - 5}" height="30" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
  <text x="${colW * 2 + colW / 2}" y="57" class="header-text">Quản trị viên (Admin)</text>

  <!-- Vertical Divider Lines -->
  <line x1="${colW}" y1="67" x2="${colW}" y2="${height - 5}" stroke="#000000" stroke-width="1.5"/>
  <line x1="${colW * 2}" y1="67" x2="${colW * 2}" y2="${height - 5}" stroke="#000000" stroke-width="1.5"/>

  <!-- ================= WORKFLOW NODES ================= -->

  <!-- Start in Admin lane -->
  <circle cx="600" cy="95" r="10" fill="#000000"/>
  <path d="M 600 105 L 600 125" class="line"/>

  <!-- Admin 1: Thiết lập danh mục & sản phẩm -->
  <rect x="520" y="125" width="160" height="38" class="box"/>
  <text x="600" y="148" class="node-text">Tạo danh mục &amp; Hãng</text>

  <path d="M 600 163 L 600 185" class="line"/>

  <!-- Admin 2: Tạo sản phẩm & cấu hình biến thể -->
  <rect x="520" y="185" width="160" height="38" class="box"/>
  <text x="600" y="208" class="node-text">Cấu hình biến thể SKU</text>

  <!-- Arrow from Admin to System to publish -->
  <path d="M 520 204 L 440 204" class="line"/>
  <rect x="280" y="185" width="160" height="38" class="box"/>
  <text x="360" y="208" class="node-text">Hiển thị sản phẩm lên web</text>

  <!-- Arrow to User: Bắt đầu mua sắm -->
  <path d="M 280 204 L 120 204 L 120 240" class="line"/>

  <!-- User 1: Tìm kiếm & xem sản phẩm -->
  <rect x="40" y="240" width="160" height="38" class="box"/>
  <text x="120" y="263" class="node-text">Xem &amp; Lọc sản phẩm</text>

  <path d="M 120 278 L 120 305" class="line"/>

  <!-- User 2: Chọn biến thể & Thêm giỏ hàng -->
  <rect x="40" y="305" width="160" height="38" class="box"/>
  <text x="120" y="328" class="node-text">Chọn màu, RAM, ROM</text>

  <!-- Arrow User to System to check stock -->
  <path d="M 200 324 L 280 324" class="line"/>
  <rect x="280" y="305" width="160" height="38" class="box"/>
  <text x="360" y="328" class="node-text">Kiểm tra tồn kho (stock)</text>

  <path d="M 360 343 L 360 365" class="line"/>
  <polygon points="360,365 420,385 360,405 300,385" class="diamond"/>
  <text x="360" y="390" class="node-text">Đủ hàng?</text>

  <!-- If out of stock -> back to user -->
  <path d="M 300 385 L 120 385 L 120 343" class="line"/>
  <text x="210" y="378" class="cond-text">Hết hàng</text>

  <!-- If in stock -> User checkout -->
  <path d="M 360 405 L 360 440 L 200 440" class="line"/>
  <text x="370" y="425" class="cond-text">Còn hàng</text>

  <!-- User 3: Đặt hàng & Chọn thanh toán -->
  <rect x="40" y="420" width="160" height="40" class="box"/>
  <text x="120" y="438" class="node-text">Tiến hành Đặt hàng</text>
  <text x="120" y="452" class="node-text">(COD / VNPay / SePay)</text>

  <!-- Arrow User to System: Transaction -->
  <path d="M 200 445 L 280 445" class="line"/>
  <rect x="280" y="430" width="160" height="40" class="box"/>
  <text x="360" y="448" class="node-text">Trừ kho &amp; Tạo đơn hàng</text>
  <text x="360" y="462" class="node-text">(Trạng thái: PENDING)</text>

  <path d="M 360 470 L 360 500" class="line"/>
  <polygon points="360,500 420,520 360,540 300,520" class="diamond"/>
  <text x="360" y="525" class="node-text">Hình thức?</text>

  <!-- Online payment -->
  <path d="M 300 520 L 120 520 L 120 550" class="line"/>
  <text x="200" y="513" class="cond-text">Online (VNPay/QR)</text>
  <rect x="40" y="550" width="160" height="38" class="box"/>
  <text x="120" y="573" class="node-text">Thanh toán qua QR/OTP</text>

  <path d="M 200 569 L 280 569" class="line"/>
  <rect x="280" y="550" width="160" height="38" class="box"/>
  <text x="360" y="573" class="node-text">Nhận Webhook -> PAID</text>

  <!-- Transfer to Admin to process -->
  <path d="M 420 520 L 600 520 L 600 610" class="line"/>
  <text x="500" y="513" class="cond-text">COD (Tiền mặt)</text>

  <path d="M 440 569 L 600 569 L 600 610" class="line"/>

  <!-- Admin 3: Xác nhận & xử lý đơn hàng -->
  <rect x="520" y="610" width="160" height="40" class="box"/>
  <text x="600" y="628" class="node-text">Xác nhận &amp; Đóng gói</text>
  <text x="600" y="642" class="node-text">(PROCESSING)</text>

  <path d="M 600 650 L 600 675" class="line"/>

  <!-- Admin 4: Bàn giao giao hàng -->
  <rect x="520" y="675" width="160" height="38" class="box"/>
  <text x="600" y="698" class="node-text">Bàn giao Đang giao (SHIPPING)</text>

  <!-- Delivery completed -> End -->
  <path d="M 520 694 L 440 694" class="line"/>
  <rect x="280" y="675" width="160" height="38" class="box"/>
  <text x="360" y="698" class="node-text">Giao thành công (DELIVERED)</text>

  <path d="M 280 694 L 200 694" class="line"/>
  <rect x="40" y="675" width="160" height="38" class="box"/>
  <text x="120" y="698" class="node-text">Nhận hàng &amp; Đánh giá sao</text>

  <path d="M 120 713 L 120 745 L 360 745" class="line"/>
  <circle cx="360" cy="745" r="10" fill="#000000"/>
  <circle cx="360" cy="745" r="6" fill="#FFFFFF"/>
  <circle cx="360" cy="745" r="4" fill="#000000"/>
</svg>`;

fs.writeFileSync(path.join(OUT_DIR, '01_QuyTrinh_MuaHang_TongThe.svg'), svg, 'utf8');
console.log('01_QuyTrinh_MuaHang_TongThe.svg created successfully!');
