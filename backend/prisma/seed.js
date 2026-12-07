import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seeding dữ liệu phong phú cho Storefront & Admin...');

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

  // 5. Tạo 20 Sản phẩm phong phú
  const productsPayload = [
    {
      name: 'iPhone 16 Pro Max 256GB',
      slug: 'iphone-16-pro-max',
      description: 'Màn hình Super Retina XDR 6.9 inch lớn nhất từ trước đến nay, nút Camera Control mới, chip A18 Pro hiệu năng đột phá và quay video 4K 120fps Dolby Vision.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.9 inch Super Retina XDR OLED, 120Hz' },
        { label: 'Chip xử lý', value: 'Apple A18 Pro (3nm thế hệ 2)' },
        { label: 'Camera sau', value: '48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto' },
        { label: 'Pin & Sạc', value: '4685 mAh, USB-C, MagSafe 25W' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1696446702183-f4c56dbf6e94?w=600', displayOrder: 2 },
      ],
      variants: [
        { color: 'Titan Sa Mạc', colorHex: '#c7a98c', ram: '8GB', rom: '256GB', price: 33990000, oldPrice: 36990000, stock: 22, sku: 'IP16PM-DS-256' },
        { color: 'Titan Sa Mạc', colorHex: '#c7a98c', ram: '8GB', rom: '512GB', price: 39990000, oldPrice: 42990000, stock: 10, sku: 'IP16PM-DS-512' },
        { color: 'Titan Đen', colorHex: '#1c1c1e', ram: '8GB', rom: '256GB', price: 33990000, oldPrice: 36990000, stock: 18, sku: 'IP16PM-BK-256' },
      ],
    },
    {
      name: 'iPhone 15 Pro Max',
      slug: 'iphone-15-pro-max',
      description: 'Khung Titan chuẩn hàng không vũ trụ, chip A17 Pro mạnh mẽ, camera tiềm vọng 5x đỉnh cao và cổng USB-C tốc độ 10Gbps.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED, 120Hz ProMotion' },
        { label: 'Chip xử lý', value: 'Apple A17 Pro (3nm)' },
        { label: 'Camera sau', value: '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto' },
        { label: 'Pin & Sạc', value: '4422 mAh, USB-C sạc nhanh 27W' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1695048133021-9533c66fce3b?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600', displayOrder: 2 },
      ],
      variants: [
        { color: 'Titan Tự Nhiên', colorHex: '#b5a898', ram: '8GB', rom: '256GB', price: 29490000, oldPrice: 34990000, stock: 25, sku: 'IP15PM-NT-256' },
        { color: 'Titan Tự Nhiên', colorHex: '#b5a898', ram: '8GB', rom: '512GB', price: 34990000, oldPrice: 39990000, stock: 15, sku: 'IP15PM-NT-512' },
        { color: 'Titan Xanh', colorHex: '#394a5b', ram: '8GB', rom: '256GB', price: 29490000, oldPrice: 34990000, stock: 20, sku: 'IP15PM-BL-256' },
      ],
    },
    {
      name: 'Samsung Galaxy S24 Ultra 5G',
      slug: 'samsung-galaxy-s24-ultra-5g',
      description: 'Tích hợp quyền năng Galaxy AI, camera mắt thần 200MP zoom 100x, bút S-Pen tiện dụng, khung viền Titan siêu bền.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.8 inch Dynamic AMOLED 2X QHD+, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3 for Galaxy' },
        { label: 'Camera sau', value: '200MP + 50MP Tele 5x + 10MP Tele 3x + 12MP' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc nhanh 45W' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600', displayOrder: 2 },
      ],
      variants: [
        { color: 'Xám Titan', colorHex: '#8d8b87', ram: '12GB', rom: '256GB', price: 27990000, oldPrice: 33990000, stock: 30, sku: 'SS-S24U-GR-256' },
        { color: 'Đen Titan', colorHex: '#1c1c1e', ram: '12GB', rom: '512GB', price: 31990000, oldPrice: 37490000, stock: 18, sku: 'SS-S24U-BK-512' },
      ],
    },
    {
      name: 'Samsung Galaxy Z Fold6 5G',
      slug: 'samsung-galaxy-z-fold6',
      description: 'Điện thoại gập siêu mỏng nhẹ với màn hình chính 7.6 inch, Galaxy AI tối ưu cho công việc đa nhiệm và bản lề Armor Aluminum.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '7.6 inch Dynamic AMOLED 2X + 6.3 inch phụ' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3 for Galaxy' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Xám Metal', colorHex: '#6b7280', ram: '12GB', rom: '256GB', price: 38990000, oldPrice: 43990000, stock: 9, sku: 'SS-ZF6-GR-256' },
        { color: 'Xanh Navy', colorHex: '#1e3a8a', ram: '12GB', rom: '512GB', price: 42990000, oldPrice: 47990000, stock: 5, sku: 'SS-ZF6-NV-512' },
      ],
    },
    {
      name: 'Xiaomi 14 Ultra 5G Leica',
      slug: 'xiaomi-14-ultra',
      description: 'Hệ thống 4 camera Leica Summilux 50MP đỉnh cao thế hệ mới, cảm biến chính 1 inch LYT-900, màn hình cong AMOLED 2K 120Hz.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.73 inch LTPO AMOLED 2K, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3' },
        { label: 'Camera', value: '4 x 50MP Leica Summilux' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Trắng Gốm', colorHex: '#f3f4f6', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 14, sku: 'MI14U-WH-512' },
        { color: 'Đen Da', colorHex: '#18181b', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 10, sku: 'MI14U-BK-512' },
      ],
    },
    {
      name: 'OPPO Find X7 Ultra 5G',
      slug: 'oppo-find-x7-ultra',
      description: 'Flagship nhiếp ảnh với camera tiềm vọng kép Hasselblad, cảm biến Sony LYT-900 1 inch và sạc siêu nhanh SuperVOOC 100W.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.oppo.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.82 inch LTPO AMOLED QHD+, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3' },
        { label: 'Camera', value: '4 x 50MP Hasselblad Master' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Xanh Đại Dương', colorHex: '#1e3a5f', ram: '12GB', rom: '256GB', price: 24990000, oldPrice: 27990000, stock: 11, sku: 'OPPO-FX7U-BL-256' },
      ],
    },
    {
      name: 'iPhone 15 Plus 128GB',
      slug: 'iphone-15-plus',
      description: 'Màn hình lớn 6.7 inch rực rỡ với Dynamic Island, camera chính 48MP và thời lượng pin bền bỉ cả ngày.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED' },
        { label: 'Chip xử lý', value: 'Apple A16 Bionic' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Xanh Dương', colorHex: '#93c5fd', ram: '6GB', rom: '128GB', price: 21490000, oldPrice: 25990000, stock: 22, sku: 'IP15PL-BL-128' },
        { color: 'Hồng Pastel', colorHex: '#fbcfe8', ram: '6GB', rom: '256GB', price: 24490000, oldPrice: 28990000, stock: 16, sku: 'IP15PL-PK-256' },
      ],
    },
    {
      name: 'Samsung Galaxy Z Flip5 5G',
      slug: 'samsung-galaxy-z-flip5',
      description: 'Thiết kế gập vỏ sò thời thượng với màn hình phụ Flex Window 3.4 inch lớn nhất từ trước đến nay.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình chính', value: '6.7 inch Foldable Dynamic AMOLED 2X' },
        { label: 'Màn hình phụ', value: '3.4 inch Super AMOLED Flex Window' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Xanh Mint', colorHex: '#a7f3d0', ram: '8GB', rom: '256GB', price: 17990000, oldPrice: 25990000, stock: 12, sku: 'SS-ZF5-MN-256' },
        { color: 'Tím Lavender', colorHex: '#ddd6fe', ram: '8GB', rom: '512GB', price: 19990000, oldPrice: 29990000, stock: 4, sku: 'SS-ZF5-LV-512' },
      ],
    },
    {
      name: 'Samsung Galaxy A55 5G 128GB',
      slug: 'samsung-galaxy-a55-5g',
      description: 'Khung viền kim loại sang trọng, kháng nước IP67, camera Nightography 50MP OIS chụp đêm ấn tượng.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.6 inch Super AMOLED FHD+, 120Hz' },
        { label: 'Chip xử lý', value: 'Exynos 1480 (4nm)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Xanh Iceblue', colorHex: '#bae6fd', ram: '8GB', rom: '128GB', price: 9490000, oldPrice: 10990000, stock: 40, sku: 'SS-A55-IB-128' },
      ],
    },
    {
      name: 'Xiaomi 14T Pro 5G',
      slug: 'xiaomi-14t-pro',
      description: 'Ống kính Leica Summilux thế hệ mới, vi xử lý Dimensity 9300+ siêu mạnh và sạc nhanh HyperCharge 120W đầy pin trong 19 phút.',
      isFeatured: false,
      isHotDeal: true,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.67 inch AMOLED 1.5K, 144Hz' },
        { label: 'Chip xử lý', value: 'MediaTek Dimensity 9300+' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Titan Xám', colorHex: '#71717a', ram: '12GB', rom: '512GB', price: 15990000, oldPrice: 17990000, stock: 26, sku: 'MI14TP-GR-512' },
      ],
    },
    {
      name: 'Xiaomi Redmi Note 13 Pro 5G',
      slug: 'xiaomi-redmi-note-13-pro-5g',
      description: 'Camera 200MP chống rung quang học OIS, màn hình AMOLED 1.5K 120Hz viền siêu mỏng cùng sạc nhanh Turbo 67W.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.67 inch AMOLED 1.5K, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 7s Gen 2' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Midnight', colorHex: '#18181b', ram: '8GB', rom: '256GB', price: 7990000, oldPrice: 9490000, stock: 35, sku: 'RN13P-BK-256' },
      ],
    },
    {
      name: 'OPPO Reno 12 Pro 5G',
      slug: 'oppo-reno-12-pro',
      description: 'Thiết kế dòng chảy bạc 3D, camera chân dung AI 50MP tele 2x và màn hình cong 4 cạnh vô cực.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.oppo.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch AMOLED 120Hz' },
        { label: 'Pin & Sạc', value: '5000 mAh, SuperVOOC 80W' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Bạc Vũ Trụ', colorHex: '#e2e8f0', ram: '12GB', rom: '512GB', price: 14990000, oldPrice: 18990000, stock: 15, sku: 'OPPO-RN12P-SV-512' },
      ],
    },
    {
      name: 'Apple Watch Ultra 2 GPS + Cellular',
      slug: 'apple-watch-ultra-2',
      description: 'Đồng hồ thông minh bền bỉ nhất từ Apple với vỏ Titan 49mm, độ sáng 3000 nits, GPS hai tần số chính xác.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Kích thước', value: '49mm Titanium chuẩn hàng không' },
        { label: 'Chống nước', value: '100m (WR100)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Dây Alpine Cam', colorHex: '#f97316', ram: 'N/A', rom: '64GB', price: 19490000, oldPrice: 21990000, stock: 15, sku: 'AWU2-OR-64' },
        { color: 'Dây Ocean Xanh', colorHex: '#1d4ed8', ram: 'N/A', rom: '64GB', price: 19490000, oldPrice: 21990000, stock: 10, sku: 'AWU2-BL-64' },
      ],
    },
    {
      name: 'Apple Watch Series 10 46mm GPS',
      slug: 'apple-watch-series-10',
      description: 'Thiết kế mỏng nhẹ nhất lịch sử Apple Watch, màn hình OLED góc rộng sáng hơn 40% và cảm biến theo dõi ngưng thở khi ngủ.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.apple.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: 'Wide-angle OLED LTPO3' },
        { label: 'Sạc nhanh', value: '80% trong 30 phút' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Jet Black', colorHex: '#111827', ram: 'N/A', rom: '46mm', price: 10990000, oldPrice: 12490000, stock: 20, sku: 'AWS10-BK-46' },
      ],
    },
    {
      name: 'Samsung Galaxy Watch6 Classic 47mm',
      slug: 'samsung-galaxy-watch6-classic',
      description: 'Vòng bezel xoay vật lý mang tính biểu tượng, khung thép không gỉ sang trọng, theo dõi nhịp tim, ECG và BIA.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.5 inch Super AMOLED kính Sapphire' },
        { label: 'Chất liệu', value: 'Thép không gỉ 47mm' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#1f2937', ram: '2GB', rom: '16GB', price: 5990000, oldPrice: 8990000, stock: 24, sku: 'SGW6C-BK-47' },
      ],
    },
    {
      name: 'Garmin Forerunner 965 AMOLED',
      slug: 'garmin-forerunner-965',
      description: 'Đồng hồ chạy bộ & ba môn phối hợp chuyên nghiệp với màn hình AMOLED rực rỡ, viền Titanium nhẹ và pin 23 ngày.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.garmin.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.4 inch AMOLED cảm ứng' },
        { label: 'Thời lượng pin', value: 'Lên đến 23 ngày' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Carbon', colorHex: '#111827', ram: 'N/A', rom: '32GB', price: 15490000, oldPrice: 16990000, stock: 9, sku: 'GFR965-BK' },
      ],
    },
    {
      name: 'Apple AirPods Pro 2 USB-C',
      slug: 'airpods-pro-2-usbc',
      description: 'Tai nghe True Wireless chống ồn chủ động ANC gấp 2 lần, chip H2, âm thanh thích ứng và hộp sạc MagSafe USB-C.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Chip âm thanh', value: 'Apple H2' },
        { label: 'Pin', value: '6 giờ nghe (30 giờ kèm hộp sạc)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Trắng', colorHex: '#ffffff', ram: 'N/A', rom: 'USB-C', price: 5190000, oldPrice: 6190000, stock: 45, sku: 'APP2-USBC' },
      ],
    },
    {
      name: 'Sony WH-1000XM5 Chống Ồn',
      slug: 'sony-wh-1000xm5',
      description: 'Tai nghe chụp tai chống ồn hàng đầu thế giới với 8 micro, bộ xử lý V1 kép, hỗ trợ LDAC Hi-Res Audio và pin 30 giờ.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.sony.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Driver', value: '30mm sợi carbon' },
        { label: 'Pin', value: '30 giờ liên tục' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600', displayOrder: 2 },
      ],
      variants: [
        { color: 'Đen Nhám', colorHex: '#18181b', ram: 'N/A', rom: 'Bluetooth 5.2', price: 6990000, oldPrice: 8490000, stock: 20, sku: 'SONY-XM5-BK' },
        { color: 'Bạc Platinum', colorHex: '#e5e7eb', ram: 'N/A', rom: 'Bluetooth 5.2', price: 6990000, oldPrice: 8490000, stock: 14, sku: 'SONY-XM5-SV' },
      ],
    },
    {
      name: 'Marshall Major IV Bluetooth',
      slug: 'marshall-major-iv',
      description: 'Chất âm rock đặc trưng của Marshall, thiết kế da cổ điển gập gọn cùng thời lượng pin kỷ lục hơn 80 giờ.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.marshall.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Thời lượng pin', value: '80+ giờ, sạc không dây Qi' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#18181b', ram: 'N/A', rom: '80h Pin', price: 3690000, oldPrice: 4290000, stock: 28, sku: 'MAR-M4-BK' },
        { color: 'Nâu Vintage', colorHex: '#78350f', ram: 'N/A', rom: '80h Pin', price: 3790000, oldPrice: 4390000, stock: 3, sku: 'MAR-M4-BR' },
      ],
    },
    {
      name: 'Pin sạc dự phòng Anker Prime 20.000mAh 200W',
      slug: 'anker-prime-20000mah-200w',
      description: 'Sạc dự phòng cao cấp công suất 200W với màn hình LCD hiển thị thông số dòng điện thông minh, sạc cùng lúc laptop và điện thoại.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.anker.id,
      categoryId: categories['phu-kien'].id,
      specs: [
        { label: 'Dung lượng', value: '20.000 mAh' },
        { label: 'Công suất tối đa', value: '200W (2x USB-C PD 100W + 1x USB-A)' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Nhám', colorHex: '#111827', ram: 'N/A', rom: '200W', price: 2490000, oldPrice: 2990000, stock: 4, sku: 'ANK-P200-BK' },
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

  console.log(`✅ Đã tạo ${createdProducts.length} sản phẩm với đầy đủ biến thể`);

  // 6. Tạo 34 Đơn hàng rải đều 12 tháng của năm hiện tại để Admin Dashboard & Báo cáo cực kỳ đầy đủ
  const now = new Date();
  const currentYear = now.getFullYear();
  const maxMonth = now.getMonth(); // 0-11 (Dec = 11)

  const monthDate = (monthIndex, day = 15) => {
    const safeMonth = Math.min(monthIndex, maxMonth);
    const safeDay = safeMonth === maxMonth ? Math.min(day, Math.max(1, now.getDate() - 1)) : day;
    return new Date(currentYear, safeMonth, safeDay, 10, 30, 0);
  };

  // Kịch bản đơn hàng theo từng tháng (T1 -> T12)
  const orderPlans = [
    // Tháng 1 - 6
    { m: 0, day: 10, custIdx: 1, items: [[1, 0, 1], [16, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 0, day: 22, custIdx: 2, items: [[2, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 1, day: 8, custIdx: 3, items: [[0, 0, 1], [19, 0, 2]], status: 'DELIVERED', gw: 'momo' },
    { m: 1, day: 19, custIdx: 4, items: [[17, 0, 2]], status: 'DELIVERED', gw: 'sepay' },
    { m: 2, day: 5, custIdx: 5, items: [[3, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 2, day: 17, custIdx: 6, items: [[4, 0, 1], [18, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 2, day: 25, custIdx: 7, items: [[12, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 3, day: 11, custIdx: 1, items: [[0, 1, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 3, day: 21, custIdx: 3, items: [[7, 0, 1], [16, 0, 1]], status: 'PAID', gw: 'sepay' },
    { m: 4, day: 6, custIdx: 2, items: [[2, 1, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 4, day: 18, custIdx: 4, items: [[10, 0, 2], [19, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 4, day: 27, custIdx: 5, items: [[13, 0, 1]], status: 'CANCELLED', gw: 'cod' },
    { m: 5, day: 9, custIdx: 6, items: [[1, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 5, day: 20, custIdx: 7, items: [[5, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    // Tháng 7 - 10
    { m: 6, day: 12, custIdx: 1, items: [[0, 0, 1], [16, 0, 2]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 6, day: 24, custIdx: 3, items: [[9, 0, 1]], status: 'DELIVERED', gw: 'cod' },
    { m: 7, day: 7, custIdx: 2, items: [[3, 1, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 7, day: 16, custIdx: 4, items: [[6, 0, 1], [14, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 8, day: 4, custIdx: 5, items: [[2, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 8, day: 18, custIdx: 6, items: [[11, 0, 1], [18, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 9, day: 8, custIdx: 7, items: [[0, 0, 2]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 9, day: 15, custIdx: 0, items: [[1, 0, 1], [16, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 9, day: 26, custIdx: 1, items: [[4, 0, 1]], status: 'CANCELLED', gw: 'cod' },
    // Tháng 11
    { m: 10, day: 5, custIdx: 2, items: [[0, 2, 1], [13, 0, 1]], status: 'DELIVERED', gw: 'momo' },
    { m: 10, day: 14, custIdx: 0, items: [[2, 0, 1], [19, 0, 1]], status: 'DELIVERED', gw: 'sepay' },
    { m: 10, day: 22, custIdx: 4, items: [[15, 0, 1], [17, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 10, day: 28, custIdx: 5, items: [[8, 0, 2]], status: 'PAID', gw: 'momo' },
    // Tháng hiện tại (T12) — nhiều trạng thái để test cả Khách hàng lẫn Admin
    { m: 11, day: 1, custIdx: 0, items: [[0, 0, 1]], status: 'DELIVERED', gw: 'vnpay' },
    { m: 11, day: 2, custIdx: 3, items: [[2, 1, 1], [16, 0, 1]], status: 'PAID', gw: 'sepay' },
    { m: 11, day: 3, custIdx: 0, items: [[1, 0, 1], [17, 0, 1]], status: 'SHIPPING', gw: 'momo' },
    { m: 11, day: 4, custIdx: 6, items: [[4, 0, 1]], status: 'PROCESSING', gw: 'vnpay' },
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
      plan.status === 'DELIVERED' || plan.status === 'PAID' || plan.status === 'PROCESSING' || (plan.status === 'SHIPPING' && plan.gw !== 'cod')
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
            transactionId: paymentStatus === 'SUCCESS' ? `${plan.gw.toUpperCase()}-${100000 + orderCount}` : null,
            amount: totalAmount,
            status: paymentStatus,
            createdAt,
          },
        },
      },
    });
  }

  console.log(`✅ Đã tạo ${orderCount} đơn hàng trải đều 12 tháng năm ${currentYear}`);

  // 7. Tạo Đánh giá mẫu phong phú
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
        userId: customers[4].id,
        productId: createdProducts[17].id,
        rating: 5,
        comment: 'Tai nghe Sony WH-1000XM5 chống ồn đỉnh cao, đeo cả ngày đi làm rất êm tai.',
      },
      {
        userId: customers[5].id,
        productId: createdProducts[16].id,
        rating: 5,
        comment: 'AirPods Pro 2 USB-C chuyển đổi giữa MacBook và iPhone cực mượt.',
      },
    ],
  });

  console.log('✅ Đã tạo đánh giá mẫu');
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
