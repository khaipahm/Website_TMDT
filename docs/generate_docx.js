// Script to generate complete BaoCao_PhanTich_ThietKe_Cac_Module.docx
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BUILD_DIR = path.resolve('docs/build_docx');
const TEMPLATE_DOCX = path.resolve('docs/Chuong2_BaoCao_Lan2.docx');
const OUTPUT_DOCX = path.resolve('docs/BaoCao_PhanTich_ThietKe_Cac_Module.docx');

// 1. Clean & Extract template
if (fs.existsSync(BUILD_DIR)) {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
fs.mkdirSync(BUILD_DIR, { recursive: true });

console.log('Extracting template...');
execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${TEMPLATE_DOCX}', '${BUILD_DIR}')"`);

// Helper to escape XML special chars
function escapeXml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Word XML Builders
function p(text, options = {}) {
  const { bold, italic, align = 'both', size = 26, before = 0, after = 100, indent = false } = options;
  let pPr = `<w:pPr><w:spacing w:line="360" w:lineRule="auto" w:before="${before}" w:after="${after}"/><w:jc w:val="${align}"/>`;
  if (indent) {
    pPr += `<w:ind w:firstLine="720"/>`;
  }
  pPr += `</w:pPr>`;

  let rPr = `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`;
  if (bold) rPr += `<w:b/><w:bCs/>`;
  if (italic) rPr += `<w:i/><w:iCs/>`;
  rPr += `</w:rPr>`;

  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h1(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading1"/><w:spacing w:before="360" w:after="160"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/><w:color w:val="1F4E78"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h2(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:spacing w:before="260" w:after="120"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="28"/><w:szCs w:val="28"/><w:color w:val="2E75B6"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h3(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading3"/><w:spacing w:before="180" w:after="80"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="26"/><w:szCs w:val="26"/><w:color w:val="1F3864"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function caption(text) {
  return p(text, { italic: true, align: 'center', size: 22, before: 60, after: 140 });
}

function bullet(text, level = 0) {
  const indentVal = 720 + level * 360;
  return `<w:p><w:pPr><w:spacing w:line="360" w:lineRule="auto" w:before="0" w:after="60"/><w:ind w:left="${indentVal}" w:hanging="360"/><w:jc w:val="both"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(text)}</w:t></w:r></w:p>`;
}

function img(rId, name, cx = 5800000, cy = 3600000) {
  return `<w:p><w:pPr><w:spacing w:before="120" w:after="60"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${Math.floor(Math.random()*1000000)}" name="${escapeXml(name)}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="${escapeXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

function table(headers, rows, widths = []) {
  let xml = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr>`;

  // Header row
  xml += `<w:tr><w:trPr><w:tblHeader/><w:shd w:val="clear" w:color="auto" w:fill="D9E1F2"/></w:trPr>`;
  headers.forEach((h, idx) => {
    const w = widths[idx] ? `<w:tcW w:w="${widths[idx]}" w:type="dxa"/>` : `<w:tcW w:w="0" w:type="auto"/>`;
    xml += `<w:tc><w:tcPr>${w}</w:tcPr><w:p><w:pPr><w:spacing w:before="60" w:after="60"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(h)}</w:t></w:r></w:p></w:tc>`;
  });
  xml += `</w:tr>`;

  // Data rows
  rows.forEach((row, rIdx) => {
    const bgFill = rIdx % 2 === 1 ? `<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>` : '';
    xml += `<w:tr><w:trPr>${bgFill}</w:trPr>`;
    row.forEach((cell, cIdx) => {
      const w = widths[cIdx] ? `<w:tcW w:w="${widths[cIdx]}" w:type="dxa"/>` : `<w:tcW w:w="0" w:type="auto"/>`;
      xml += `<w:tc><w:tcPr>${w}</w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(cell)}</w:t></w:r></w:p></w:tc>`;
    });
    xml += `</w:tr>`;
  });

  xml += `</w:tbl>`;
  return xml;
}

// Generate the whole document XML
console.log('Generating document.xml...');

let doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
            xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
            xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"
            xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
            xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"
            mc:Ignorable="w14 w15 wp14">
  <w:body>`;

// Title Section
doc += p('BỘ GIÁO DỤC VÀ ĐÀO TẠO — KHOA CÔNG NGHỆ THÔNG TIN', { bold: true, align: 'center', size: 24, before: 100, after: 100 });
doc += p('BÁO CÁO TIẾN ĐỘ ĐỒ ÁN / BÀI TẬP LỚN (TUẦN 10)', { bold: true, align: 'center', size: 28, before: 100, after: 200 });
doc += p('ĐỀ TÀI: XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN ĐIỆN THOẠI DI ĐỘNG (MOBILESTORE)', { bold: true, align: 'center', size: 30, before: 100, after: 100 });
doc += p('NỘI DUNG: PHÂN TÍCH VÀ THIẾT KẾ CÁC MODULE HỆ THỐNG', { bold: true, align: 'center', size: 26, before: 100, after: 400 });

// CHƯƠNG 1
doc += h1('CHƯƠNG 1. TỔNG QUAN VÀ KIẾN TRÚC PHÂN RÃ HỆ THỐNG');

doc += h2('1.1. Kiến trúc tổng quan hệ thống');
doc += p('Hệ thống Website thương mại điện tử MobileStore được xây dựng theo mô hình kiến trúc Client - Server tách biệt hoàn toàn giữa tầng Frontend (Single Page Application - React.js/Vite) và tầng Backend (RESTful API Server - Node.js/Express.js). Toàn bộ hệ thống được triển khai và điều phối qua Nginx Reverse Proxy, kết nối cơ sở dữ liệu PostgreSQL qua Prisma ORM, dịch vụ lưu trữ hình ảnh Cloudinary và các cổng thanh toán trực tuyến (VNPay, MoMo, SePay).', { indent: true });

doc += img('rIdImg1', 'KienTrucHeThong');
doc += caption('Hình 1.1. Sơ đồ kiến trúc tổng quan hệ thống MobileStore');

doc += caption('Bảng 1.1. Mô tả các thành phần kiến trúc hệ thống');
doc += table(
  ['Tầng', 'Công nghệ sử dụng', 'Mô tả vai trò và chức năng trong hệ thống'],
  [
    ['Client (Frontend)', 'React.js 18, Vite, Tailwind CSS, Zustand, Axios, Recharts', 'Xây dựng giao diện ứng dụng đơn trang (SPA) mượt mà cho khách hàng và trang quản trị Admin; quản lý state toàn cục qua Zustand; gọi API qua Axios có cấu hình interceptor tự động làm mới Access Token.'],
    ['Web Server / Proxy', 'Nginx Reverse Proxy, Docker, Docker Compose', 'Điều phối luồng request mạng: phục vụ trực tiếp gói build tĩnh Frontend ở cổng 80/443; chuyển tiếp các request tiền tố /api/ sang cổng 3000 của Backend; cấu hình HTTPS SSL qua Certbot.'],
    ['Backend (API Server)', 'Node.js 18+, Express.js, Prisma ORM, JWT, Bcrypt, Multer, Zod', 'Xử lý toàn bộ logic nghiệp vụ (Controllers, Services); kiểm soát xác thực người dùng; mã hóa mật khẩu; phân quyền theo vai trò (RBAC); điều phối giao dịch thanh toán.'],
    ['Database Layer', 'PostgreSQL 15+, Prisma Schema & Migrations', 'Lưu trữ dữ liệu quan hệ có độ toàn vẹn cao gồm 15 bảng; kiểm soát ràng buộc toàn vẹn khóa ngoại (FK), Indexing và tính nhất quán khi thanh toán qua Transaction.'],
    ['External Services', 'Cloudinary CDN, Cổng thanh toán VNPay, MoMo, SePay', 'Lưu trữ tối ưu hóa hình ảnh tải lên; xử lý giao dịch tài chính trực tuyến qua mã QR, thẻ ngân hàng và xác nhận qua cơ chế Webhook / IPN bất đồng bộ.']
  ],
  [1800, 2600, 4960]
);

doc += h2('1.2. Danh mục phân rã các Module chức năng');
doc += p('Dựa trên yêu cầu nghiệp vụ thực tế của một nền tảng bán lẻ điện thoại thông minh, hệ thống được phân rã thành 6 module nghiệp vụ cốt lõi sau:', { indent: true });

doc += caption('Bảng 1.2. Danh mục 6 Module chức năng cốt lõi trong hệ thống');
doc += table(
  ['STT', 'Mã Module', 'Tên Module nghiệp vụ', 'Tác nhân (Actors)', 'Bảng CSDL phụ trách', 'Chức năng trọng tâm'],
  [
    ['1', 'MOD-AUTH', 'Xác thực & Phân quyền', 'Guest, Customer, Admin', 'users, refresh_tokens, addresses', 'Đăng ký, Đăng nhập, Silent Refresh Token, Quản lý sổ địa chỉ giao hàng, Phân quyền RBAC.'],
    ['2', 'MOD-PROD', 'Sản phẩm & Biến thể', 'Guest, Customer, Admin', 'brands, categories, products, product_variants, product_images', 'Quản lý đa biến thể (Màu x RAM x ROM), quản lý tồn kho theo từng SKU, tìm kiếm, lọc đa chiều.'],
    ['3', 'MOD-CART', 'Quản lý Giỏ hàng', 'Customer', 'carts, cart_items', 'Lưu trữ giỏ hàng đồng bộ DB, thêm biến thể, kiểm tra tồn kho realtime, thay đổi số lượng, xóa giỏ.'],
    ['4', 'MOD-ORD', 'Đặt hàng & Thanh toán', 'Customer, Admin, Cổng TT', 'orders, order_items, payments', 'Snapshot giá mua, trừ tồn kho, thanh toán đa cổng (VNPay, MoMo, SePay, COD), nhận Webhook, cập nhật trạng thái đơn.'],
    ['5', 'MOD-REV', 'Đánh giá & Bình luận', 'Customer, Guest, Admin', 'reviews', 'Chấm điểm 1-5 sao, bình luận đánh giá sau mua, tính sao trung bình, kiểm duyệt ẩn/hiện đánh giá.'],
    ['6', 'MOD-ADM', 'Thống kê & Quản trị', 'Admin', 'orders, order_items, products, users', 'Báo cáo tổng quan Dashboard, biểu đồ doanh thu 12 tháng, cơ cấu trạng thái đơn hàng, Top bán chạy.']
  ],
  [600, 1100, 1900, 1400, 1800, 2560]
);

doc += img('rIdImg2', 'SoDoUseCase');
doc += caption('Hình 1.2. Sơ đồ Use Case tổng quát hệ thống MobileStore');

// CHƯƠNG 2
doc += h1('CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ CHI TIẾT CÁC MODULE');

// MODULE 1
doc += h2('2.1. Module 1: Xác thực và Phân quyền (Authentication & Authorization)');
doc += p('Module Xác thực và Phân quyền giữ vai trò "cửa ngõ" bảo mật của toàn bộ hệ thống. Mục tiêu chính là định danh người dùng an toàn, bảo vệ dữ liệu khách hàng và phân định ranh giới chức năng rõ ràng giữa hai vai trò: Khách hàng (CUSTOMER) và Quản trị viên (ADMIN).', { indent: true });

doc += h3('2.1.1. Phạm vi nghiệp vụ và Các ca sử dụng (Use Cases)');
doc += bullet('UC-AUTH-01 (Đăng ký tài khoản): Cho phép khách vãng lai đăng ký tài khoản mới bằng Email, Họ tên và Mật khẩu.');
doc += bullet('UC-AUTH-02 (Đăng nhập hệ thống): Xác thực thông tin đăng nhập và cấp cặp thẻ xác thực Access Token (15 phút) và Refresh Token (7 ngày).');
doc += bullet('UC-AUTH-03 (Làm mới phiên làm việc): Tự động cấp mới Access Token mà không làm gián đoạn trải nghiệm người dùng.');
doc += bullet('UC-AUTH-04 (Đăng xuất an toàn): Thu hồi Refresh Token khỏi database để ngăn chặn việc sử dụng lại token.');
doc += bullet('UC-AUTH-05 (Quản lý sổ địa chỉ): Người dùng thêm, sửa, xóa các địa chỉ nhận hàng và thiết lập địa chỉ mặc định.');

doc += caption('Bảng 2.1. Đặc tả ca sử dụng chi tiết UC-AUTH-02 (Đăng nhập)');
doc += table(
  ['Mục đặc tả', 'Nội dung chi tiết'],
  [
    ['Tên ca sử dụng', 'UC-AUTH-02 — Đăng nhập hệ thống'],
    ['Tác nhân (Actor)', 'Khách vãng lai, Khách hàng, Quản trị viên'],
    ['Mô tả tóm tắt', 'Người dùng nhập email và mật khẩu để xác thực quyền truy cập vào các tính năng nâng cao của hệ thống.'],
    ['Tiền điều kiện', 'Người dùng đã có tài khoản tồn tại trong cơ sở dữ liệu.'],
    ['Hậu điều kiện', 'Người dùng được cấp Access Token trong bộ nhớ client và Refresh Token được lưu trong CSDL; hệ thống chuyển sang trạng thái đã đăng nhập.'],
    ['Luồng sự kiện chính', '1. Người dùng truy cập trang Đăng nhập (/login).\n2. Người dùng nhập Email và Mật khẩu, nhấn nút "Đăng nhập".\n3. Client kiểm tra tính hợp lệ dữ liệu (Email đúng định dạng, Mật khẩu >= 6 ký tự).\n4. Client gửi request POST /api/auth/login lên Backend.\n5. Middleware authLimiter kiểm tra tần suất (tối đa 10 lần/phút/IP).\n6. Hệ thống truy vấn CSDL tìm kiếm User theo Email.\n7. Hệ thống so sánh mật khẩu nhập vào với mật khẩu băm (password_hash) bằng thư viện bcrypt.compare().\n8. Mật khẩu khớp: Hệ thống sinh Access Token (15 phút) và Refresh Token (7 ngày).\n9. Hệ thống lưu Refresh Token vào bảng refresh_tokens.\n10. Hệ thống trả về mã 200 OK kèm thông tin user và cặp token.\n11. Client lưu Access Token vào state Zustand và điều hướng người dùng.'],
    ['Luồng ngoại lệ', '• E1: Email không tồn tại hoặc sai mật khẩu: Hệ thống trả về 401 Unauthorized ("Email hoặc mật khẩu không chính xác"). Client hiển thị thông báo lỗi màu đỏ.\n• E2: Vượt quá giới hạn tần suất: Hệ thống trả về 429 Too Many Requests ("Quá nhiều lần thử, vui lòng quay lại sau 1 phút").']
  ],
  [2200, 7160]
);

doc += h3('2.1.2. Thiết kế CSDL Module Xác thực');
doc += caption('Bảng 2.2. Đặc tả cấu trúc các bảng thuộc Module Xác thực (users, refresh_tokens, addresses)');
doc += table(
  ['Tên bảng', 'Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Mô tả ý nghĩa nghiệp vụ'],
  [
    ['users', 'id', 'Int', 'PK, Auto Increment', 'Mã định danh duy nhất của người dùng trong hệ thống'],
    ['users', 'name', 'String', 'NOT NULL', 'Họ và tên hiển thị của người dùng'],
    ['users', 'email', 'String', 'UNIQUE, NOT NULL', 'Địa chỉ email đăng nhập'],
    ['users', 'password_hash', 'String', 'NOT NULL', 'Mật khẩu đã băm bằng thuật toán Bcrypt (10 rounds)'],
    ['users', 'role', 'Enum(Role)', 'DEFAULT "CUSTOMER"', 'Vai trò phân quyền: CUSTOMER hoặc ADMIN'],
    ['users', 'phone', 'String', 'NULLABLE', 'Số điện thoại liên hệ'],
    ['users', 'created_at', 'DateTime', 'DEFAULT now()', 'Thời điểm đăng ký tài khoản'],
    ['refresh_tokens', 'id', 'Int', 'PK, Auto Increment', 'Mã định danh bản ghi refresh token'],
    ['refresh_tokens', 'token', 'String', 'UNIQUE, NOT NULL', 'Chuỗi token định danh phiên đăng nhập dài hạn'],
    ['refresh_tokens', 'user_id', 'Int', 'FK -> users(id) ON DELETE CASCADE', 'Mã người dùng sở hữu token'],
    ['refresh_tokens', 'expires_at', 'DateTime', 'NOT NULL', 'Thời điểm hết hạn token (7 ngày kể từ lúc cấp)'],
    ['addresses', 'id', 'Int', 'PK, Auto Increment', 'Mã địa chỉ giao hàng'],
    ['addresses', 'user_id', 'Int', 'FK -> users(id) ON DELETE CASCADE', 'Mã người dùng sở hữu địa chỉ'],
    ['addresses', 'full_name', 'String', 'NOT NULL', 'Tên người nhận hàng'],
    ['addresses', 'phone', 'String', 'NOT NULL', 'Số điện thoại nhận hàng'],
    ['addresses', 'street', 'String', 'NOT NULL', 'Số nhà, tên đường, thôn xóm'],
    ['addresses', 'district', 'String', 'NOT NULL', 'Quận / Huyện / Thị xã'],
    ['addresses', 'city', 'String', 'NOT NULL', 'Tỉnh / Thành phố trực thuộc trung ương'],
    ['addresses', 'is_default', 'Boolean', 'DEFAULT false', 'Đánh dấu địa chỉ giao hàng mặc định']
  ],
  [1400, 1500, 1400, 1800, 3260]
);

doc += h3('2.1.3. Thiết kế API Endpoints Module Xác thực');
doc += caption('Bảng 2.3. Danh sách API Endpoints Module Xác thực');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả tham số & Chức năng'],
  [
    ['POST', '/api/auth/register', 'Public', 'Đăng ký tài khoản: Body { name, email, password, phone }.'],
    ['POST', '/api/auth/login', 'Public (Rate Limit)', 'Đăng nhập: Body { email, password }. Trả về { user, accessToken, refreshToken }.'],
    ['POST', '/api/auth/refresh-token', 'Public', 'Cấp lại Access Token mới: Body { refreshToken }.'],
    ['POST', '/api/auth/logout', 'Public', 'Đăng xuất: Body { refreshToken }. Xóa token trong DB.'],
    ['GET', '/api/auth/me', 'Bearer Token', 'Lấy thông tin người dùng đang đăng nhập kèm sổ địa chỉ.']
  ],
  [1000, 2500, 1600, 4260]
);

// MODULE 2
doc += h2('2.2. Module 2: Quản lý Danh mục, Thương hiệu & Sản phẩm Biến thể (Catalog & Product)');
doc += p('Đặc thù của ngành kinh doanh điện thoại di động là cùng một dòng máy (ví dụ: iPhone 15 Pro Max) nhưng lại có nhiều phiên bản cấu hình khác nhau (RAM 8GB/12GB, ROM 256GB/512GB/1TB) và nhiều màu sắc (Titan Tự Nhiên, Titan Đen, Titan Xanh). Mỗi phiên bản sẽ có một mức giá bán và số lượng tồn kho riêng biệt. Module Sản phẩm được thiết kế chuẩn hóa để giải quyết triệt để bài toán biến thể SKU này.', { indent: true });

doc += h3('2.2.1. Phạm vi nghiệp vụ và Các ca sử dụng');
doc += bullet('UC-PROD-01 (Duyệt & Lọc sản phẩm): Khách hàng tìm kiếm sản phẩm theo từ khóa, lọc theo hãng (Brand), khoảng giá, dung lượng RAM, ROM.');
doc += bullet('UC-PROD-02 (Xem chi tiết & Chọn biến thể): Khách hàng chọn cấu hình RAM/ROM và màu sắc; giao diện tự động cập nhật giá tiền tương ứng và số lượng tồn kho còn lại.');
doc += bullet('UC-PROD-03 (Quản trị sản phẩm - Admin): Admin thêm mới, cập nhật thông tin sản phẩm, tải ảnh lên Cloudinary.');
doc += bullet('UC-PROD-04 (Quản trị biến thể SKU - Admin): Admin thêm các tùy chọn biến thể, điều chỉnh giá bán và cập nhật tồn kho kho hàng.');

doc += img('rIdImg4', 'ActivityChonBienThe');
doc += caption('Hình 2.1. Sơ đồ Activity Diagram luồng Xem chi tiết và Chọn biến thể sản phẩm');

doc += caption('Bảng 2.4. Đặc tả ca sử dụng UC-PROD-02 (Xem chi tiết và Chọn biến thể)');
doc += table(
  ['Mục đặc tả', 'Nội dung chi tiết'],
  [
    ['Tên ca sử dụng', 'UC-PROD-02 — Xem chi tiết và Chọn biến thể cấu hình SKU'],
    ['Tác nhân (Actor)', 'Khách vãng lai, Khách hàng'],
    ['Tiền điều kiện', 'Sản phẩm đã được Admin kích hoạt kinh doanh trên hệ thống.'],
    ['Hậu điều kiện', 'Xác định được biến thể cụ thể (variantId), giá tiền và trạng thái kho để sẵn sàng thêm vào giỏ hàng hoặc mua ngay.'],
    ['Luồng sự kiện chính', '1. Khách hàng click vào sản phẩm từ danh sách sản phẩm hoặc kết quả tìm kiếm.\n2. Client gửi GET /api/products/:slug để lấy chi tiết sản phẩm kèm danh sách biến thể (variants) và hình ảnh.\n3. Giao diện mặc định chọn biến thể đầu tiên có mức giá thấp nhất.\n4. Khách hàng click chọn tùy chọn Dung lượng (ví dụ: 512GB) và Màu sắc (ví dụ: Titan Tự Nhiên).\n5. Client quét danh sách variants để tìm biến thể có color và rom khớp với lựa chọn.\n6. Client cập nhật hiển thị: Giá tiền chính xác của biến thể, số lượng tồn kho còn lại, hiển thị ảnh tương ứng.\n7. Nếu tồn kho > 0: Nút "Thêm vào giỏ" và "Mua ngay" ở trạng thái kích hoạt.\n8. Nếu tồn kho = 0: Nút chuyển sang trạng thái "Hết hàng" (Disabled).'],
    ['Luồng ngoại lệ', '• E1: Không tìm thấy sản phẩm theo slug (đã bị xóa): Hệ thống trả về 404 Not Found, chuyển hướng sang trang NotFoundPage.']
  ],
  [2200, 7160]
);

doc += h3('2.2.2. Thiết kế CSDL Module Sản phẩm và Biến thể');
doc += caption('Bảng 2.5. Cấu trúc bảng product_variants (Trọng tâm quản lý biến thể cấu hình)');
doc += table(
  ['Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Ý nghĩa nghiệp vụ', 'Ví dụ dữ liệu'],
  [
    ['id', 'Int', 'PK, Auto Increment', 'Mã biến thể duy nhất', '101'],
    ['product_id', 'Int', 'FK -> products(id)', 'Thuộc sản phẩm gốc', '1 (iPhone 15 Pro Max)'],
    ['color', 'String', 'NOT NULL', 'Tên màu sắc sản phẩm', 'Titan Tự Nhiên'],
    ['ram', 'String', 'NOT NULL', 'Dung lượng RAM', '8GB'],
    ['rom', 'String', 'NOT NULL', 'Bộ nhớ trong', '256GB'],
    ['price', 'Decimal(12,0)', 'NOT NULL', 'Giá bán niêm yết của biến thể', '29,990,000 VNĐ'],
    ['stock', 'Int', 'DEFAULT 0, CHECK (>=0)', 'Số lượng tồn kho thực tế', '15'],
    ['sku', 'String', 'UNIQUE, NOT NULL', 'Mã quản lý kho hàng duy nhất', 'IP15PM-8-256-NAT']
  ],
  [1400, 1500, 1800, 2400, 2260]
);

doc += h3('2.2.3. Thiết kế API Endpoints Module Sản phẩm');
doc += caption('Bảng 2.6. Danh sách API Endpoints Module Sản phẩm & Biến thể');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả chức năng'],
  [
    ['GET', '/api/products', 'Public', 'Lấy danh sách sản phẩm có phân trang và bộ lọc (?keyword, ?brandId, ?minPrice, ?ram, ?page).'],
    ['GET', '/api/products/:idOrSlug', 'Public', 'Lấy chi tiết 1 sản phẩm kèm toàn bộ mảng variants, images, brand, category.'],
    ['POST', '/api/products', 'ADMIN', 'Tạo sản phẩm mới (tên, slug, mô tả, brandId, categoryId).'],
    ['PUT', '/api/products/:id', 'ADMIN', 'Cập nhật thông tin chung sản phẩm.'],
    ['DELETE', '/api/products/:id', 'ADMIN', 'Xóa sản phẩm và cascade xóa toàn bộ biến thể liên quan.'],
    ['POST', '/api/products/:id/variants', 'ADMIN', 'Thêm biến thể cấu hình mới cho sản phẩm { color, ram, rom, price, stock, sku }.'],
    ['PUT', '/api/products/:id/variants/:variantId', 'ADMIN', 'Cập nhật giá bán, số lượng tồn kho của biến thể.'],
    ['DELETE', '/api/products/:id/variants/:variantId', 'ADMIN', 'Xóa biến thể khỏi hệ thống.']
  ],
  [1000, 2800, 1400, 4160]
);

// MODULE 3
doc += h2('2.3. Module 3: Quản lý Giỏ hàng (Shopping Cart)');
doc += p('Giỏ hàng là cầu nối trung gian giữa quá trình khám phá sản phẩm và quy trình thanh toán. Để đảm bảo khách hàng có thể mua sắm trên nhiều thiết bị (Mobile, Desktop) mà không bị mất dữ liệu, giỏ hàng trong MobileStore được lưu trữ tập trung tại cơ sở dữ liệu trên máy chủ, liên kết trực tiếp với tài khoản người dùng.', { indent: true });

doc += h3('2.3.1. Phạm vi nghiệp vụ và Các ca sử dụng');
doc += bullet('UC-CART-01 (Thêm vào giỏ): Thêm sản phẩm theo chính xác biến thể (variantId) và số lượng mong muốn.');
doc += bullet('UC-CART-02 (Xem giỏ hàng): Hiển thị danh sách sản phẩm, hình ảnh, phân loại RAM/ROM, đơn giá và tổng tiền tạm tính.');
doc += bullet('UC-CART-03 (Cập nhật số lượng): Tăng / giảm số lượng sản phẩm, tự động kiểm tra với tồn kho còn lại của biến thể.');
doc += bullet('UC-CART-04 (Xóa mục giỏ hàng): Xóa bỏ 1 biến thể sản phẩm khỏi giỏ hàng.');
doc += bullet('UC-CART-05 (Làm trống giỏ hàng): Xóa toàn bộ sản phẩm sau khi đã tạo đơn hàng thành công.');

doc += caption('Bảng 2.7. Đặc tả ca sử dụng UC-CART-01 (Thêm vào giỏ hàng)');
doc += table(
  ['Mục đặc tả', 'Nội dung chi tiết'],
  [
    ['Tên ca sử dụng', 'UC-CART-01 — Thêm sản phẩm biến thể vào giỏ hàng'],
    ['Tác nhân (Actor)', 'Khách hàng (đã đăng nhập)'],
    ['Tiền điều kiện', 'Người dùng đã đăng nhập tài khoản; đã chọn biến thể còn hàng (stock > 0).'],
    ['Hậu điều kiện', 'Mặt hàng được ghi nhận vào bảng cart_items; huy hiệu số lượng trên giỏ hàng (Badge) tăng lên.'],
    ['Luồng sự kiện chính', '1. Khách hàng bấm nút "Thêm vào giỏ hàng" tại trang chi tiết sản phẩm.\n2. Client gửi request POST /api/cart/items với Body { variantId, quantity } kèm Bearer Token.\n3. Middleware authenticate xác thực người dùng và trích xuất userId.\n4. Service kiểm tra xem giỏ hàng của User đã tồn tại trong bảng carts chưa. Nếu chưa, tự động tạo mới cart.\n5. Service truy vấn bảng product_variants kiểm tra tồn kho của variantId:\n   - Nếu số lượng yêu cầu vượt quá tồn kho hiện tại -> ném lỗi 400 Bad Request ("Số lượng trong kho không đủ").\n6. Service kiểm tra xem variantId đã có trong cart_items của giỏ hàng này chưa:\n   - Nếu đã có: Cập nhật tăng số lượng (quantity = currentQuantity + newQuantity).\n   - Nếu chưa có: Tạo mới 1 dòng trong bảng cart_items.\n7. Hệ thống trả về đối tượng giỏ hàng chi tiết mới nhất.\n8. Client cập nhật state giỏ hàng toàn cục (Zustand) và hiển thị thông báo thành công.']
  ],
  [2200, 7160]
);

doc += h3('2.3.2. Thiết kế CSDL Module Giỏ hàng');
doc += caption('Bảng 2.8. Cấu trúc bảng carts và cart_items');
doc += table(
  ['Tên bảng', 'Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Mô tả ý nghĩa nghiệp vụ'],
  [
    ['carts', 'id', 'Int', 'PK, Auto Increment', 'Mã định danh giỏ hàng'],
    ['carts', 'user_id', 'Int', 'UNIQUE, FK -> users(id) ON DELETE CASCADE', 'Mỗi khách hàng có duy nhất 1 giỏ hàng hoạt động'],
    ['carts', 'created_at', 'DateTime', 'DEFAULT now()', 'Thời điểm tạo giỏ hàng'],
    ['cart_items', 'id', 'Int', 'PK, Auto Increment', 'Mã định danh dòng sản phẩm trong giỏ'],
    ['cart_items', 'cart_id', 'Int', 'FK -> carts(id) ON DELETE CASCADE', 'Thuộc giỏ hàng nào'],
    ['cart_items', 'variant_id', 'Int', 'FK -> product_variants(id)', 'Mã biến thể SKU được chọn mua'],
    ['cart_items', 'quantity', 'Int', 'DEFAULT 1, CHECK (quantity > 0)', 'Số lượng sản phẩm muốn mua'],
    ['cart_items', 'UNIQUE', '[cart_id, variant_id]', 'Ràng buộc duy nhất', 'Đảm bảo mỗi biến thể chỉ xuất hiện 1 dòng trong cùng 1 giỏ hàng']
  ],
  [1400, 1500, 1800, 2000, 2660]
);

doc += h3('2.3.3. Thiết kế API Endpoints Module Giỏ hàng');
doc += caption('Bảng 2.9. Danh sách API Endpoints Module Giỏ hàng');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả chức năng'],
  [
    ['GET', '/api/cart', 'Customer', 'Lấy thông tin giỏ hàng hiện tại kèm chi tiết từng sản phẩm và tổng tiền.'],
    ['POST', '/api/cart/items', 'Customer', 'Thêm biến thể vào giỏ hàng: Body { variantId, quantity }.'],
    ['PUT', '/api/cart/items/:itemId', 'Customer', 'Cập nhật số lượng của một mặt hàng trong giỏ: Body { quantity }.'],
    ['DELETE', '/api/cart/items/:itemId', 'Customer', 'Xóa bỏ 1 mặt hàng khỏi giỏ hàng.'],
    ['DELETE', '/api/cart', 'Customer', 'Xóa toàn bộ các mặt hàng trong giỏ hàng.']
  ],
  [1000, 2600, 1400, 4360]
);

// MODULE 4
doc += h2('2.4. Module 4: Quản lý Đặt hàng & Thanh toán đa cổng (Order & Payment)');
doc += p('Module Đặt hàng & Thanh toán là nghiệp vụ sinh doanh thu trọng tâm của hệ thống. Module chịu trách nhiệm bảo toàn tính đúng đắn dữ liệu giá (Price Snapshot), điều chỉnh tồn kho theo thời gian thực và tích hợp linh hoạt 4 phương thức thanh toán phổ biến hiện nay: COD, VNPay, MoMo và SePay (quét mã QR chuyển khoản ngân hàng tự động).', { indent: true });

doc += h3('2.4.1. Quy trình Đặt hàng và Vòng đời đơn hàng');
doc += bullet('Bước 1 (Chọn địa chỉ & Phương thức thanh toán): Khách hàng chọn địa chỉ nhận hàng từ sổ địa chỉ và chọn 1 trong 4 hình thức thanh toán.');
doc += bullet('Bước 2 (Kiểm tra tồn kho & Transaction): Backend thực hiện Transaction: Kiểm tra lại tồn kho từng mặt hàng; trừ tồn kho stock trong bảng product_variants; tạo bản ghi orders; tạo các bản ghi order_items lưu giá tại thời điểm mua (price_snapshot); làm trống giỏ hàng.');
doc += bullet('Bước 3 (Điều hướng thanh toán): Nếu là COD -> Đơn ở trạng thái PENDING chờ Admin xác nhận. Nếu là VNPay/MoMo -> Tạo URL thanh toán và chuyển hướng khách sang cổng thanh toán. Nếu là SePay -> Tạo mã QR VietQR kèm nội dung chuyển khoản để hiển thị trên màn hình.');
doc += bullet('Bước 4 (Tiếp nhận Webhook / IPN): Cổng thanh toán hoặc SePay gọi Webhook về Backend -> Backend xác thực chữ ký số -> Cập nhật trạng thái đơn hàng sang PAID.');

doc += img('rIdImg3', 'ActivityDatHang');
doc += caption('Hình 2.2. Sơ đồ Activity Diagram luồng Đặt hàng và Thanh toán trực tuyến');

doc += caption('Bảng 2.10. Vòng đời 7 trạng thái đơn hàng (OrderStatus)');
doc += table(
  ['Mã trạng thái', 'Tên trạng thái hiển thị', 'Ý nghĩa nghiệp vụ trong hệ thống'],
  [
    ['PENDING', 'Chờ thanh toán / Chờ duyệt', 'Đơn hàng vừa được khởi tạo, khách chưa thanh toán trực tuyến hoặc đơn COD đang chờ Admin duyệt.'],
    ['PAID', 'Đã thanh toán', 'Khách hàng đã thanh toán thành công qua cổng thanh toán trực tuyến (VNPay/MoMo/SePay Webhook xác nhận).'],
    ['PROCESSING', 'Đang xử lý / Đóng gói', 'Nhân viên kho đang tiến hành kiểm tra hàng và đóng gói sản phẩm.'],
    ['SHIPPING', 'Đang giao hàng', 'Đơn hàng đã được bàn giao cho đơn vị vận chuyển.'],
    ['DELIVERED', 'Đã giao thành công', 'Khách hàng đã nhận được hàng và hoàn tất giao dịch.'],
    ['CANCELLED', 'Đã hủy', 'Đơn hàng bị hủy bởi khách hàng hoặc do quá thời hạn thanh toán mà chưa nhận được tiền.'],
    ['REFUNDED', 'Đã hoàn tiền', 'Admin đã hoàn trả lại tiền cho khách hàng đối với đơn đã thanh toán trước đó nhưng bị hủy.']
  ],
  [1600, 2500, 5260]
);

doc += h3('2.4.2. Thiết kế CSDL Module Đơn hàng và Thanh toán');
doc += caption('Bảng 2.11. Cấu trúc bảng orders, order_items và payments');
doc += table(
  ['Tên bảng', 'Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Mô tả ý nghĩa nghiệp vụ'],
  [
    ['orders', 'id', 'Int', 'PK, Auto Increment', 'Mã số đơn hàng'],
    ['orders', 'user_id', 'Int', 'FK -> users(id)', 'Khách hàng đặt đơn'],
    ['orders', 'address_id', 'Int', 'FK -> addresses(id)', 'Địa chỉ giao hàng đã chọn'],
    ['orders', 'status', 'Enum(OrderStatus)', 'DEFAULT "PENDING"', 'Trạng thái hiện tại của đơn hàng'],
    ['orders', 'total_amount', 'Decimal(12,0)', 'NOT NULL', 'Tổng giá trị đơn hàng (VNĐ)'],
    ['orders', 'payment_method', 'String', 'NOT NULL', 'Phương thức thanh toán ("COD", "VNPAY", "MOMO", "SEPAY")'],
    ['orders', 'note', 'String', 'NULLABLE', 'Ghi chú của khách hàng khi giao hàng'],
    ['orders', 'created_at', 'DateTime', 'DEFAULT now()', 'Thời điểm đặt hàng'],
    ['order_items', 'id', 'Int', 'PK, Auto Increment', 'Mã định danh dòng chi tiết đơn hàng'],
    ['order_items', 'order_id', 'Int', 'FK -> orders(id) ON DELETE CASCADE', 'Mã đơn hàng cha'],
    ['order_items', 'variant_id', 'Int', 'FK -> product_variants(id)', 'Mã biến thể SKU đã mua'],
    ['order_items', 'quantity', 'Int', 'NOT NULL', 'Số lượng mua'],
    ['order_items', 'price_snapshot', 'Decimal(12,0)', 'NOT NULL', 'Giá bán tại khoảnh khắc đặt hàng (bảo toàn lịch sử giá)'],
    ['payments', 'id', 'Int', 'PK, Auto Increment', 'Mã giao dịch thanh toán nội bộ'],
    ['payments', 'order_id', 'Int', 'UNIQUE, FK -> orders(id)', 'Đơn hàng được thanh toán'],
    ['payments', 'gateway', 'String', 'NOT NULL', 'Tên cổng: "vnpay", "momo", "sepay"'],
    ['payments', 'transaction_id', 'String', 'NULLABLE', 'Mã giao dịch do cổng thanh toán trả về'],
    ['payments', 'amount', 'Decimal(12,0)', 'NOT NULL', 'Số tiền thanh toán thực tế'],
    ['payments', 'status', 'Enum(PaymentStatus)', 'DEFAULT "PENDING"', 'Trạng thái thanh toán (PENDING, SUCCESS, FAILED, REFUNDED)']
  ],
  [1400, 1500, 1800, 2000, 2660]
);

doc += h3('2.4.3. Thiết kế API Endpoints Module Đơn hàng');
doc += caption('Bảng 2.12. Danh sách API Endpoints Module Đơn hàng & Thanh toán');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả chức năng'],
  [
    ['POST', '/api/orders', 'Customer', 'Tạo đơn hàng mới: Body { addressId, paymentMethod, note }.'],
    ['GET', '/api/orders/my', 'Customer', 'Lấy danh sách lịch sử đơn hàng của cá nhân kèm trạng thái.'],
    ['GET', '/api/orders/:id', 'Customer/Admin', 'Xem chi tiết đơn hàng kèm danh sách sản phẩm, địa chỉ, thanh toán.'],
    ['GET', '/api/orders', 'ADMIN', 'Lấy danh sách tất cả đơn hàng trong hệ thống có phân trang và bộ lọc trạng thái.'],
    ['PATCH', '/api/orders/:id/status', 'ADMIN', 'Cập nhật trạng thái đơn hàng: Body { status: "SHIPPING" }.'],
    ['POST', '/api/orders/webhook/vnpay', 'Public (Webhook)', 'Tiếp nhận kết quả IPN từ VNPay, xác thực HMAC-SHA512.'],
    ['POST', '/api/orders/webhook/momo', 'Public (Webhook)', 'Tiếp nhận IPN từ Ví MoMo, xác thực chữ ký số.'],
    ['POST', '/api/orders/webhook/sepay', 'Public (Webhook)', 'Tiếp nhận webhook biến động số dư ngân hàng từ SePay, tự động duyệt đơn.']
  ],
  [1000, 2600, 1600, 4160]
);

// MODULE 5
doc += h2('2.5. Module 5: Đánh giá & Bình luận sản phẩm (Product Review)');
doc += p('Đánh giá sản phẩm là tính năng quan trọng trong các nền tảng thương mại điện tử giúp tăng mức độ uy tín của thương hiệu và cung cấp thông tin khách quan cho người mua tiếp theo.', { indent: true });

doc += h3('2.5.1. Phạm vi nghiệp vụ và Các ca sử dụng');
doc += bullet('UC-REV-01 (Xem đánh giá): Khách xem danh sách bình luận, số sao chấm và điểm đánh giá trung bình của sản phẩm.');
doc += bullet('UC-REV-02 (Gửi đánh giá): Người dùng đã đăng nhập đánh giá điểm sao từ 1 đến 5 và để lại cảm nhận về sản phẩm.');
doc += bullet('UC-REV-03 (Quản duyệt bình luận - Admin): Admin có quyền ẩn hoặc hiển thị lại các bình luận vi phạm tiêu chuẩn.');

doc += caption('Bảng 2.13. Cấu trúc bảng reviews');
doc += table(
  ['Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Mô tả ý nghĩa nghiệp vụ'],
  [
    ['id', 'Int', 'PK, Auto Increment', 'Mã định danh đánh giá'],
    ['user_id', 'Int', 'FK -> users(id)', 'Người dùng thực hiện đánh giá'],
    ['product_id', 'Int', 'FK -> products(id) ON DELETE CASCADE', 'Sản phẩm được đánh giá'],
    ['rating', 'Int', 'CHECK (rating >= 1 AND rating <= 5)', 'Điểm số đánh giá từ 1 đến 5 sao'],
    ['comment', 'String', 'NULLABLE', 'Nội dung nhận xét chi tiết của khách hàng'],
    ['is_visible', 'Boolean', 'DEFAULT true', 'Cờ hiển thị (Admin có thể set false nếu có nội dung tiêu cực, spam)'],
    ['created_at', 'DateTime', 'DEFAULT now()', 'Thời điểm gửi đánh giá'],
    ['UNIQUE', '[user_id, product_id]', 'Ràng buộc duy nhất', 'Mỗi người dùng chỉ được đánh giá tối đa 1 lần cho mỗi sản phẩm']
  ],
  [1500, 1800, 2600, 3460]
);

doc += h3('2.5.2. Thiết kế API Endpoints Module Đánh giá');
doc += caption('Bảng 2.14. Danh sách API Endpoints Module Đánh giá');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả chức năng'],
  [
    ['GET', '/api/products/:productId/reviews', 'Public', 'Lấy danh sách đánh giá của sản phẩm (chỉ lấy is_visible = true).'],
    ['POST', '/api/products/:productId/reviews', 'Customer', 'Gửi đánh giá mới: Body { rating, comment }.'],
    ['PATCH', '/api/reviews/:reviewId/visibility', 'ADMIN', 'Admin duyệt / ẩn / hiện một đánh giá: Body { isVisible: boolean }.']
  ],
  [1000, 3000, 1500, 3860]
);

// MODULE 6
doc += h2('2.6. Module 6: Quản trị & Thống kê Doanh thu (Admin Dashboard & Analytics)');
doc += p('Module Dashboard đóng vai trò hỗ trợ ra quyết định kinh doanh cho chủ cửa hàng và ban quản lý. Hệ thống tổng hợp dữ liệu giao dịch theo thời gian thực để trực quan hóa thành các chỉ số KPI và biểu đồ trực quan.', { indent: true });

doc += h3('2.6.1. Các chỉ số thống kê nghiệp vụ');
doc += bullet('Chỉ số KPI Cards: Tổng doanh thu thực tế lũy kế (chỉ tính trên các đơn hàng PAID và DELIVERED), Tổng số lượng đơn hàng, Tổng số khách hàng đăng ký, Số lượng sản phẩm đang có.');
doc += bullet('Biểu đồ doanh thu 12 tháng: Trực quan hóa doanh số thu được theo từng tháng trong năm giúp nhận diện chu kỳ mua sắm cao điểm.');
doc += bullet('Cơ cấu trạng thái đơn hàng: Biểu đồ hình tròn phân bố tỷ lệ đơn hàng (Chờ thanh toán, Đã thanh toán, Đang giao, Đã giao, Đã hủy).');
doc += bullet('Bảng xếp hạng Top 10 sản phẩm bán chạy: Danh sách các dòng máy có lượng tiêu thụ lớn nhất kèm số tiền thu về.');

doc += h3('2.6.2. Thiết kế Kỹ thuật Truy vấn Tổng hợp (SQL Aggregations)');
doc += p('Để đảm bảo tốc độ phản hồi nhanh khi cơ sở dữ liệu lớn, các dịch vụ trong admin.service.js sử dụng các câu truy vấn tổng hợp SQL tối ưu:', { indent: true });
doc += bullet('Truy vấn Doanh thu theo tháng: GROUP BY EXTRACT(MONTH FROM created_at) kết hợp SUM(total_amount) với điều kiện status IN ("PAID", "DELIVERED").');
doc += bullet('Truy vấn Top sản phẩm: JOIN giữa order_items, product_variants và products, thực hiện GROUP BY product_id, SUM(quantity) ORDER BY total_sold DESC LIMIT 10.');

doc += h3('2.6.3. Thiết kế API Endpoints Module Thống kê');
doc += caption('Bảng 2.15. Danh sách API Endpoints Module Quản trị & Thống kê');
doc += table(
  ['Method', 'Endpoint URI', 'Quyền hạn', 'Mô tả chức năng'],
  [
    ['GET', '/api/admin/dashboard', 'ADMIN', 'Lấy các chỉ số tổng hợp KPI (Tổng doanh thu, đơn hàng, khách hàng, sản phẩm).'],
    ['GET', '/api/admin/revenue?year=2026', 'ADMIN', 'Dữ liệu doanh thu và số lượng đơn hàng chia theo 12 tháng của năm chỉ định.'],
    ['GET', '/api/admin/top-products?limit=10', 'ADMIN', 'Danh sách top 10 sản phẩm bán chạy nhất kèm số lượng đã bán.'],
    ['GET', '/api/admin/order-stats', 'ADMIN', 'Số lượng đơn hàng phân bố theo từng trạng thái (PENDING, PAID, SHIPPING...).']
  ],
  [1000, 2700, 1500, 4160]
);

// CHƯƠNG 3
doc += h1('CHƯƠNG 3. CƠ SỞ DỮ LIỆU TỔNG THỂ VÀ MA TRẬN TRUY VẾT');

doc += h2('3.1. Sơ đồ Quan hệ Thực thể tổng quát (ERD 15 Bảng)');
doc += p('Cơ sở dữ liệu của MobileStore được thiết kế ở dạng chuẩn 3 (3NF), gồm 15 bảng quan hệ chặt chẽ với nhau:', { indent: true });

doc += img('rIdImg5', 'ERDDiagram', 5800000, 4000000);
doc += caption('Hình 3.1. Sơ đồ Quan hệ Thực thể (ERD) toàn hệ thống MobileStore');

doc += h2('3.2. Ma trận Phân quyền theo vai trò (RBAC Matrix)');
doc += caption('Bảng 3.1. Ma trận phân quyền theo vai trò trong hệ thống');
doc += table(
  ['Nhóm chức năng nghiệp vụ', 'Khách vãng lai (Guest)', 'Khách hàng (Customer)', 'Quản trị viên (Admin)'],
  [
    ['Đăng ký / Đăng nhập / Quên mật khẩu', 'Cho phép', 'Cho phép', 'Cho phép'],
    ['Xem danh mục, hãng, tìm kiếm sản phẩm', 'Cho phép', 'Cho phép', 'Cho phép'],
    ['Xem chi tiết và chọn biến thể SKU', 'Cho phép', 'Cho phép', 'Cho phép'],
    ['Thêm sản phẩm vào giỏ hàng', 'Yêu cầu đăng nhập', 'Cho phép', 'Cho phép'],
    ['Tạo đơn hàng & Thanh toán trực tuyến', 'Yêu cầu đăng nhập', 'Cho phép', 'Cho phép'],
    ['Theo dõi lịch sử đơn hàng cá nhân', 'Không', 'Chỉ xem đơn của mình', 'Xem toàn bộ đơn hệ thống'],
    ['Gửi đánh giá và bình luận sản phẩm', 'Không', 'Cho phép', 'Cho phép'],
    ['Quản lý sản phẩm, danh mục, biến thể', 'Không', 'Không', 'Toàn quyền (Thêm, Sửa, Xóa)'],
    ['Cập nhật trạng thái vận chuyển đơn', 'Không', 'Không', 'Toàn quyền cập nhật'],
    ['Kiểm duyệt đánh giá (Ẩn / Hiện)', 'Không', 'Không', 'Toàn quyền'],
    ['Xem báo cáo thống kê Dashboard', 'Không', 'Không', 'Toàn quyền']
  ],
  [3360, 2000, 2000, 2000]
);

doc += h2('3.3. Ma trận Truy vết Yêu cầu (Traceability Matrix)');
doc += caption('Bảng 3.2. Ma trận liên kết giữa Module, Ca sử dụng, Bảng CSDL và API phụ trách');
doc += table(
  ['Mã Module', 'Tên Module', 'Use Cases chính', 'Bảng CSDL liên quan', 'API Endpoints tiêu biểu'],
  [
    ['MOD-01', 'Xác thực & Phân quyền', 'Đăng ký, Đăng nhập, Làm mới token, Sổ địa chỉ', 'users, refresh_tokens, addresses', 'POST /api/auth/login\nPOST /api/auth/register\nPOST /api/auth/refresh-token'],
    ['MOD-02', 'Sản phẩm & Biến thể', 'Lọc đa chiều, Chọn RAM/ROM, Quản lý SKU, Tồn kho', 'brands, categories, products, product_variants, product_images', 'GET /api/products\nGET /api/products/:slug\nPOST /api/products/:id/variants'],
    ['MOD-03', 'Quản lý Giỏ hàng', 'Thêm biến thể, Kiểm tra tồn kho, Sửa số lượng', 'carts, cart_items', 'GET /api/cart\nPOST /api/cart/items\nPUT /api/cart/items/:id'],
    ['MOD-04', 'Đặt hàng & Thanh toán', 'Snapshot giá, Trừ tồn kho, VNPay, MoMo, SePay, Webhook', 'orders, order_items, payments', 'POST /api/orders\nGET /api/orders/my\nPOST /api/orders/webhook/vnpay'],
    ['MOD-05', 'Đánh giá sản phẩm', 'Chấm 1-5 sao, Nhận xét, Duyệt ẩn/hiện bình luận', 'reviews', 'GET /api/products/:id/reviews\nPOST /api/products/:id/reviews'],
    ['MOD-06', 'Thống kê & Quản trị', 'KPI Cards, Doanh thu 12 tháng, Top bán chạy', 'orders, order_items, products, users', 'GET /api/admin/dashboard\nGET /api/admin/revenue\nGET /api/admin/top-products']
  ],
  [900, 1500, 2100, 2200, 2660]
);

// KẾT LUẬN
doc += h1('KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN');
doc += p('Bản báo cáo đã trình bày một cách toàn diện và chi tiết việc phân tích thiết kế cho toàn bộ 6 module cốt lõi trong hệ sinh thái ứng dụng MobileStore. Các module được phân tách nhiệm vụ rõ ràng (Separation of Concerns), tuân thủ chặt chẽ các mẫu thiết kế hướng dịch vụ (Service-Oriented Design), đảm bảo tính toàn vẹn dữ liệu giao dịch và tối ưu hóa trải nghiệm tương tác của người dùng.', { indent: true });
doc += p('Hướng phát triển tiếp theo của dự án trong các tuần tới bao gồm:', { indent: true });
doc += bullet('Hoàn thiện kiểm thử tự động (Unit Test / Integration Test) cho các luồng xử lý Webhook thanh toán.');
doc += bullet('Tối ưu hóa hiệu năng tải trang bằng cơ chế Lazy Loading hình ảnh và Caching Redis cho danh mục sản phẩm.');
doc += bullet('Triển khai hệ thống thông báo đẩy thời gian thực (Realtime Notifications qua WebSockets/Socket.IO) khi đơn hàng chuyển đổi trạng thái.');

doc += `</w:body></w:document>`;

// Write generated document.xml
fs.writeFileSync(path.join(BUILD_DIR, 'word/document.xml'), doc, 'utf8');
console.log('document.xml written successfully!');

// Re-pack into output docx
console.log('Compressing into final docx...');
if (fs.existsSync(OUTPUT_DOCX)) {
  fs.unlinkSync(OUTPUT_DOCX);
}
execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${BUILD_DIR}', '${OUTPUT_DOCX}')"`);

console.log('Generated successfully at: ' + OUTPUT_DOCX);

// Cleanup
fs.rmSync(BUILD_DIR, { recursive: true, force: true });
console.log('Build directory cleaned up.');
