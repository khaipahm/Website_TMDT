// Generate complete Word report matching the Thang Long University template
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BUILD_DIR = path.resolve('docs/build_tl_docx');
const TEMPLATE_DOCX = path.resolve('docs/Chuong2_BaoCao_Lan2.docx');
const OUTPUT_DOCX = path.resolve('docs/BaoCao_PhanTich_ThietKe_Module_ChuanThangLong.docx');

if (fs.existsSync(BUILD_DIR)) {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}
fs.mkdirSync(BUILD_DIR, { recursive: true });

console.log('Extracting template...');
execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${TEMPLATE_DOCX}', '${BUILD_DIR}')"`);

function escapeXml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function p(text, options = {}) {
  const { bold, italic, align = 'both', size = 26, before = 0, after = 100, indent = false } = options;
  let pPr = `<w:pPr><w:spacing w:line="360" w:lineRule="auto" w:before="${before}" w:after="${after}"/><w:jc w:val="${align}"/>`;
  if (indent) pPr += `<w:ind w:firstLine="720"/>`;
  pPr += `</w:pPr>`;
  let rPr = `<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`;
  if (bold) rPr += `<w:b/><w:bCs/>`;
  if (italic) rPr += `<w:i/><w:iCs/>`;
  rPr += `</w:rPr>`;
  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h1(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading1"/><w:spacing w:before="360" w:after="160"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/><w:color w:val="C00000"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h2(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:spacing w:before="240" w:after="100"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="28"/><w:szCs w:val="28"/><w:color w:val="1F4E78"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function h3(text) {
  return `<w:p><w:pPr><w:pStyle w:val="Heading3"/><w:spacing w:before="180" w:after="80"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="26"/><w:szCs w:val="26"/><w:color w:val="2E75B6"/></w:rPr><w:t>${escapeXml(text)}</w:t></w:r></w:p>`;
}

function caption(text) {
  return p(text, { italic: true, align: 'center', size: 22, before: 60, after: 120 });
}

function bullet(text) {
  return `<w:p><w:pPr><w:spacing w:line="360" w:lineRule="auto" w:before="0" w:after="60"/><w:ind w:left="720" w:hanging="360"/><w:jc w:val="both"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(text)}</w:t></w:r></w:p>`;
}

function img(rId, name, cx = 5800000, cy = 3600000) {
  return `<w:p><w:pPr><w:spacing w:before="120" w:after="60"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${Math.floor(Math.random()*1000000)}" name="${escapeXml(name)}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="${escapeXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

function table(headers, rows, widths = []) {
  let xml = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr>`;

  xml += `<w:tr><w:trPr><w:tblHeader/><w:shd w:val="clear" w:color="auto" w:fill="E7E6E6"/></w:trPr>`;
  headers.forEach((h, idx) => {
    const w = widths[idx] ? `<w:tcW w:w="${widths[idx]}" w:type="dxa"/>` : `<w:tcW w:w="0" w:type="auto"/>`;
    xml += `<w:tc><w:tcPr>${w}</w:tcPr><w:p><w:pPr><w:spacing w:before="60" w:after="60"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:b/><w:bCs/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(h)}</w:t></w:r></w:p></w:tc>`;
  });
  xml += `</w:tr>`;

  rows.forEach((row, rIdx) => {
    xml += `<w:tr>`;
    row.forEach((cell, cIdx) => {
      const w = widths[cIdx] ? `<w:tcW w:w="${widths[cIdx]}" w:type="dxa"/>` : `<w:tcW w:w="0" w:type="auto"/>`;
      xml += `<w:tc><w:tcPr>${w}</w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(cell)}</w:t></w:r></w:p></w:tc>`;
    });
    xml += `</w:tr>`;
  });

  xml += `</w:tbl>`;
  return xml;
}

// Bảng đặc tả Use Case chuẩn form ĐH Thăng Long
function useCaseSpecTable(ucId, ucName, complexity, desc, actor, preCond, postCond, mainFlow, exceptionFlow, uiDesc) {
  let xml = `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:color="000000"/><w:left w:val="single" w:sz="6" w:color="000000"/><w:bottom w:val="single" w:sz="6" w:color="000000"/><w:right w:val="single" w:sz="6" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:color="000000"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr>`;

  // Row 1: Header Use Case
  xml += `<w:tr><w:trPr><w:shd w:val="clear" w:color="auto" w:fill="D9E1F2"/></w:trPr>`;
  xml += `<w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(ucId)}</w:t></w:r></w:p></w:tc>`;
  xml += `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(ucName)}</w:t></w:r></w:p></w:tc>`;
  xml += `<w:tc><w:tcPr><w:tcW w:w="2660" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Độ phức tạp: ${escapeXml(complexity)}</w:t></w:r></w:p></w:tc>`;
  xml += `</w:tr>`;

  // Row 2: Mô tả
  xml += `<w:tr><w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Mô tả</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:gridSpan w:val="2"/><w:tcW w:w="7160" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(desc)}</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 3: Tác nhân
  xml += `<w:tr><w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Tác nhân</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:gridSpan w:val="2"/><w:tcW w:w="7160" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(actor)}</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 4: Tiền điều kiện
  xml += `<w:tr><w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Tiền điều kiện</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:gridSpan w:val="2"/><w:tcW w:w="7160" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(preCond)}</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 5: Hậu điều kiện
  xml += `<w:tr><w:tc><w:tcPr><w:tcW w:w="2200" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Hậu điều kiện</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:gridSpan w:val="2"/><w:tcW w:w="7160" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(postCond)}</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 6: Section Header - Đặc tả chức năng
  xml += `<w:tr><w:trPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:trPr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Đặc tả chức năng</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 7: Section Header - Luồng sự kiện chính
  xml += `<w:tr><w:trPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:trPr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Luồng sự kiện chính</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 8: Nội dung luồng sự kiện chính
  xml += `<w:tr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr>`;
  mainFlow.forEach(step => {
    xml += `<w:p><w:pPr><w:spacing w:line="300" w:lineRule="auto" w:before="30" w:after="30"/></w:pPr><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(step)}</w:t></w:r></w:p>`;
  });
  xml += `</w:tc></w:tr>`;

  // Row 9: Section Header - Luồng sự kiện phát sinh
  xml += `<w:tr><w:trPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:trPr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Luồng sự kiện phát sinh (Ngoại lệ)</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 10: Nội dung luồng phát sinh
  xml += `<w:tr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr>`;
  exceptionFlow.forEach(ex => {
    xml += `<w:p><w:pPr><w:spacing w:line="300" w:lineRule="auto" w:before="30" w:after="30"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(ex)}</w:t></w:r></w:p>`;
  });
  xml += `</w:tc></w:tr>`;

  // Row 11: Section Header - Giao diện minh hoạ
  xml += `<w:tr><w:trPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:trPr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr><w:t>Giao diện minh hoạ &amp; phản hồi màn hình</w:t></w:r></w:p></w:tc></w:tr>`;

  // Row 12: Mô tả giao diện
  xml += `<w:tr><w:tc><w:tcPr><w:gridSpan w:val="3"/><w:tcW w:w="9360" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:line="300" w:lineRule="auto" w:before="40" w:after="40"/></w:pPr><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>${escapeXml(uiDesc)}</w:t></w:r></w:p></w:tc></w:tr>`;

  xml += `</w:tbl>`;
  return xml;
}

console.log('Generating document.xml conforming to Thang Long University format...');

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

// BÌA THEO ĐÚNG MẪU ĐH THĂNG LONG
doc += p('BỘ GIÁO DỤC VÀ ĐÀO TẠO', { bold: true, align: 'center', size: 28, before: 100, after: 60 });
doc += p('TRƯỜNG ĐẠI HỌC THĂNG LONG', { bold: true, align: 'center', size: 30, before: 60, after: 200 });
doc += p('CHUYÊN ĐỀ TỐT NGHIỆP / BÀI TẬP LỚN CÔNG NGHỆ PHẦN MỀM', { bold: true, align: 'center', size: 26, before: 100, after: 100 });
doc += p('ĐỀ TÀI: WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN ĐIỆN THOẠI DI ĐỘNG (MOBILESTORE)', { bold: true, align: 'center', size: 32, before: 100, after: 300 });
doc += p('NGÀNH: CÔNG NGHỆ THÔNG TIN', { bold: true, align: 'center', size: 26, before: 100, after: 600 });

// CHƯƠNG 3 THEO FORM MẪU
doc += h1('CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG');

doc += h2('3.1. Phân tích yêu cầu hệ thống');
doc += h3('3.1.1. Tác nhân của hệ thống');
doc += caption('Bảng 3.1. Bảng các tác nhân của hệ thống MobileStore');
doc += table(
  ['STT', 'Tác nhân', 'Mô tả vai trò trong hệ thống'],
  [
    ['1', 'Khách vãng lai (Guest)', 'Người dùng chưa đăng ký hoặc chưa đăng nhập vào hệ thống; có thể xem danh mục, tìm kiếm, lọc sản phẩm theo cấu hình và đăng ký tài khoản.'],
    ['2', 'Khách hàng (Customer)', 'Người dùng đã đăng ký và đăng nhập vào hệ thống; có thể quản lý giỏ hàng, đặt hàng trực tuyến, thanh toán qua cổng VNPay/MoMo/SePay, theo dõi trạng thái đơn hàng và gửi đánh giá sản phẩm.'],
    ['3', 'Quản trị viên (Admin)', 'Người có quyền quản trị tối cao, chịu trách nhiệm quản lý danh mục, sản phẩm, đa biến thể RAM/ROM/màu sắc, duyệt đơn hàng, kiểm duyệt đánh giá và theo dõi doanh thu hệ thống.']
  ],
  [800, 2600, 5960]
);

doc += h3('3.1.2. Yêu cầu chức năng');
doc += p('Nhóm A. Tài khoản và xác thực');
doc += caption('Bảng 3.2. Bảng yêu cầu chức năng về tài khoản và xác thực');
doc += table(
  ['Mã', 'Nội dung yêu cầu chức năng', 'Tác nhân'],
  [
    ['FR-A01', 'Đăng ký tài khoản mới bằng họ tên, email, mật khẩu, số điện thoại; kiểm tra email duy nhất, mật khẩu tối thiểu 6 ký tự, mã hóa bcrypt.', 'Khách vãng lai'],
    ['FR-A02', 'Đăng nhập hệ thống, cấp cặp thẻ xác thực Access Token (15 phút) và Refresh Token (7 ngày) lưu trong database.', 'Khách, Quản trị'],
    ['FR-A03', 'Tự động làm mới phiên đăng nhập (Silent Refresh Token) qua Axios Interceptor.', 'Hệ thống'],
    ['FR-A04', 'Xem và cập nhật thông tin hồ sơ cá nhân, quản lý sổ địa chỉ giao hàng nhận hàng.', 'Khách hàng'],
    ['FR-A05', 'Đăng xuất hệ thống và thu hồi Refresh Token trong cơ sở dữ liệu.', 'Khách, Quản trị']
  ],
  [1200, 6360, 1800]
);

doc += p('Nhóm B. Danh mục và Sản phẩm biến thể');
doc += caption('Bảng 3.3. Bảng yêu cầu chức năng về xem và lọc sản phẩm');
doc += table(
  ['Mã', 'Nội dung yêu cầu chức năng', 'Tác nhân'],
  [
    ['FR-B01', 'Xem danh sách sản phẩm, tìm kiếm theo từ khóa tên máy, lọc theo Hãng (Apple, Samsung, Xiaomi), theo khoảng giá, dung lượng RAM và ROM.', 'Khách vãng lai, Khách hàng'],
    ['FR-B02', 'Xem chi tiết sản phẩm: mô tả, album ảnh Cloudinary, chuyển đổi chọn biến thể (Màu x RAM x ROM) cập nhật giá tiền và tồn kho tương ứng.', 'Khách vãng lai, Khách hàng'],
    ['FR-B03', 'Quản lý sản phẩm (Admin): Thêm, sửa, xóa sản phẩm chính và quản lý hình ảnh hiển thị.', 'Quản trị viên'],
    ['FR-B04', 'Quản lý biến thể SKU (Admin): Thêm mới biến thể cấu hình, cập nhật giá bán niêm yết và điều chỉnh số lượng tồn kho (stock).', 'Quản trị viên']
  ],
  [1200, 6360, 1800]
);

doc += p('Nhóm C. Giỏ hàng và Mua sắm');
doc += caption('Bảng 3.4. Bảng yêu cầu chức năng về giỏ hàng');
doc += table(
  ['Mã', 'Nội dung yêu cầu chức năng', 'Tác nhân'],
  [
    ['FR-C01', 'Thêm sản phẩm vào giỏ hàng theo đúng biến thể cấu hình đã chọn (variant_id) và số lượng mua.', 'Khách hàng'],
    ['FR-C02', 'Xem chi tiết giỏ hàng, điều chỉnh tăng giảm số lượng mua có kiểm tra tồn kho, xóa sản phẩm khỏi giỏ.', 'Khách hàng'],
    ['FR-C03', 'Đồng bộ giỏ hàng với cơ sở dữ liệu trên máy chủ, lưu giữ giỏ hàng khi đổi thiết bị.', 'Hệ thống']
  ],
  [1200, 6360, 1800]
);

doc += p('Nhóm D. Đặt hàng và Thanh toán');
doc += caption('Bảng 3.5. Bảng yêu cầu chức năng về đặt hàng và thanh toán');
doc += table(
  ['Mã', 'Nội dung yêu cầu chức năng', 'Tác nhân'],
  [
    ['FR-D01', 'Chọn địa chỉ nhận hàng từ sổ địa chỉ có sẵn hoặc tạo mới địa chỉ giao hàng tại trang Checkout.', 'Khách hàng'],
    ['FR-D02', 'Lựa chọn phương thức thanh toán: COD, Cổng VNPay, Ví MoMo, hoặc SePay quét mã QR chuyển khoản.', 'Khách hàng'],
    ['FR-D03', 'Thực hiện Transaction tạo đơn hàng: Kiểm tra tồn kho, trừ tồn kho (stock), lưu snapshot giá bán tại thời điểm đặt hàng, làm trống giỏ hàng.', 'Hệ thống'],
    ['FR-D04', 'Tiếp nhận Webhook / IPN bất đồng bộ từ cổng thanh toán, xác thực chữ ký bảo mật và cập nhật trạng thái đơn sang PAID.', 'Hệ thống, Cổng thanh toán'],
    ['FR-D05', 'Theo dõi lịch sử đơn hàng cá nhân, kiểm tra tiến độ giao hàng và chi tiết sản phẩm đã mua.', 'Khách hàng'],
    ['FR-D06', 'Quản trị viên xem danh sách toàn bộ đơn hàng, lọc theo trạng thái và cập nhật trạng thái vận chuyển (PROCESSING, SHIPPING, DELIVERED).', 'Quản trị viên']
  ],
  [1200, 6360, 1800]
);

doc += p('Nhóm E. Đánh giá và Thống kê quản trị');
doc += caption('Bảng 3.6. Bảng yêu cầu chức năng về đánh giá và thống kê');
doc += table(
  ['Mã', 'Nội dung yêu cầu chức năng', 'Tác nhân'],
  [
    ['FR-E01', 'Gửi đánh giá chấm điểm từ 1 đến 5 sao và nhận xét cho sản phẩm (mỗi khách hàng chỉ gửi 1 đánh giá / sản phẩm).', 'Khách hàng'],
    ['FR-E02', 'Xem điểm đánh giá trung bình và các nhận xét đã được duyệt hiển thị tại trang chi tiết sản phẩm.', 'Khách vãng lai, Khách hàng'],
    ['FR-E03', 'Quản trị viên duyệt ẩn / hiện bình luận vi phạm tiêu chuẩn cộng đồng.', 'Quản trị viên'],
    ['FR-E04', 'Xem báo cáo Dashboard tổng quan: Doanh thu thực tế, biểu đồ doanh thu 12 tháng, cơ cấu trạng thái đơn và Top sản phẩm bán chạy.', 'Quản trị viên']
  ],
  [1200, 6360, 1800]
);

doc += h3('3.1.3. Yêu cầu phi chức năng');
doc += caption('Bảng 3.7. Bảng yêu cầu phi chức năng của hệ thống MobileStore');
doc += table(
  ['Mã', 'Nhóm yêu cầu', 'Nội dung yêu cầu kỹ thuật', 'Cách kiểm chứng thực tế'],
  [
    ['NFR-01', 'Bảo mật', 'Mật khẩu người dùng được băm 1 chiều bằng thuật toán Bcrypt (10 salt rounds) trước khi lưu CSDL.', 'Kiểm tra cột password_hash trong bảng users trên PostgreSQL, chỉ lưu chuỗi băm dạng $2a$10$...'],
    ['NFR-02', 'Bảo mật', 'Xác thực API bằng JWT Bearer Token có thời hạn ngắn (15m); Refresh Token thu hồi được trong DB khi đăng xuất.', 'Kiểm tra bảng refresh_tokens bị xóa bản ghi tương ứng sau khi gọi POST /api/auth/logout.'],
    ['NFR-03', 'Phân quyền', 'Kiểm tra quyền hạn ở tầng Backend qua middleware authorize("ADMIN"), không phụ thuộc giao diện.', 'Dùng tài khoản khách hàng gửi request API quản trị trả về lỗi 403 Forbidden.'],
    ['NFR-04', 'Toàn vẹn', 'Đảm bảo tính nhất quán kho hàng và lịch sử giá bằng cơ chế Database Transaction.', 'Đơn hàng lưu giá tại trường price_snapshot, khi giá sản phẩm gốc thay đổi đơn hàng cũ không bị đổi giá.'],
    ['NFR-05', 'Hiệu năng', 'Ứng dụng SPA tải trang mượt mà không reload toàn trang, điều hướng dưới 100ms nhờ React Router & Vite.', 'Thử nghiệm thao tác chuyển trang và đổi bộ lọc sản phẩm trên trình duyệt.']
  ],
  [1000, 1600, 3960, 2800]
);

doc += h2('3.2. Mô hình nghiệp vụ');
doc += p('Quy trình mua hàng và xử lý đơn hàng trên website MobileStore');
doc += img('rIdImg3', 'QuyTrinhMuaHang');
doc += caption('Hình 3.1. Sơ đồ quy trình mua hàng và xử lý đơn hàng trên hệ thống');

doc += p('Mô tả các bước trong quy trình nghiệp vụ:');
doc += bullet('Bước 1: Quản trị viên (Admin) thiết lập danh mục sản phẩm, hãng điện thoại (Apple, Samsung, Xiaomi) và khởi tạo sản phẩm kèm các biến thể cấu hình (RAM, ROM, Màu sắc, Giá niêm yết, Tồn kho ban đầu).');
doc += bullet('Bước 2: Khách hàng (User) truy cập website, tìm kiếm, áp dụng bộ lọc cấu hình, xem chi tiết và chọn đúng biến thể SKU (Màu sắc x Dung lượng) mong muốn.');
doc += bullet('Bước 3: Khách hàng thêm sản phẩm vào giỏ hàng và tiến hành đặt hàng (Checkout).');
doc += bullet('Bước 4: Khách hàng chọn phương thức thanh toán: Nếu chọn VNPay/MoMo/SePay, hệ thống sinh liên kết hoặc mã QR để khách thanh toán. Cổng thanh toán gửi Webhook tự động xác nhận đơn hàng sang trạng thái PAID.');
doc += bullet('Bước 5: Quản trị viên tiếp nhận đơn hàng, kiểm tra thông tin giao hàng, đóng gói và cập nhật tiến độ vận chuyển sang PROCESSING và SHIPPING.');
doc += bullet('Bước 6: Khi khách hàng nhận hàng thành công, đơn hàng chuyển sang DELIVERED, khách hàng có thể gửi đánh giá sao cho sản phẩm.');

doc += h2('3.3. Biểu đồ Use Case hệ thống');
doc += p('Biểu đồ Use Case tổng quát:');
doc += img('rIdImg2', 'UseCaseTongQuat');
doc += caption('Hình 3.2. Biểu đồ Use Case tổng quát hệ thống MobileStore');

doc += p('Danh mục 12 Use Case cốt lõi trong hệ thống:');
doc += bullet('Use Case 01: Đăng ký tài khoản');
doc += bullet('Use Case 02: Đăng nhập hệ thống');
doc += bullet('Use Case 03: Đăng xuất');
doc += bullet('Use Case 04: Quản lý sổ địa chỉ giao hàng');
doc += bullet('Use Case 05: Xem danh mục và thương hiệu');
doc += bullet('Use Case 06: Tìm kiếm và lọc sản phẩm theo cấu hình');
doc += bullet('Use Case 07: Xem chi tiết sản phẩm và chọn biến thể SKU');
doc += bullet('Use Case 08: Quản lý giỏ hàng');
doc += bullet('Use Case 09: Đặt hàng và Thanh toán trực tuyến');
doc += bullet('Use Case 10: Theo dõi lịch sử đơn hàng cá nhân');
doc += bullet('Use Case 11: Quản trị sản phẩm và biến thể kho hàng (Admin)');
doc += bullet('Use Case 12: Quản trị đơn hàng và Báo cáo thống kê (Admin)');

doc += h2('3.4. Đặc tả chi tiết các Use Case chính');

// UC 1
doc += caption('Bảng 3.8. Đặc tả Use Case 01 — Đăng ký tài khoản');
doc += useCaseSpecTable(
  'Use Case 01', 'Đăng ký tài khoản mới', 'Trung bình',
  'Cho phép khách vãng lai đăng ký tài khoản khách hàng trên hệ thống để mua sắm và theo dõi đơn hàng.',
  'Khách vãng lai (Guest)',
  'Người dùng chưa có tài khoản trên hệ thống.',
  'Tài khoản được khởi tạo thành công trong bảng users trên cơ sở dữ liệu PostgreSQL.',
  [
    '1. Người dùng chọn chức năng "Đăng ký" tại thanh điều hướng.',
    '2. Hệ thống hiển thị form đăng ký (Họ tên, Email, Mật khẩu, Số điện thoại).',
    '3. Người dùng nhập đầy đủ các trường thông tin và nhấn nút "Đăng ký".',
    '4. Client validate định dạng dữ liệu phía máy khách.',
    '5. Client gửi yêu cầu POST /api/auth/register lên Backend.',
    '6. Hệ thống kiểm tra xem email đã tồn tại trong CSDL chưa.',
    '7. Hệ thống băm mật khẩu bằng bcrypt.hash(password, 10).',
    '8. Hệ thống lưu bản ghi User mới vào CSDL với role mặc định là CUSTOMER.',
    '9. Hệ thống phản hồi thành công mã 201 Created và chuyển hướng sang trang Đăng nhập.'
  ],
  [
    '• Bỏ trống trường bắt buộc: Hệ thống hiển thị cảnh báo đỏ "Vui lòng nhập đầy đủ thông tin".',
    '• Email đã tồn tại: Hệ thống hiển thị thông báo lỗi "Email này đã được sử dụng".',
    '• Mật khẩu dưới 6 ký tự: Hệ thống thông báo "Mật khẩu phải chứa ít nhất 6 ký tự".'
  ],
  'Màn hình Đăng ký gồm form nhập liệu 2 cột hiện đại, bên trái là banner thương hiệu MobileStore, bên phải là các ô input có icon trực quan và nút "Đăng ký" nổi bật.'
);

// UC 2
doc += caption('Bảng 3.9. Đặc tả Use Case 02 — Đăng nhập hệ thống');
doc += useCaseSpecTable(
  'Use Case 02', 'Đăng nhập hệ thống', 'Trung bình',
  'Xác thực thông tin tài khoản người dùng và cấp token định danh để truy cập các tính năng nâng cao.',
  'Khách hàng, Quản trị viên',
  'Tài khoản đã tồn tại trong cơ sở dữ liệu.',
  'Người dùng được xác thực thành công, được cấp Access Token (15m) và Refresh Token (7d) trong CSDL.',
  [
    '1. Người dùng truy cập trang Đăng nhập (/login).',
    '2. Nhập Email và Mật khẩu, sau đó bấm nút "Đăng nhập".',
    '3. Client gửi request POST /api/auth/login.',
    '4. Middleware authLimiter kiểm tra giới hạn số lần thử (tối đa 10 lần/phút/IP).',
    '5. Hệ thống truy vấn CSDL tìm kiếm User theo Email.',
    '6. Hệ thống so sánh mật khẩu nhập vào với password_hash bằng bcrypt.compare().',
    '7. Nếu chính xác: Hệ thống sinh accessToken và refreshToken.',
    '8. Hệ thống lưu refreshToken vào bảng refresh_tokens.',
    '9. Hệ thống trả về mã 200 OK kèm thông tin user và cặp thẻ token.',
    '10. Client lưu accessToken vào memory / Zustand state và điều hướng: Nếu role là ADMIN -> chuyển vào trang /admin/dashboard; nếu là CUSTOMER -> chuyển về trang mua hàng.'
  ],
  [
    '• Nhập sai email hoặc mật khẩu: Hệ thống trả về 401 Unauthorized ("Email hoặc mật khẩu không chính xác").',
    '• Thử sai quá 10 lần/phút: Hệ thống chặn và trả về lỗi 429 Too Many Requests.'
  ],
  'Giao diện Đăng nhập gồm ô nhập Email, Mật khẩu có nút ẩn/hiện mật khẩu, nút "Đăng nhập" và liên kết "Chưa có tài khoản? Đăng ký ngay".'
);

// UC 7
doc += caption('Bảng 3.10. Đặc tả Use Case 07 — Xem chi tiết sản phẩm và chọn biến thể SKU');
doc += useCaseSpecTable(
  'Use Case 07', 'Xem chi tiết & Chọn biến thể SKU', 'Cao',
  'Khách hàng xem thông số chi tiết điện thoại, duyệt album ảnh Cloudinary và tương tác chọn Màu sắc x RAM x ROM để cập nhật giá tiền và tồn kho tức thời.',
  'Khách vãng lai, Khách hàng',
  'Sản phẩm đang được kinh doanh trên hệ thống.',
  'Khách hàng chọn được chính xác mã biến thể (variantId) và số lượng muốn mua.',
  [
    '1. Khách hàng nhấp vào sản phẩm từ danh sách sản phẩm hoặc ô tìm kiếm.',
    '2. Client gửi request GET /api/products/:slug lên Backend.',
    '3. Hệ thống trả về thông tin chi tiết sản phẩm kèm danh sách biến thể (variants) và hình ảnh.',
    '4. Giao diện mặc định chọn phiên bản cấu hình có mức giá khởi điểm thấp nhất.',
    '5. Khách hàng bấm chọn tùy chọn Bộ nhớ trong (ROM: 128GB, 256GB, 512GB) và Màu sắc (Titan Tự Nhiên, Titan Đen).',
    '6. Client đối sánh tìm kiếm biến thể phù hợp trong mảng variants.',
    '7. Giao diện cập nhật ngay lập tức: Giá niêm yết tương ứng, số lượng còn trong kho (stock), mã SKU.',
    '8. Nếu stock > 0: Các nút "Thêm vào giỏ" và "Mua ngay" sẵn sàng hoạt động.',
    '9. Nếu stock == 0: Nút chuyển sang trạng thái Disabled với nhãn "Tạm hết hàng".'
  ],
  [
    '• Sản phẩm không tồn tại hoặc đã bị xóa: Hệ thống trả về lỗi 404 Not Found và chuyển sang NotFoundPage.'
  ],
  'Màn hình Chi tiết gồm thư viện ảnh bên trái có thumbnail trượt, bên phải là tiêu đề, đánh giá sao, bảng chọn nút bấm dung lượng/màu sắc, bảng thông số kỹ thuật và 2 nút hành động chính.'
);

doc += img('rIdImg4', 'ActivityChonBienTheChiTiet');
doc += caption('Hình 3.3. Sơ đồ Activity Diagram luồng Xem chi tiết và Chọn biến thể sản phẩm');

// UC 8
doc += caption('Bảng 3.11. Đặc tả Use Case 08 — Quản lý giỏ hàng');
doc += useCaseSpecTable(
  'Use Case 08', 'Quản lý giỏ hàng', 'Trung bình',
  'Quản lý danh sách các sản phẩm biến thể người dùng đã chọn trước khi thanh toán, đồng bộ dữ liệu trên máy chủ.',
  'Khách hàng (đã đăng nhập)',
  'Khách hàng đã đăng nhập tài khoản.',
  'Bảng carts và cart_items được cập nhật; tổng tiền tạm tính được tính toán chính xác.',
  [
    '1. Khách hàng bấm nút "Thêm vào giỏ hàng" tại trang chi tiết sản phẩm.',
    '2. Client gửi POST /api/cart/items kèm { variantId, quantity } và Bearer Token.',
    '3. Hệ thống kiểm tra số lượng tồn kho của biến thể trong bảng product_variants.',
    '4. Hệ thống tự động tạo giỏ hàng (nếu chưa có) và ghi nhận vào bảng cart_items.',
    '5. Khách hàng mở Cart Drawer trượt từ bên phải màn hình để xem giỏ hàng.',
    '6. Khách hàng có thể bấm nút (+) hoặc (-) để thay đổi số lượng mua, hoặc bấm icon thùng rác để xóa sản phẩm.',
    '7. Hệ thống tự động tính lại tổng tiền tạm tính của toàn bộ giỏ hàng.'
  ],
  [
    '• Số lượng mua vượt quá số lượng tồn kho: Hệ thống từ chối cập nhật và thông báo "Kho chỉ còn [x] sản phẩm".',
    '• Chưa đăng nhập: Hệ thống chuyển hướng người dùng đến trang đăng nhập.'
  ],
  'Màn hình Giỏ hàng hỗ trợ cả dạng ngăn kéo trượt (Cart Drawer) khi lướt web và dạng trang đầy đủ (/cart) hiển thị danh sách ảnh, tên máy, cấu hình, đơn giá và nút "Tiến hành đặt hàng".'
);

// UC 9
doc += caption('Bảng 3.12. Đặc tả Use Case 09 — Đặt hàng và Thanh toán');
doc += useCaseSpecTable(
  'Use Case 09', 'Đặt hàng & Thanh toán đa cổng', 'Cao',
  'Khách hàng hoàn tất đơn hàng từ giỏ hàng, chọn địa chỉ giao hàng và thanh toán qua VNPay, MoMo, SePay hoặc COD.',
  'Khách hàng, Cổng thanh toán',
  'Giỏ hàng có ít nhất một sản phẩm hợp lệ còn hàng.',
  'Đơn hàng được lưu vào CSDL với trạng thái PENDING hoặc PAID; tồn kho được trừ; giỏ hàng được làm sạch.',
  [
    '1. Khách hàng bấm "Tiến hành thanh toán" từ trang giỏ hàng.',
    '2. Khách hàng chọn địa chỉ nhận hàng từ sổ địa chỉ (hoặc nhập địa chỉ mới).',
    '3. Khách hàng lựa chọn phương thức thanh toán: COD, VNPay, MoMo, hoặc SePay (QR ngân hàng).',
    '4. Khách hàng bấm nút "Đặt hàng".',
    '5. Backend thực hiện Database Transaction: Trừ tồn kho stock của từng biến thể; Tạo bản ghi orders; Tạo các bản ghi order_items lưu snapshot giá bán; Làm trống giỏ hàng.',
    '6. Xử lý cổng thanh toán: Nếu chọn VNPay/MoMo -> Chuyển hướng khách sang cổng thanh toán; Nếu chọn SePay -> Hiển thị mã QR VietQR kèm số tài khoản và nội dung chuyển khoản tự động.',
    '7. Cổng thanh toán gửi Webhook/IPN về Backend khi tiền vào tài khoản.',
    '8. Backend xác thực chữ ký và cập nhật trạng thái đơn hàng sang PAID.',
    '9. Client chuyển hướng sang trang PaymentResultPage thông báo kết quả thành công.'
  ],
  [
    '• Tồn kho bị hết ngay thời điểm chốt đơn: Transaction rollback và thông báo "Sản phẩm vừa hết hàng".',
    '• Thanh toán thất bại hoặc khách hủy trên cổng VNPay: Đơn hàng giữ trạng thái PENDING chờ thanh toán lại hoặc hủy.'
  ],
  'Giao diện Checkout hiển thị 2 cột: Cột trái gồm form địa chỉ nhận hàng và 4 lựa chọn thanh toán có logo sinh động; Cột phải tóm tắt các sản phẩm mua kèm tổng tiền.'
);

doc += img('rIdImg3', 'ActivityDatHangChiTiet');
doc += caption('Hình 3.4. Sơ đồ Activity Diagram luồng Đặt hàng và Thanh toán');

// UC 11
doc += caption('Bảng 3.13. Đặc tả Use Case 11 — Quản trị sản phẩm và biến thể SKU (Admin)');
doc += useCaseSpecTable(
  'Use Case 11', 'Quản trị sản phẩm & Biến thể SKU', 'Cao',
  'Cho phép quản trị viên thêm mới, chỉnh sửa thông tin sản phẩm, tải ảnh lên Cloudinary và quản lý các tùy chọn biến thể cấu hình.',
  'Quản trị viên (Admin)',
  'Admin đã đăng nhập tài khoản có quyền ADMIN.',
  'Thông tin sản phẩm và các biến thể cấu hình được cập nhật vào cơ sở dữ liệu.',
  [
    '1. Admin chọn mục "Sản phẩm" trên thanh menu quản trị (/admin/products).',
    '2. Hệ thống hiển thị bảng danh sách sản phẩm gồm ảnh, tên, hãng, danh mục, khoảng giá và tổng tồn kho.',
    '3. Admin bấm nút "+ Thêm sản phẩm mới".',
    '4. Nhập tên sản phẩm, slug, hãng sản xuất, danh mục và mô tả thông số kỹ thuật.',
    '5. Tải ảnh sản phẩm lên Cloudinary thông qua API Multer.',
    '6. Tạo các biến thể SKU cho sản phẩm (nhập Màu sắc, RAM, ROM, Giá bán và Số lượng tồn ban đầu).',
    '7. Bấm "Lưu sản phẩm", hệ thống lưu đồng thời sản phẩm và các dòng biến thể con.',
    '8. Danh sách sản phẩm được làm mới và hiển thị sản phẩm vừa tạo.'
  ],
  [
    '• Bỏ trống trường bắt buộc: Hệ thống báo lỗi đỏ tại các ô input tương ứng.',
    '• Trùng mã SKU: Hệ thống báo lỗi "Mã SKU này đã tồn tại trong kho".'
  ],
  'Màn hình Quản trị Sản phẩm gồm thanh tìm kiếm, bộ lọc hãng, bảng dữ liệu phân trang và nút thao tác sửa/xóa/quản lý biến thể nhanh.'
);

// UC 12
doc += caption('Bảng 3.14. Đặc tả Use Case 12 — Quản lý đơn hàng và Thống kê (Admin)');
doc += useCaseSpecTable(
  'Use Case 12', 'Quản lý đơn hàng & Báo cáo thống kê', 'Cao',
  'Admin theo dõi toàn bộ đơn hàng của khách, cập nhật trạng thái vận chuyển và xem các báo cáo doanh thu trực quan.',
  'Quản trị viên (Admin)',
  'Admin đã đăng nhập tài khoản có quyền ADMIN.',
  'Trạng thái đơn hàng được cập nhật; số liệu doanh thu được tổng hợp thời gian thực.',
  [
    '1. Admin truy cập trang Tổng quan Dashboard (/admin/dashboard).',
    '2. Hệ thống tải dữ liệu tổng hợp: Tổng doanh thu thực tế, Tổng đơn hàng, Số khách hàng và Biểu đồ cột doanh thu 12 tháng.',
    '3. Admin chuyển sang tab "Đơn hàng" (/admin/orders).',
    '4. Hệ thống hiển thị danh sách đơn hàng kèm bộ lọc trạng thái (Chờ xử lý, Đã thanh toán, Đang giao, Đã giao, Đã hủy).',
    '5. Admin chọn một đơn hàng và click cập nhật trạng thái vận chuyển từ PENDING/PAID sang PROCESSING hoặc SHIPPING.',
    '6. Hệ thống lưu trạng thái mới vào CSDL và gửi thông báo cho khách hàng.'
  ],
  [
    '• Đơn hàng đã giao thành công (DELIVERED) hoặc đã hủy (CANCELLED): Khóa không cho phép sửa trạng thái nữa.'
  ],
  'Giao diện Dashboard gồm 4 thẻ KPI màu sắc nổi bật, biểu đồ cột Recharts thể hiện doanh thu 12 tháng và bảng đơn hàng có nút dropdown chuyển trạng thái nhanh.'
);

doc += h2('3.5. Thiết kế Cơ sở dữ liệu');
doc += p('Lược đồ tổng thể cơ sở dữ liệu hệ thống MobileStore (15 Bảng PostgreSQL)');
doc += img('rIdImg5', 'ERDDiagramThangLong', 5800000, 4000000);
doc += caption('Hình 3.5. Sơ đồ Quan hệ Thực thể (ERD) toàn hệ thống MobileStore');

doc += caption('Bảng 3.15. Danh sách các bảng trong cơ sở dữ liệu MobileStore');
doc += table(
  ['STT', 'Tên bảng', 'Mô tả ý nghĩa nghiệp vụ'],
  [
    ['1', 'users', 'Lưu thông tin tài khoản người dùng, phân quyền CUSTOMER hoặc ADMIN.'],
    ['2', 'refresh_tokens', 'Lưu danh sách Refresh Token quản lý phiên đăng nhập dài hạn.'],
    ['3', 'addresses', 'Sổ địa chỉ giao nhận hàng của người dùng (1 user có nhiều địa chỉ).'],
    ['4', 'brands', 'Danh mục hãng điện thoại (Apple, Samsung, Xiaomi...).'],
    ['5', 'categories', 'Danh mục phân loại sản phẩm (Smartphone, Phụ kiện, Tablet).'],
    ['6', 'products', 'Thông tin chung của sản phẩm (tên, slug, mô tả thông số).'],
    ['7', 'product_images', 'Album ảnh sản phẩm lưu trữ trên đám mây Cloudinary.'],
    ['8', 'product_variants', 'Bảng trọng tâm lưu các biến thể cấu hình (Màu sắc, RAM, ROM, Giá, Tồn kho SKU).'],
    ['9', 'carts', 'Giỏ hàng của người dùng (mỗi người dùng có duy nhất 1 giỏ hàng active).'],
    ['10', 'cart_items', 'Chi tiết từng mặt hàng biến thể trong giỏ kèm số lượng mua.'],
    ['11', 'orders', 'Thông tin đơn hàng, tổng tiền, phương thức thanh toán và trạng thái đơn.'],
    ['12', 'order_items', 'Chi tiết từng mặt hàng trong đơn hàng, lưu snapshot giá bán tại thời điểm đặt.'],
    ['13', 'payments', 'Thông tin giao dịch thanh toán trực tuyến qua cổng VNPay, MoMo, SePay.'],
    ['14', 'reviews', 'Đánh giá 1-5 sao và nhận xét của khách hàng cho sản phẩm.'],
    ['15', 'notifications', 'Thông báo hệ thống gửi tới người dùng về tiến độ đơn hàng.']
  ],
  [800, 2600, 5960]
);

doc += h3('3.5.1. Chi tiết cấu trúc các bảng trọng tâm');
doc += caption('Bảng 3.16. Cấu trúc bảng product_variants (Quản lý đa biến thể SKU)');
doc += table(
  ['Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Ý nghĩa nghiệp vụ'],
  [
    ['id', 'Int', 'PK, Auto Increment', 'Mã biến thể duy nhất'],
    ['product_id', 'Int', 'FK -> products(id)', 'Mã sản phẩm chính'],
    ['color', 'String', 'NOT NULL', 'Tên màu sắc (Titan Tự Nhiên, Titan Đen...)'],
    ['ram', 'String', 'NOT NULL', 'Dung lượng RAM (8GB, 12GB...)'],
    ['rom', 'String', 'NOT NULL', 'Bộ nhớ trong (128GB, 256GB, 512GB, 1TB)'],
    ['price', 'Decimal(12,0)', 'NOT NULL', 'Giá bán niêm yết của biến thể (VNĐ)'],
    ['stock', 'Int', 'DEFAULT 0, CHECK (>=0)', 'Số lượng sản phẩm còn tồn kho'],
    ['sku', 'String', 'UNIQUE, NOT NULL', 'Mã quản lý kho hàng duy nhất']
  ],
  [1600, 1800, 2200, 3760]
);

doc += caption('Bảng 3.17. Cấu trúc bảng orders (Quản lý đơn hàng)');
doc += table(
  ['Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Ý nghĩa nghiệp vụ'],
  [
    ['id', 'Int', 'PK, Auto Increment', 'Mã đơn hàng duy nhất'],
    ['user_id', 'Int', 'FK -> users(id)', 'Mã người đặt hàng'],
    ['address_id', 'Int', 'FK -> addresses(id)', 'Địa chỉ nhận hàng đã chọn'],
    ['status', 'Enum(OrderStatus)', 'DEFAULT "PENDING"', 'Trạng thái đơn (PENDING, PAID, PROCESSING, SHIPPING, DELIVERED, CANCELLED)'],
    ['total_amount', 'Decimal(12,0)', 'NOT NULL', 'Tổng tiền đơn hàng (VNĐ)'],
    ['payment_method', 'String', 'NOT NULL', 'Hình thức thanh toán ("COD", "VNPAY", "MOMO", "SEPAY")'],
    ['note', 'String', 'NULLABLE', 'Ghi chú giao hàng của khách'],
    ['created_at', 'DateTime', 'DEFAULT now()', 'Thời điểm đặt đơn']
  ],
  [1600, 1800, 2200, 3760]
);

doc += h2('3.6. Biểu đồ tuần tự (Sequence Diagram)');
doc += p('Biểu đồ tuần tự thể hiện sự tương tác theo trình tự thời gian giữa 4 tầng kiến trúc chuẩn: Người dùng -> Giao diện (Frontend) -> Controller -> Model / Database.');

doc += h3('3.6.1. Biểu đồ tuần tự Đăng nhập hệ thống');
doc += p('Luồng xử lý: Người dùng nhập thông tin -> Giao diện gửi request POST /api/auth/login -> Auth_Controller xử lý -> Auth_Model truy vấn CSDL và xác thực mật khẩu băm Bcrypt -> Trả kết quả kèm Access Token.');

doc += h3('3.6.2. Biểu đồ tuần tự Thêm sản phẩm vào giỏ hàng');
doc += p('Luồng xử lý: Người dùng chọn biến thể và bấm "Thêm vào giỏ" -> Giao diện gọi API POST /api/cart/items -> Cart_Controller kiểm tra -> Cart_Model kiểm tra tồn kho (stock) của biến thể -> Tạo hoặc cập nhật số lượng dòng giỏ hàng trong CSDL -> Trả về giỏ hàng cập nhật.');

doc += h3('3.6.3. Biểu đồ tuần tự Đặt hàng và Thanh toán trực tuyến');
doc += p('Luồng xử lý: Người dùng xác nhận đơn hàng tại Checkout -> Giao diện gửi POST /api/orders -> Order_Controller khởi tạo Transaction -> Order_Model trừ tồn kho stock, tạo đơn hàng và snapshot giá -> Payment_Gateway khởi tạo URL thanh toán VNPay/MoMo/SePay -> Cổng thanh toán phản hồi URL -> Khách hàng thanh toán -> Webhook gọi về Order_Controller cập nhật đơn sang PAID.');

doc += h3('3.6.4. Biểu đồ tuần tự Tìm kiếm và Lọc sản phẩm');
doc += p('Luồng xử lý: Người dùng nhập từ khóa hoặc chọn bộ lọc hãng/RAM/ROM -> Giao diện gửi GET /api/products?filters -> Product_Controller phân tích query params -> Product_Model truy vấn lọc CSDL -> Trả về danh sách kết quả phù hợp kèm phân trang.');

doc += h1('KẾT LUẬN');
doc += p('Chương 3 đã hoàn thiện đầy đủ toàn bộ nội dung phân tích và thiết kế cho hệ thống Website thương mại điện tử MobileStore theo đúng chuẩn quy cách học thuật của Trường Đại học Thăng Long. Hệ thống phân định rõ ràng các tác nhân, làm rõ yêu cầu chức năng, mô tả trực quan quy trình nghiệp vụ thông qua các sơ đồ Use Case, Activity Diagram và biểu đồ tuần tự. Thiết kế cơ sở dữ liệu quan hệ 15 bảng đáp ứng triệt để bài toán kinh doanh điện thoại di động đa biến thể cấu hình phức tạp, tạo tiền đề vững chắc cho việc cài đặt và triển khai thực nghiệm hệ thống.', { indent: true });

doc += `</w:body></w:document>`;

fs.writeFileSync(path.join(BUILD_DIR, 'word/document.xml'), doc, 'utf8');
console.log('document.xml written successfully!');

console.log('Compressing into final docx...');
if (fs.existsSync(OUTPUT_DOCX)) {
  fs.unlinkSync(OUTPUT_DOCX);
}
execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${BUILD_DIR}', '${OUTPUT_DOCX}')"`);

console.log('Generated successfully at: ' + OUTPUT_DOCX);
fs.rmSync(BUILD_DIR, { recursive: true, force: true });
