import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seeding dữ liệu chi tiết cho toàn bộ 20 sản phẩm & 34 đơn hàng...');

  // 1. Dọn dẹp dữ liệu cũ theo thứ tự ràng buộc khóa ngoại
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // 2. Tạo tài khoản Admin & 8 Customers
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('User@123', 10);

  await prisma.user.create({
    data: {
      name: 'Quản trị viên Hệ thống',
      email: 'admin@mobilestore.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '0988888888',
    },
  });

  const customerConfigs = [
    {
      name: 'Nguyễn Văn Khách',
      email: 'customer@gmail.com',
      phone: '0912345678',
      street: 'Số 123 Nguyễn Văn Linh',
      district: 'Quận 7',
      city: 'TP.HCM',
    },
    {
      name: 'Trần Thị Minh Thư',
      email: 'thuminh@gmail.com',
      phone: '0903456789',
      street: '45 Lê Văn Việt',
      district: 'TP. Thủ Đức',
      city: 'TP.HCM',
    },
    {
      name: 'Lê Hoàng Nam',
      email: 'hoangnam@gmail.com',
      phone: '0934567890',
      street: '78 Cầu Giấy',
      district: 'Quận Cầu Giấy',
      city: 'Hà Nội',
    },
    {
      name: 'Phạm Gia Bảo',
      email: 'giabao@gmail.com',
      phone: '0945678901',
      street: '192 Nguyễn Trãi',
      district: 'Quận Thanh Xuân',
      city: 'Hà Nội',
    },
    {
      name: 'Vũ Ngọc Ánh',
      email: 'ngocanh@gmail.com',
      phone: '0956789012',
      street: '88 Bạch Đằng',
      district: 'Quận Hải Châu',
      city: 'Đà Nẵng',
    },
    {
      name: 'Đặng Quốc Huy',
      email: 'quochuy@gmail.com',
      phone: '0967890123',
      street: '250 Cộng Hòa',
      district: 'Quận Tân Bình',
      city: 'TP.HCM',
    },
    {
      name: 'Ngô Thanh Thảo',
      email: 'thanhthao@gmail.com',
      phone: '0978901234',
      street: '15 Hai Bà Trưng',
      district: 'Quận Hoàn Kiếm',
      city: 'Hà Nội',
    },
    {
      name: 'Trịnh Đức Mạnh',
      email: 'ducmanh@gmail.com',
      phone: '0989012345',
      street: '64 Phan Chu Trinh',
      district: 'TP. Nha Trang',
      city: 'Khánh Hòa',
    },
  ];

  const customers = [];
  for (const cfg of customerConfigs) {
    const user = await prisma.user.create({
      data: {
        name: cfg.name,
        email: cfg.email,
        passwordHash: customerPasswordHash,
        role: 'CUSTOMER',
        phone: cfg.phone,
        addresses: {
          create: [
            {
              fullName: cfg.name,
              phone: cfg.phone,
              street: cfg.street,
              district: cfg.district,
              city: cfg.city,
              isDefault: true,
            },
          ],
        },
        cart: { create: {} },
      },
      include: { addresses: true },
    });
    customers.push(user);
  }

  console.log(`✅ Đã tạo 1 Admin và ${customers.length} Customers`);

  // 3. Tạo 8 Brands
  const brandsData = [
    { name: 'Apple', slug: 'apple', logoUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=100' },
    { name: 'Samsung', slug: 'samsung', logoUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100' },
    { name: 'Xiaomi', slug: 'xiaomi', logoUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=100' },
    { name: 'OPPO', slug: 'oppo', logoUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100' },
    { name: 'Sony', slug: 'sony', logoUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=100' },
    { name: 'Garmin', slug: 'garmin', logoUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100' },
    { name: 'Marshall', slug: 'marshall', logoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100' },
    { name: 'Anker', slug: 'anker', logoUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=100' },
  ];
  const brands = {};
  for (const b of brandsData) {
    brands[b.slug] = await prisma.brand.create({ data: b });
  }

  // 4. Tạo 4 Categories
  const categoriesData = [
    { name: 'Điện thoại', slug: 'dien-thoai', description: 'Smartphone flagship & tầm trung chính hãng' },
    { name: 'Smartwatch', slug: 'smartwatch', description: 'Đồng hồ thông minh theo dõi sức khỏe, thể thao' },
    { name: 'Tai nghe & Âm thanh', slug: 'tai-nghe', description: 'Tai nghe chống ồn, loa Bluetooth cao cấp' },
    { name: 'Phụ kiện', slug: 'phu-kien', description: 'Sạc nhanh, sạc dự phòng, ốp lưng chính hãng' },
  ];
  const categories = {};
  for (const c of categoriesData) {
    categories[c.slug] = await prisma.category.create({ data: c });
  }

  // 5. Tạo 20 Sản phẩm với mô tả chi tiết đa đoạn, bảng thông số đầy đủ & nhiều ảnh
  const productsPayload = [
    {
      name: 'iPhone 16 Pro Max 256GB',
      slug: 'iphone-16-pro-max',
      description:
        'iPhone 16 Pro Max sở hữu thiết kế Titan cấp độ 5 bền bỉ, viền màn hình siêu mỏng cho không gian hiển thị Super Retina XDR 6.9 inch lớn nhất lịch sử iPhone.\n\nNút Điều Khiển Camera (Camera Control) mới cho phép truy cập nhanh các thao tác thu phóng, lấy nét và điều chỉnh khẩu độ chỉ bằng một lần trượt ngón tay. Sức mạnh từ chip Apple A18 Pro tiến trình 3nm thế hệ thứ hai đáp ứng hoàn hảo Apple Intelligence và các tựa game console.\n\nSản phẩm chính hãng VN/A bảo hành 12 tháng toàn quốc và hỗ trợ 1 đổi 1 trong 30 ngày tại MobileStore.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.9 inch Super Retina XDR OLED, 2868 x 1320 pixels, 120Hz ProMotion' },
        { label: 'Độ sáng tối đa', value: '2000 nits ngoài trời, kính Ceramic Shield thế hệ mới' },
        { label: 'Chip xử lý', value: 'Apple A18 Pro (CPU 6 nhân, GPU 6 nhân, Neural Engine 16 nhân)' },
        { label: 'Camera sau', value: '48MP Fusion f/1.78 + 48MP Ultra Wide + 12MP 5x Tetraprism Telephoto' },
        { label: 'Quay video', value: '4K Dolby Vision 120fps, ProRes Log, Audio Mix' },
        { label: 'Camera trước', value: '12MP TrueDepth f/1.9, Face ID' },
        { label: 'Pin & Sạc', value: '4685 mAh, USB-C USB 3 (10Gb/s), sạc nhanh MagSafe 25W' },
        { label: 'Kháng nước & bụi', value: 'IP68 (chống nước độ sâu 6m trong 30 phút)' },
        { label: 'Hệ điều hành', value: 'iOS 18 (hỗ trợ Apple Intelligence)' },
        { label: 'Trọng lượng', value: '227g · Khung Titan cấp 5' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1696446702183-f4c56dbf6e94?w=700', displayOrder: 2 },
        { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700', displayOrder: 3 },
        { url: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=700', displayOrder: 4 },
      ],
      variants: [
        { color: 'Titan Sa Mạc', colorHex: '#c7a98c', ram: '8GB', rom: '256GB', price: 33990000, oldPrice: 36990000, stock: 22, sku: 'IP16PM-DS-256' },
        { color: 'Titan Sa Mạc', colorHex: '#c7a98c', ram: '8GB', rom: '512GB', price: 39990000, oldPrice: 42990000, stock: 10, sku: 'IP16PM-DS-512' },
        { color: 'Titan Đen', colorHex: '#1c1c1e', ram: '8GB', rom: '256GB', price: 33990000, oldPrice: 36990000, stock: 18, sku: 'IP16PM-BK-256' },
        { color: 'Titan Trắng', colorHex: '#f3f4f6', ram: '8GB', rom: '512GB', price: 39990000, oldPrice: 42990000, stock: 8, sku: 'IP16PM-WH-512' },
      ],
    },
    {
      name: 'iPhone 15 Pro Max',
      slug: 'iphone-15-pro-max',
      description:
        'iPhone 15 Pro Max kết hợp khung viền Titan chuẩn hàng không vũ trụ siêu nhẹ cùng mặt kính pha lê nhám sang trọng, giảm đáng kể trọng lượng khi cầm nắm lâu.\n\nChip A17 Pro tiến trình 3nm mang lại hiệu suất đồ họa vượt trội với công nghệ Ray Tracing tăng tốc phần cứng. Nút Action Button cho phép tùy biến nhanh chụp ảnh, ghi âm hoặc bật đèn pin.\n\nỐng kính tiềm vọng Telephoto 5x tiêu cự 120mm giúp chụp chân dung và bắt khoảnh khắc ở khoảng cách xa sắc nét.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED, 2796 x 1290, 120Hz ProMotion' },
        { label: 'Chip xử lý', value: 'Apple A17 Pro (3nm, GPU 6 nhân Ray Tracing)' },
        { label: 'Camera sau', value: '48MP Main f/1.78 + 12MP Ultra Wide + 12MP 5x Optical Zoom' },
        { label: 'Camera trước', value: '12MP TrueDepth, tự động lấy nét Focus Pixels' },
        { label: 'Pin & Sạc', value: '4422 mAh, cổng USB-C 3.2 (10Gbps), sạc nhanh 27W' },
        { label: 'Kết nối', value: '5G, Wi-Fi 6E, Bluetooth 5.3, NFC, Ultra Wideband gen 2' },
        { label: 'Kháng nước & bụi', value: 'IP68 (chống nước 6m trong 30 phút)' },
        { label: 'Hệ điều hành', value: 'iOS 17 (nâng cấp iOS 18)' },
        { label: 'Trọng lượng', value: '221g · Khung Titan & Ceramic Shield' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1695048133021-9533c66fce3b?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700', displayOrder: 2 },
        { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=700', displayOrder: 3 },
      ],
      variants: [
        { color: 'Titan Tự Nhiên', colorHex: '#b5a898', ram: '8GB', rom: '256GB', price: 29490000, oldPrice: 34990000, stock: 25, sku: 'IP15PM-NT-256' },
        { color: 'Titan Tự Nhiên', colorHex: '#b5a898', ram: '8GB', rom: '512GB', price: 34990000, oldPrice: 39990000, stock: 15, sku: 'IP15PM-NT-512' },
        { color: 'Titan Xanh', colorHex: '#394a5b', ram: '8GB', rom: '256GB', price: 29490000, oldPrice: 34990000, stock: 20, sku: 'IP15PM-BL-256' },
        { color: 'Titan Đen', colorHex: '#1c1c1e', ram: '8GB', rom: '512GB', price: 34490000, oldPrice: 39990000, stock: 12, sku: 'IP15PM-BK-512' },
      ],
    },
    {
      name: 'Samsung Galaxy S24 Ultra 5G',
      slug: 'samsung-galaxy-s24-ultra-5g',
      description:
        'Samsung Galaxy S24 Ultra mở ra kỷ nguyên Galaxy AI với các tính năng Khoanh tròn để tìm kiếm, Phiên dịch trực tiếp cuộc gọi và Trợ lý ghi chú thông minh.\n\nMàn hình phẳng Dynamic AMOLED 2X 6.8 inch được phủ lớp kính Corning Gorilla Armor giảm phản chiếu tới 75%, cho khả năng hiển thị rõ nét ngay cả dưới nắng gắt.\n\nHệ thống 4 camera mắt thần bóng đêm Nightography 200MP đi kèm bút S-Pen tích hợp sẵn bên trong thân máy Titan cứng cáp.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.8 inch Dynamic AMOLED 2X QHD+ (3120 x 1440), 1-120Hz' },
        { label: 'Mặt kính', value: 'Corning Gorilla Armor chống chói, độ sáng 2600 nits' },
        { label: 'Chip xử lý', value: 'Qualcomm Snapdragon 8 Gen 3 for Galaxy (4nm)' },
        { label: 'Camera sau', value: '200MP OIS + 50MP Tele 5x + 10MP Tele 3x + 12MP Góc siêu rộng' },
        { label: 'Camera trước', value: '12MP Dual Pixel AF' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc siêu nhanh 45W, sạc không dây 15W' },
        { label: 'Phụ kiện tích hợp', value: 'Bút S-Pen độ trễ 2.8ms (Bluetooth)' },
        { label: 'Kháng nước & bụi', value: 'IP68 · Khung viền Titan' },
        { label: 'Hệ điều hành', value: 'Android 14 / One UI 6.1 (cập nhật 7 năm)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=700', displayOrder: 2 },
        { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700', displayOrder: 3 },
      ],
      variants: [
        { color: 'Xám Titan', colorHex: '#8d8b87', ram: '12GB', rom: '256GB', price: 27990000, oldPrice: 33990000, stock: 30, sku: 'SS-S24U-GR-256' },
        { color: 'Đen Titan', colorHex: '#1c1c1e', ram: '12GB', rom: '512GB', price: 31990000, oldPrice: 37490000, stock: 18, sku: 'SS-S24U-BK-512' },
        { color: 'Tím Titan', colorHex: '#6b5b7b', ram: '12GB', rom: '256GB', price: 27990000, oldPrice: 33990000, stock: 14, sku: 'SS-S24U-VT-256' },
      ],
    },
    {
      name: 'Samsung Galaxy Z Fold6 5G',
      slug: 'samsung-galaxy-z-fold6',
      description:
        'Galaxy Z Fold6 mang thiết kế vuông vức hiện đại, mỏng chỉ 5.6mm khi mở ra và nhẹ 239g mang lại trải nghiệm cầm nắm thoải mái như một chiếc smartphone thanh truyền thống.\n\nMàn hình chính 7.6 inch hỗ trợ đa nhiệm 3 cửa sổ cùng lúc kết hợp bộ công cụ Galaxy AI dịch PDF, tóm tắt văn bản và phác thảo thành ảnh nghệ thuật.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình chính', value: '7.6 inch Foldable Dynamic AMOLED 2X, 120Hz, 2600 nits' },
        { label: 'Màn hình phụ', value: '6.3 inch Dynamic AMOLED 2X, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3 for Galaxy' },
        { label: 'Camera sau', value: '50MP OIS + 12MP Ultra Wide + 10MP Tele 3x' },
        { label: 'Camera trước', value: '10MP (ngoài) + 4MP (ẩn dưới màn hình)' },
        { label: 'Pin & Sạc', value: '4400 mAh, sạc nhanh 25W, sạc ngược không dây' },
        { label: 'Độ bền', value: 'Bản lề FlexHinge kép, khung Armor Aluminum, kháng nước IP48' },
        { label: 'Trọng lượng', value: '239g (mỏng 5.6mm khi mở / 12.1mm khi gập)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xám Metal', colorHex: '#6b7280', ram: '12GB', rom: '256GB', price: 38990000, oldPrice: 43990000, stock: 9, sku: 'SS-ZF6-GR-256' },
        { color: 'Xanh Navy', colorHex: '#1e3a8a', ram: '12GB', rom: '512GB', price: 42990000, oldPrice: 47990000, stock: 5, sku: 'SS-ZF6-NV-512' },
      ],
    },
    {
      name: 'Xiaomi 14 Ultra 5G Leica',
      slug: 'xiaomi-14-ultra',
      description:
        'Xiaomi 14 Ultra được đồng chế tác cùng Leica với cụm 4 ống kính Summilux cao cấp và cảm biến chính Sony LYT-900 kích thước 1 inch cho dải tương phản động cực rộng.\n\nKhẩu độ biến thiên vô cấp từ f/1.63 đến f/4.0 giúp kiểm soát độ sâu trường ảnh và ánh sao tự nhiên như máy ảnh chuyên nghiệp.\n\nĐi kèm màn hình AMOLED 2K cong nhẹ 4 cạnh và công nghệ sạc không dây HyperCharge 80W.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.73 inch C8 LTPO AMOLED WQHD+ (3200 x 1440), 120Hz, 3000 nits' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3 (4nm) + Tản nhiệt IceLoop hai kênh' },
        { label: 'Camera sau', value: '4 x 50MP Leica Summilux (Chính 1" f/1.63-4.0 + Tele 3.2x + Periscope 5x + Rộng)' },
        { label: 'Camera trước', value: '32MP quay 4K 60fps' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc có dây 90W, sạc không dây 80W' },
        { label: 'Kháng nước & bụi', value: 'IP68 · Mặt lưng da Nano Tech chống bám bẩn' },
        { label: 'Hệ điều hành', value: 'Xiaomi HyperOS (Android 14)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Trắng Gốm', colorHex: '#f3f4f6', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 14, sku: 'MI14U-WH-512' },
        { color: 'Đen Da', colorHex: '#18181b', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 10, sku: 'MI14U-BK-512' },
      ],
    },
    {
      name: 'OPPO Find X7 Ultra 5G',
      slug: 'oppo-find-x7-ultra',
      description:
        'OPPO Find X7 Ultra là mẫu smartphone đầu tiên trang bị hai ống kính tiềm vọng chuyên biệt (3x và 6x) được tinh chỉnh màu sắc bởi Hasselblad Master.\n\nThiết kế mặt lưng hai tông màu kết hợp kính và da thuần chay sang trọng, cùng động cơ rung X-Axis và sạc siêu nhanh SuperVOOC 100W sạc đầy 100% chỉ trong 26 phút.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.oppo.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.82 inch LTPO AMOLED QHD+, 120Hz, 4500 nits đỉnh điểm' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3, RAM LPDDR5X, UFS 4.0' },
        { label: 'Camera sau', value: '50MP 1" LYT-900 + 50MP Tele 3x + 50MP Tele 6x + 50MP Ultra Wide' },
        { label: 'Camera trước', value: '32MP Sony IMX709 AF' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc nhanh SuperVOOC 100W + Không dây 50W' },
        { label: 'Kháng nước & bụi', value: 'IP68 · Thanh gạt chế độ VIP bảo mật micro/camera' },
        { label: 'Hệ điều hành', value: 'ColorOS 14 (Android 14)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xanh Đại Dương', colorHex: '#1e3a5f', ram: '12GB', rom: '256GB', price: 24990000, oldPrice: 27990000, stock: 11, sku: 'OPPO-FX7U-BL-256' },
        { color: 'Nâu Sa Mạc', colorHex: '#92400e', ram: '16GB', rom: '512GB', price: 27490000, oldPrice: 30990000, stock: 7, sku: 'OPPO-FX7U-BR-512' },
      ],
    },
    {
      name: 'iPhone 15 Plus 128GB',
      slug: 'iphone-15-plus',
      description:
        'iPhone 15 Plus nổi bật với mặt kính pha màu pastel trẻ trung, cạnh viền bo cong mềm mại và màn hình Super Retina XDR 6.7 inch tích hợp Dynamic Island tiện lợi.\n\nCamera chính nâng cấp lên 48MP cho ảnh siêu nét gấp 4 lần cùng chế độ chụp chân dung thế hệ mới tự động nhận diện chủ thể.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED (2796 x 1290), Dynamic Island' },
        { label: 'Chip xử lý', value: 'Apple A16 Bionic (4nm)' },
        { label: 'Camera sau', value: '48MP Main f/1.6 (Zoom 2x quang học) + 12MP Ultra Wide' },
        { label: 'Camera trước', value: '12MP TrueDepth f/1.9' },
        { label: 'Pin & Sạc', value: '4383 mAh (phát video 26 giờ), cổng USB-C, MagSafe 15W' },
        { label: 'Kháng nước & bụi', value: 'IP68 · Kính Ceramic Shield' },
        { label: 'Hệ điều hành', value: 'iOS 17' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xanh Dương', colorHex: '#93c5fd', ram: '6GB', rom: '128GB', price: 21490000, oldPrice: 25990000, stock: 22, sku: 'IP15PL-BL-128' },
        { color: 'Hồng Pastel', colorHex: '#fbcfe8', ram: '6GB', rom: '256GB', price: 24490000, oldPrice: 28990000, stock: 16, sku: 'IP15PL-PK-256' },
        { color: 'Đen', colorHex: '#18181b', ram: '6GB', rom: '128GB', price: 21490000, oldPrice: 25990000, stock: 12, sku: 'IP15PL-BK-128' },
      ],
    },
    {
      name: 'Samsung Galaxy Z Flip5 5G',
      slug: 'samsung-galaxy-z-flip5',
      description:
        'Galaxy Z Flip5 là biểu tượng thời trang công nghệ với màn hình phụ Flex Window 3.4 inch cho phép trả lời tin nhắn, xem bản đồ, nghe nhạc và selfie trực tiếp bằng camera chính mà không cần mở máy.\n\nBản lề Flex mới giúp gập khít hoàn toàn hai nửa thân máy và đạt chuẩn kháng nước IPX8.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình chính', value: '6.7 inch Foldable Dynamic AMOLED 2X FHD+, 120Hz' },
        { label: 'Màn hình phụ', value: '3.4 inch Super AMOLED Flex Window (720 x 748)' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 2 for Galaxy' },
        { label: 'Camera sau', value: '12MP OIS Dual Pixel + 12MP Ultra Wide' },
        { label: 'Camera trước', value: '10MP f/2.2' },
        { label: 'Pin & Sạc', value: '3700 mAh, sạc nhanh 25W, sạc không dây 15W' },
        { label: 'Kháng nước & Độ bền', value: 'IPX8 · Kính Gorilla Glass Victus 2 · Khung Armor Aluminum' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xanh Mint', colorHex: '#a7f3d0', ram: '8GB', rom: '256GB', price: 17990000, oldPrice: 25990000, stock: 12, sku: 'SS-ZF5-MN-256' },
        { color: 'Tím Lavender', colorHex: '#ddd6fe', ram: '8GB', rom: '512GB', price: 19990000, oldPrice: 29990000, stock: 4, sku: 'SS-ZF5-LV-512' },
      ],
    },
    {
      name: 'Samsung Galaxy A55 5G 128GB',
      slug: 'samsung-galaxy-a55-5g',
      description:
        'Galaxy A55 5G sở hữu khung viền kim loại phay xước cao cấp cùng mặt lưng kính Gorilla Glass Victus+. Camera 50MP OIS chụp đêm Nightography sắc nét và bảo mật Samsung Knox Vault cấp phần cứng.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.6 inch Super AMOLED FHD+, 120Hz, Vision Booster' },
        { label: 'Chip xử lý', value: 'Exynos 1480 (4nm) GPU Xclipse 530' },
        { label: 'Camera sau', value: '50MP OIS + 12MP Góc siêu rộng + 5MP Macro' },
        { label: 'Camera trước', value: '32MP f/2.2' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc nhanh 25W' },
        { label: 'Kháng nước & bụi', value: 'IP67 · Khung kim loại nguyên khối' },
        { label: 'Hệ điều hành', value: 'Android 14 / One UI 6.1' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xanh Iceblue', colorHex: '#bae6fd', ram: '8GB', rom: '128GB', price: 9490000, oldPrice: 10990000, stock: 40, sku: 'SS-A55-IB-128' },
        { color: 'Xanh Navy', colorHex: '#1e293b', ram: '8GB', rom: '256GB', price: 10490000, oldPrice: 11990000, stock: 22, sku: 'SS-A55-NV-256' },
      ],
    },
    {
      name: 'Xiaomi 14T Pro 5G',
      slug: 'xiaomi-14t-pro',
      description:
        'Xiaomi 14T Pro trang bị hệ thống thấu kính Leica Summilux f/1.6 thu sáng vượt trội trong đêm, màn hình AI 144Hz siêu mượt và công suất sạc HyperCharge 120W sạc đầy 100% pin chỉ trong 19 phút.',
      isFeatured: false,
      isHotDeal: true,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.67 inch CrystalRes AMOLED 1.5K, 144Hz, 4000 nits' },
        { label: 'Chip xử lý', value: 'MediaTek Dimensity 9300+ (4nm)' },
        { label: 'Camera sau', value: '50MP Light Fusion 900 Leica + 50MP Tele 2.6x + 12MP Ultra Wide' },
        { label: 'Camera trước', value: '32MP' },
        { label: 'Pin & Sạc', value: '5000 mAh, HyperCharge 120W + Không dây 50W' },
        { label: 'Kháng nước & bụi', value: 'IP68' },
        { label: 'Hệ điều hành', value: 'Xiaomi HyperOS (tích hợp Google Gemini)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Titan Xám', colorHex: '#71717a', ram: '12GB', rom: '512GB', price: 15990000, oldPrice: 17990000, stock: 26, sku: 'MI14TP-GR-512' },
        { color: 'Titan Đen', colorHex: '#18181b', ram: '12GB', rom: '256GB', price: 14490000, oldPrice: 16990000, stock: 16, sku: 'MI14TP-BK-256' },
      ],
    },
    {
      name: 'Xiaomi Redmi Note 13 Pro 5G',
      slug: 'xiaomi-redmi-note-13-pro-5g',
      description:
        'Smartphone tầm trung quốc dân với cảm biến camera 200MP chống rung OIS, màn hình AMOLED 1.5K 120Hz viền siêu mỏng bảo vệ mắt Dolby Vision và cảm biến vân tay dưới màn hình.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.67 inch CrystalRes AMOLED 1.5K, 120Hz, Gorilla Glass Victus' },
        { label: 'Chip xử lý', value: 'Qualcomm Snapdragon 7s Gen 2 (4nm)' },
        { label: 'Camera sau', value: '200MP OIS (zoom 4x không mất nét) + 8MP + 2MP' },
        { label: 'Camera trước', value: '16MP' },
        { label: 'Pin & Sạc', value: '5100 mAh, sạc nhanh Turbo 67W (kèm củ sạc trong hộp)' },
        { label: 'Âm thanh & Cổng', value: 'Loa kép Dolby Atmos, Jack tai nghe 3.5mm, Hồng ngoại' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Midnight', colorHex: '#18181b', ram: '8GB', rom: '256GB', price: 7990000, oldPrice: 9490000, stock: 35, sku: 'RN13P-BK-256' },
        { color: 'Tím Aurora', colorHex: '#c4b5fd', ram: '12GB', rom: '512GB', price: 9490000, oldPrice: 10990000, stock: 18, sku: 'RN13P-PP-512' },
      ],
    },
    {
      name: 'OPPO Reno 12 Pro 5G',
      slug: 'oppo-reno-12-pro',
      description:
        'Chuyên gia chân dung AI với bộ công cụ AI Eraser 2.0 xóa vật thể thông minh, AI Clear Face phục hồi nét khuôn mặt khi chụp nhóm và màn hình cong 4 cạnh vô cực.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.oppo.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Infinite View AMOLED FHD+, 120Hz, Gorilla Glass Victus 2' },
        { label: 'Chip xử lý', value: 'MediaTek Dimensity 7300-Energy (4nm)' },
        { label: 'Camera sau', value: '50MP Sony LYT-600 OIS + 50MP Chân dung Tele 2x + 8MP' },
        { label: 'Camera trước', value: '50MP AF quay video 4K' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc siêu nhanh SuperVOOC 80W' },
        { label: 'Kháng nước & Độ bền', value: 'IP65 · Cảm ứng kháng nước · Kính cường lực 360°' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Bạc Vũ Trụ', colorHex: '#e2e8f0', ram: '12GB', rom: '512GB', price: 14990000, oldPrice: 18990000, stock: 15, sku: 'OPPO-RN12P-SV-512' },
        { color: 'Nâu Ánh Kim', colorHex: '#78350f', ram: '12GB', rom: '512GB', price: 14990000, oldPrice: 18990000, stock: 11, sku: 'OPPO-RN12P-BR-512' },
      ],
    },
    {
      name: 'Apple Watch Ultra 2 GPS + Cellular',
      slug: 'apple-watch-ultra-2',
      description:
        'Apple Watch Ultra 2 được chế tác dành cho thể thao mạo hiểm và lặn biển chuyên sâu với vỏ Titan hàng không 49mm, màn hình Sapphire độ sáng 3000 nits dễ đọc dưới nắng gắt và GPS băng tần kép cực kỳ chính xác.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Kích thước & Vỏ', value: '49mm Titanium chuẩn hàng không, mặt kính Sapphire phẳng' },
        { label: 'Màn hình', value: 'Always-On Retina LTPO OLED, độ sáng tối đa 3000 nits' },
        { label: 'Chip xử lý', value: 'Apple S9 SiP (hỗ trợ cử chỉ Chạm hai lần Double Tap)' },
        { label: 'Thời lượng pin', value: 'Lên đến 36 giờ dùng thường / 72 giờ chế độ Nguồn điện thấp' },
        { label: 'Độ bền & Kháng nước', value: 'Chống nước 100m (WR100), lặn sâu 40m (EN13319), MIL-STD 810H' },
        { label: 'Kết nối & Cảm biến', value: 'GPS L1+L5, LTE eSIM, ECG, SpO2, Đo độ sâu & nhiệt độ nước' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Dây Alpine Cam', colorHex: '#f97316', ram: 'N/A', rom: '64GB', price: 19490000, oldPrice: 21990000, stock: 15, sku: 'AWU2-OR-64' },
        { color: 'Dây Ocean Xanh', colorHex: '#1d4ed8', ram: 'N/A', rom: '64GB', price: 19490000, oldPrice: 21990000, stock: 10, sku: 'AWU2-BL-64' },
      ],
    },
    {
      name: 'Apple Watch Series 10 46mm GPS',
      slug: 'apple-watch-series-10',
      description:
        'Apple Watch Series 10 đánh dấu bước ngoặt thiết kế mỏng nhẹ nhất từ trước tới nay (chỉ 9.7mm) cùng màn hình OLED góc nhìn rộng giúp xem thông báo rõ ràng hơn ở mọi góc nghiêng.\n\nTích hợp cảm biến đo độ sâu 6m khi bơi lội, theo dõi dấu hiệu ngưng thở khi ngủ và sạc siêu nhanh đạt 80% chỉ trong 30 phút.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.apple.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Kích thước', value: '46mm (mỏng 9.7mm) · Vỏ Nhôm bóng Jet Black / Bạc' },
        { label: 'Màn hình', value: 'Wide-angle OLED LTPO3 Always-On, 2000 nits' },
        { label: 'Chip xử lý', value: 'Apple S10 SiP 64-bit lõi kép' },
        { label: 'Sức khỏe & Thể thao', value: 'Nhịp tim, ECG, phát hiện ngã/va chạm, ngưng thở khi ngủ' },
        { label: 'Pin & Sạc nhanh', value: '18 giờ tiêu chuẩn (36 giờ tiết kiệm pin), sạc 0-80% trong 30 phút' },
        { label: 'Kháng nước', value: '50m (WR50) · Cảm biến độ sâu & nhiệt độ nước' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Jet Black', colorHex: '#111827', ram: 'N/A', rom: '46mm', price: 10990000, oldPrice: 12490000, stock: 20, sku: 'AWS10-BK-46' },
        { color: 'Vàng Hồng', colorHex: '#f4a29e', ram: 'N/A', rom: '42mm', price: 10290000, oldPrice: 11990000, stock: 12, sku: 'AWS10-RG-42' },
      ],
    },
    {
      name: 'Samsung Galaxy Watch6 Classic 47mm',
      slug: 'samsung-galaxy-watch6-classic',
      description:
        'Galaxy Watch6 Classic mang trở lại vòng bezel xoay vật lý bằng thép không gỉ chuẩn đồng hồ cơ truyền thống. Trang bị cảm biến BioActive 3 trong 1 theo dõi nhịp tim, đo điện tâm đồ và phân tích tỷ lệ cơ/mỡ cơ thể BIA ngay trên cổ tay.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.5 inch Super AMOLED (480 x 480), Kính Sapphire Crystal' },
        { label: 'Chất liệu vỏ', value: 'Thép không gỉ 47mm · Vòng bezel xoay cơ học' },
        { label: 'Chip & Bộ nhớ', value: 'Exynos W930 · RAM 2GB · Bộ nhớ 16GB' },
        { label: 'Cảm biến sức khỏe', value: 'BioActive (Nhịp tim quang học, ECG, BIA thành phần cơ thể)' },
        { label: 'Pin & Sạc', value: '425 mAh, dùng 30-40 giờ, sạc nhanh không dây WPC' },
        { label: 'Độ bền', value: 'Kháng nước 5ATM + IP68 + Chuẩn quân đội MIL-STD-810H' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#1f2937', ram: '2GB', rom: '16GB', price: 5990000, oldPrice: 8990000, stock: 24, sku: 'SGW6C-BK-47' },
        { color: 'Bạc Ánh Kim', colorHex: '#d1d5db', ram: '2GB', rom: '16GB', price: 5990000, oldPrice: 8990000, stock: 14, sku: 'SGW6C-SV-47' },
      ],
    },
    {
      name: 'Garmin Forerunner 965 AMOLED',
      slug: 'garmin-forerunner-965',
      description:
        'Đồng hồ GPS chuyên nghiệp dành cho vận động viên chạy bộ marathon và ba môn phối hợp Triathlon. Màn hình AMOLED siêu sáng đi kèm khung viền Titanium siêu nhẹ và bản đồ địa hình màu tích hợp sẵn trên đồng hồ.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.garmin.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.4 inch AMOLED cảm ứng (454 x 454), Gorilla Glass 3 DX' },
        { label: 'Chất liệu viền', value: 'Titanium siêu nhẹ · Trọng lượng 53g' },
        { label: 'Thời lượng pin', value: 'Lên đến 23 ngày (Smartwatch) / 31 giờ (Chế độ GPS)' },
        { label: 'Định vị vệ tinh', value: 'GPS đa băng tần (SatIQ tự động tối ưu pin & độ chính xác)' },
        { label: 'Tính năng tập luyện', value: 'Training Readiness, HRV Status, Bản đồ màu toàn cầu, Garmin Pay' },
        { label: 'Bộ nhớ & Kháng nước', value: '32GB lưu nhạc offline · Kháng nước 5ATM (50m)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Carbon', colorHex: '#111827', ram: 'N/A', rom: '32GB', price: 15490000, oldPrice: 16990000, stock: 9, sku: 'GFR965-BK' },
        { color: 'Trắng Vàng Chanh', colorHex: '#f3f4f6', ram: 'N/A', rom: '32GB', price: 15490000, oldPrice: 16990000, stock: 6, sku: 'GFR965-WH' },
      ],
    },
    {
      name: 'Apple AirPods Pro 2 USB-C',
      slug: 'airpods-pro-2-usbc',
      description:
        'AirPods Pro thế hệ 2 phiên bản hộp sạc MagSafe USB-C được trang bị chip Apple H2 giúp khử ồn chủ động ANC mạnh gấp 2 lần thế hệ trước.\n\nTính năng Âm thanh Thích ứng (Adaptive Audio) tự động cân bằng giữa chống ồn và xuyên âm theo môi trường xung quanh, kết hợp chuẩn kháng bụi/nước IP54 cho cả tai nghe và hộp sạc.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Chip âm thanh', value: 'Apple H2 (tai nghe) + Chip U1 tìm chính xác (hộp sạc)' },
        { label: 'Công nghệ chống ồn', value: 'ANC chủ động x2 · Xuyên âm · Nhận biết hội thoại' },
        { label: 'Âm thanh không gian', value: 'Spatial Audio cá nhân hóa + Dolby Atmos' },
        { label: 'Thời lượng pin', value: '6 giờ nghe liên tục (30 giờ kèm hộp sạc MagSafe)' },
        { label: 'Cổng & Sạc', value: 'USB-C, sạc không dây MagSafe / Apple Watch / Qi' },
        { label: 'Kháng bụi & nước', value: 'IP54 (chống bụi, mồ hôi và nước bắn)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Trắng', colorHex: '#ffffff', ram: 'N/A', rom: 'USB-C', price: 5190000, oldPrice: 6190000, stock: 45, sku: 'APP2-USBC' },
      ],
    },
    {
      name: 'Sony WH-1000XM5 Chống Ồn',
      slug: 'sony-wh-1000xm5',
      description:
        'Sony WH-1000XM5 thiết lập chuẩn mực mới cho tai nghe chống ồn chụp tai với hệ thống 8 micro điều khiển bởi hai bộ vi xử lý V1 và HD QN1.\n\nĐệm tai da mềm mại siêu nhẹ (chỉ 250g) cùng khả năng kết nối 2 thiết bị cùng lúc Multipoint và hỗ trợ codec Hi-Res Audio LDAC, DSEE Extreme.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.sony.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Màng loa (Driver)', value: '30mm vòm sợi carbon thiết kế mới' },
        { label: 'Chống ồn chủ động', value: 'Bộ xử lý kép QN1 + V1 (8 micro khử ồn & đàm thoại AI)' },
        { label: 'Codec hỗ trợ', value: 'LDAC (Hi-Res Audio Wireless), AAC, SBC, DSEE Extreme' },
        { label: 'Thời lượng pin', value: '30 giờ (bật ANC) / 40 giờ (tắt ANC)' },
        { label: 'Sạc nhanh', value: 'USB-C PD: sạc 3 phút nghe được 3 giờ' },
        { label: 'Kết nối & Trọng lượng', value: 'Bluetooth 5.2 (Multipoint 2 thiết bị), Jack 3.5mm · 250g' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Nhám', colorHex: '#18181b', ram: 'N/A', rom: 'Bluetooth 5.2', price: 6990000, oldPrice: 8490000, stock: 20, sku: 'SONY-XM5-BK' },
        { color: 'Bạc Platinum', colorHex: '#e5e7eb', ram: 'N/A', rom: 'Bluetooth 5.2', price: 6990000, oldPrice: 8490000, stock: 14, sku: 'SONY-XM5-SV' },
      ],
    },
    {
      name: 'Marshall Major IV Bluetooth',
      slug: 'marshall-major-iv',
      description:
        'Marshall Major IV mang thiết kế cổ điển đặc trưng với lớp vỏ vân da kết hợp nút điều khiển đa hướng bằng đồng thau sang trọng.\n\nThời lượng pin ấn tượng lên tới hơn 80 giờ phát nhạc không dây liên tục (hơn 3 ngày sử dụng) cùng khả năng sạc không dây Qi tiện lợi và cơ chế gập gọn 3D.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.marshall.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Màng loa (Driver)', value: '40mm Dynamic tùy chỉnh âm thanh Marshall Signature' },
        { label: 'Dải tần đáp ứng', value: '20 Hz – 20.000 Hz · Trở kháng 32 Ω' },
        { label: 'Thời lượng pin', value: '80+ giờ phát nhạc không dây liên tục' },
        { label: 'Sạc nhanh & Không dây', value: 'USB-C (15 phút sạc nghe 15 giờ) + Hỗ trợ sạc không dây Qi' },
        { label: 'Kết nối & Điều khiển', value: 'Bluetooth 5.0 + Jack 3.5mm (chia sẻ nhạc) · Nút Joystick đa hướng' },
        { label: 'Trọng lượng', value: '165g · Thiết kế gập gọn' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#18181b', ram: 'N/A', rom: '80h Pin', price: 3690000, oldPrice: 4290000, stock: 28, sku: 'MAR-M4-BK' },
        { color: 'Nâu Vintage', colorHex: '#78350f', ram: 'N/A', rom: '80h Pin', price: 3790000, oldPrice: 4390000, stock: 3, sku: 'MAR-M4-BR' },
      ],
    },
    {
      name: 'Pin sạc dự phòng Anker Prime 20.000mAh 200W',
      slug: 'anker-prime-20000mah-200w',
      description:
        'Anker Prime 200W là dòng pin dự phòng cao cấp nhất của Anker, tích hợp màn hình LCD kỹ thuật số hiển thị công suất ra/vào thời gian thực và dung lượng pin còn lại.\n\nHai cổng USB-C PD 3.1 đạt công suất tối đa 100W mỗi cổng giúp sạc nhanh cùng lúc 2 chiếc MacBook Pro hoặc điện thoại, đồng thời tự nạp lại đầy pin siêu tốc với công suất vào 100W chỉ trong 1 giờ 15 phút.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.anker.id,
      categoryId: categories['phu-kien'].id,
      specs: [
        { label: 'Dung lượng pin', value: '20.000 mAh (72Wh — Đạt chuẩn mang lên máy bay)' },
        { label: 'Tổng công suất đầu ra', value: '200W Max (2x USB-C PD 100W + 1x USB-A 65W)' },
        { label: 'Công suất sạc vào', value: '100W Max qua USB-C (đầy pin trong ~75 phút)' },
        { label: 'Màn hình hiển thị', value: 'Màn hình LCD thông minh (theo dõi Watt & thời gian sạc)' },
        { label: 'Công nghệ an toàn', value: 'ActiveShield 2.0 kiểm tra nhiệt độ 3 triệu lần/ngày' },
        { label: 'Kích thước & Trọng lượng', value: '126.9 × 54.6 × 49.6 mm · 540g' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=700', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Nhám', colorHex: '#111827', ram: 'N/A', rom: '200W', price: 2490000, oldPrice: 2990000, stock: 4, sku: 'ANK-P200-BK' },
        { color: 'Xám Bạc', colorHex: '#94a3b8', ram: 'N/A', rom: '200W', price: 2490000, oldPrice: 2990000, stock: 12, sku: 'ANK-P200-SV' },
      ],
    },
    {
      name: '[TEST] Cáp sạc nhanh USB-C Test Thanh Toán (2.000đ)',
      slug: 'san-pham-test-2000d',
      description:
        'Sản phẩm mẫu giá 2.000đ (miễn phí vận chuyển) dùng để kiểm thử luồng đặt hàng và thanh toán chuyển khoản VietQR / SePay Webhook hoặc Ví MoMo.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.anker.id,
      categoryId: categories['phu-kien'].id,
      specs: [
        { label: 'Mục đích', value: 'Kiểm thử thanh toán VietQR / SePay Webhook (2.000đ)' },
        { label: 'Phí vận chuyển', value: 'Miễn phí 0đ khi đặt riêng sản phẩm test' },
        { label: 'Chiều dài', value: '1.2m Bọc dù siêu bền' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=700', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Test', colorHex: '#111827', ram: 'N/A', rom: 'Test 2K', price: 2000, oldPrice: 2000, stock: 99, sku: 'TEST-2000-01' },
      ],
    },
  ];

  const createdProducts = [];
  for (const p of productsPayload) {
    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        specs: p.specs,
        isFeatured: p.isFeatured,
        isHotDeal: p.isHotDeal,
        brandId: p.brandId,
        categoryId: p.categoryId,
        images: { create: p.images },
        variants: { create: p.variants },
      },
      include: { variants: true },
    });
    createdProducts.push(created);
  }

  console.log(`✅ Đã tạo ${createdProducts.length} sản phẩm với thông số chi tiết đầy đủ`);

  // 6. Tạo 34 Đơn hàng rải đều 12 tháng của năm hiện tại
  const now = new Date();
  const currentYear = now.getFullYear();
  const maxMonth = now.getMonth();

  const monthDate = (monthIndex, day = 15) => {
    const safeMonth = Math.min(monthIndex, maxMonth);
    const safeDay = safeMonth === maxMonth ? Math.min(day, Math.max(1, now.getDate() - 1)) : day;
    return new Date(currentYear, safeMonth, safeDay, 10, 30, 0);
  };

  const orderPlans = [
    { m: 0, day: 10, custIdx: 1, items: [[1, 0, 1], [16, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 0, day: 22, custIdx: 2, items: [[2, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 1, day: 8, custIdx: 3, items: [[0, 0, 1], [19, 0, 2]], status: 'DELIVERED', gw: 'momo' },
    { m: 1, day: 19, custIdx: 4, items: [[17, 0, 2]], status: 'DELIVERED', gw: 'sepay' },
    { m: 2, day: 5, custIdx: 5, items: [[3, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 2, day: 17, custIdx: 6, items: [[4, 0, 1], [18, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 2, day: 25, custIdx: 7, items: [[12, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 3, day: 11, custIdx: 1, items: [[0, 1, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 3, day: 21, custIdx: 3, items: [[7, 0, 1], [16, 0, 1]], status: 'PAID', gw: 'sepay' },
    { m: 4, day: 6, custIdx: 2, items: [[2, 1, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 4, day: 18, custIdx: 4, items: [[10, 0, 2], [19, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 4, day: 27, custIdx: 5, items: [[13, 0, 1]], status: 'CANCELLED', gw: 'cod' },
    { m: 5, day: 9, custIdx: 6, items: [[1, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 5, day: 20, custIdx: 7, items: [[5, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 6, day: 12, custIdx: 1, items: [[0, 0, 1], [16, 0, 2]], status: 'DELIVERED', gw: 'sepay' },
    { m: 6, day: 24, custIdx: 3, items: [[9, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 7, day: 7, custIdx: 2, items: [[3, 1, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 7, day: 16, custIdx: 4, items: [[6, 0, 1], [14, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 8, day: 4, custIdx: 5, items: [[2, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 8, day: 18, custIdx: 6, items: [[11, 0, 1], [18, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 9, day: 8, custIdx: 7, items: [[0, 0, 2]], status: 'DELIVERED', gw: 'sepay' },
    { m: 9, day: 15, custIdx: 0, items: [[1, 0, 1], [16, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 9, day: 26, custIdx: 1, items: [[4, 0, 1]], status: 'CANCELLED', gw: 'cod' },
    { m: 10, day: 5, custIdx: 2, items: [[0, 2, 1], [13, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 10, day: 14, custIdx: 0, items: [[2, 0, 1], [19, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 10, day: 22, custIdx: 4, items: [[15, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 10, day: 28, custIdx: 5, items: [[8, 0, 2]], status: 'PAID', gw: 'momo' },
    { m: 11, day: 1, custIdx: 0, items: [[0, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 11, day: 2, custIdx: 3, items: [[2, 1, 1], [16, 0, 1]], status: 'PAID', gw: 'sepay' },
    { m: 11, day: 3, custIdx: 0, items: [[1, 0, 1], [17, 0, 1]], status: 'SHIPPING', gw: 'momo' },
    { m: 11, day: 4, custIdx: 6, items: [[4, 0, 1]], status: 'PROCESSING', gw: 'sepay' },
    { m: 11, day: 5, custIdx: 0, items: [[7, 0, 1]], status: 'PENDING', gw: 'sepay' },
    { m: 11, day: 6, custIdx: 7, items: [[12, 0, 1], [19, 0, 1]], status: 'PENDING', gw: 'cod' },
    { m: 11, day: 6, custIdx: 0, items: [[10, 0, 1]], status: 'CANCELLED', gw: 'cod' },
  ];

  let orderCount = 0;
  for (const plan of orderPlans) {
    const cust = customers[plan.custIdx];
    const orderItemsData = [];
    let totalAmount = 0;

    for (const [prodIdx, varIdx, qty] of plan.items) {
      const prod = createdProducts[prodIdx];
      const variant = prod.variants[varIdx] || prod.variants[0];
      const price = Number(variant.price);
      totalAmount += price * qty;
      orderItemsData.push({
        variantId: variant.id,
        quantity: qty,
        priceSnapshot: variant.price,
      });
    }

    const paymentStatus =
      plan.status === 'DELIVERED' ||
      plan.status === 'PAID' ||
      plan.status === 'PROCESSING' ||
      (plan.status === 'SHIPPING' && plan.gw !== 'cod')
        ? 'SUCCESS'
        : plan.status === 'CANCELLED'
        ? 'FAILED'
        : 'PENDING';

    const createdAt = monthDate(plan.m, plan.day);
    orderCount += 1;

    await prisma.order.create({
      data: {
        userId: cust.id,
        addressId: cust.addresses[0].id,
        status: plan.status,
        totalAmount,
        paymentMethod: plan.gw,
        createdAt,
        updatedAt: createdAt,
        items: { create: orderItemsData },
        payment: {
          create: {
            gateway: plan.gw,
            transactionId:
              paymentStatus === 'SUCCESS'
                ? `${plan.gw.toUpperCase()}-${100000 + orderCount}`
                : null,
            amount: totalAmount,
            status: paymentStatus,
            createdAt,
          },
        },
      },
    });
  }

  console.log(`✅ Đã tạo ${orderCount} đơn hàng trải đều 12 tháng năm ${currentYear}`);

  // 7. Tạo Đánh giá mẫu phong phú cho nhiều sản phẩm
  await prisma.review.createMany({
    data: [
      {
        userId: customers[0].id,
        productId: createdProducts[0].id,
        rating: 5,
        comment: 'iPhone 16 Pro Max màn hình 6.9 inch cực đã, nút Camera Control rất tiện khi chụp nhanh!',
      },
      {
        userId: customers[1].id,
        productId: createdProducts[0].id,
        rating: 5,
        comment: 'Màu Titan Sa Mạc nhìn ngoài thực tế rất sang, giao hàng hỏa tốc 2h chuẩn giờ.',
      },
      {
        userId: customers[0].id,
        productId: createdProducts[1].id,
        rating: 5,
        comment: 'iPhone 15 Pro Max khung titan cầm nhẹ, camera zoom 5x sắc nét. Giá tại MobileStore quá tốt!',
      },
      {
        userId: customers[2].id,
        productId: createdProducts[2].id,
        rating: 5,
        comment: 'Galaxy AI dịch thuật và khoanh tròn tìm kiếm quá tiện, bút S-Pen ghi chú mượt.',
      },
      {
        userId: customers[3].id,
        productId: createdProducts[2].id,
        rating: 4,
        comment: 'Màn hình chống chói ngoài trời nắng rất rõ, pin trâu dùng cả ngày không hết.',
      },
      {
        userId: customers[5].id,
        productId: createdProducts[3].id,
        rating: 5,
        comment: 'Galaxy Z Fold6 mỏng nhẹ hơn đời trước rõ rệt, làm việc trên màn hình lớn cực sướng.',
      },
      {
        userId: customers[6].id,
        productId: createdProducts[4].id,
        rating: 5,
        comment: 'Camera Leica trên Xiaomi 14 Ultra chụp chân dung tách phông tự nhiên như máy cơ.',
      },
      {
        userId: customers[7].id,
        productId: createdProducts[5].id,
        rating: 5,
        comment: 'OPPO Find X7 Ultra sạc 100W cực nhanh, cụm 2 camera tiềm vọng chụp xa rất nét.',
      },
      {
        userId: customers[4].id,
        productId: createdProducts[6].id,
        rating: 5,
        comment: 'iPhone 15 Plus pin rất trâu, màu xanh pastel nhẹ nhàng đẹp mắt.',
      },
      {
        userId: customers[7].id,
        productId: createdProducts[12].id,
        rating: 5,
        comment: 'Apple Watch Ultra 2 pin khỏe hơn hẳn bản thường, đi chạy trail GPS cực chuẩn.',
      },
      {
        userId: customers[4].id,
        productId: createdProducts[14].id,
        rating: 5,
        comment: 'Vòng xoay bezel của Galaxy Watch6 Classic bấm rất đã tay, đeo đi làm rất lịch sự.',
      },
      {
        userId: customers[5].id,
        productId: createdProducts[16].id,
        rating: 5,
        comment: 'AirPods Pro 2 USB-C chống ồn tốt, chuyển đổi giữa MacBook và iPhone cực mượt.',
      },
      {
        userId: customers[4].id,
        productId: createdProducts[17].id,
        rating: 5,
        comment: 'Tai nghe Sony WH-1000XM5 chống ồn đỉnh cao, đeo cả ngày đi làm rất êm tai.',
      },
      {
        userId: customers[6].id,
        productId: createdProducts[18].id,
        rating: 5,
        comment: 'Marshall Major IV nghe rock bass cực lực, pin dùng cả tuần mới phải sạc 1 lần.',
      },
      {
        userId: customers[0].id,
        productId: createdProducts[19].id,
        rating: 5,
        comment: 'Sạc dự phòng Anker Prime sạc được cả laptop 100W, màn hình LCD xem thông số rất tiện.',
      },
    ],
  });

  console.log('✅ Đã tạo 15 đánh giá chi tiết');
  console.log('🎉 Seeding hoàn tất thành công!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi chạy seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
