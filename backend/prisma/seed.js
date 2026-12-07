import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seeding dữ liệu mẫu đầy đủ...');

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

  // 2. Tạo tài khoản mẫu
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Quản trị viên Hệ thống',
      email: 'admin@mobilestore.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '0988888888',
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: 'Nguyễn Văn Khách',
      email: 'customer@gmail.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '0912345678',
      addresses: {
        create: [
          {
            fullName: 'Nguyễn Văn Khách',
            phone: '0912345678',
            street: 'Số 123 Nguyễn Văn Linh',
            district: 'Quận 7',
            city: 'TP.HCM',
            isDefault: true,
          },
        ],
      },
      cart: { create: {} },
    },
    include: { addresses: true },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Trần Thị Minh Thư',
      email: 'thuminh@gmail.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '0903456789',
      addresses: {
        create: [
          {
            fullName: 'Trần Thị Minh Thư',
            phone: '0903456789',
            street: '45 Lê Văn Việt',
            district: 'TP. Thủ Đức',
            city: 'TP.HCM',
            isDefault: true,
          },
        ],
      },
      cart: { create: {} },
    },
    include: { addresses: true },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: 'Lê Hoàng Nam',
      email: 'hoangnam@gmail.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '0934567890',
      addresses: {
        create: [
          {
            fullName: 'Lê Hoàng Nam',
            phone: '0934567890',
            street: '78 Cầu Giấy',
            district: 'Quận Cầu Giấy',
            city: 'Hà Nội',
            isDefault: true,
          },
        ],
      },
      cart: { create: {} },
    },
    include: { addresses: true },
  });

  console.log('✅ Đã tạo tài khoản Admin (admin@mobilestore.com / Admin@123) và 3 Customers (User@123)');

  // 3. Tạo Brands (6 thương hiệu)
  const brandsData = [
    { name: 'Apple', slug: 'apple', logoUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=100' },
    { name: 'Samsung', slug: 'samsung', logoUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100' },
    { name: 'Xiaomi', slug: 'xiaomi', logoUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=100' },
    { name: 'Sony', slug: 'sony', logoUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=100' },
    { name: 'Garmin', slug: 'garmin', logoUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100' },
    { name: 'Marshall', slug: 'marshall', logoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100' },
  ];
  const brands = {};
  for (const b of brandsData) {
    brands[b.slug] = await prisma.brand.create({ data: b });
  }

  // 4. Tạo Categories (4 danh mục khớp Header & Filter)
  const categoriesData = [
    { name: 'Điện thoại', slug: 'dien-thoai', description: 'Smartphone flagship & tầm trung chính hãng' },
    { name: 'Smartwatch', slug: 'smartwatch', description: 'Đồng hồ thông minh theo dõi sức khỏe, thể thao' },
    { name: 'Tai nghe & Âm thanh', slug: 'tai-nghe', description: 'Tai nghe chống ồn, loa Bluetooth cao cấp' },
    { name: 'Phụ kiện', slug: 'phu-kien', description: 'Cáp sạc nhanh, sạc dự phòng, ốp lưng chính hãng' },
  ];
  const categories = {};
  for (const c of categoriesData) {
    categories[c.slug] = await prisma.category.create({ data: c });
  }

  console.log('✅ Đã tạo 6 Brands và 4 Categories');

  // 5. Tạo 12 Sản phẩm và Biến thể
  const productsPayload = [
    {
      name: 'iPhone 15 Pro Max',
      slug: 'iphone-15-pro-max',
      description: 'iPhone 15 Pro Max với chip A17 Pro (3nm), màn hình Super Retina XDR 6.7 inch, hệ thống camera Pro zoom quang 5x và khung titan chuẩn hàng không vũ trụ siêu nhẹ.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED, 120Hz ProMotion' },
        { label: 'Chip xử lý', value: 'Apple A17 Pro (3nm)' },
        { label: 'Camera sau', value: '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto' },
        { label: 'Camera trước', value: '12MP TrueDepth' },
        { label: 'Pin & Sạc', value: '4422 mAh, USB-C sạc nhanh 27W, MagSafe 15W' },
        { label: 'Hệ điều hành', value: 'iOS 17' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1696446702183-f4c56dbf6e94?w=600', displayOrder: 2 },
        { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600', displayOrder: 3 },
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
      description: 'Tích hợp quyền năng Galaxy AI, camera mắt thần 200MP zoom 100x, bút S-Pen tiện dụng, khung viền Titan siêu bền và Snapdragon 8 Gen 3 for Galaxy.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.8 inch Dynamic AMOLED 2X QHD+, 120Hz' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3 for Galaxy' },
        { label: 'Camera sau', value: '200MP + 50MP Tele 5x + 10MP Tele 3x + 12MP Ultra Wide' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc nhanh 45W' },
        { label: 'Tính năng đặc biệt', value: 'Bút S-Pen tích hợp, Galaxy AI, Kháng nước IP68' },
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
      name: 'Xiaomi 14 Ultra 5G Leica',
      slug: 'xiaomi-14-ultra',
      description: 'Hệ thống 4 camera Leica Summilux 50MP đỉnh cao thế hệ mới, cảm biến chính 1 inch LYT-900, màn hình cong AMOLED 2K 120Hz.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.xiaomi.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.73 inch LTPO AMOLED 2K, 120Hz, 3000 nits' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 3' },
        { label: 'Camera', value: '4 x 50MP Leica Summilux, khẩu độ biến thiên' },
        { label: 'Pin & Sạc', value: '5000 mAh, sạc nhanh 90W, không dây 80W' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600', displayOrder: 1 },
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600', displayOrder: 2 },
      ],
      variants: [
        { color: 'Trắng Gốm', colorHex: '#f3f4f6', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 14, sku: 'MI14U-WH-512' },
        { color: 'Đen Da', colorHex: '#18181b', ram: '16GB', rom: '512GB', price: 25490000, oldPrice: 29990000, stock: 10, sku: 'MI14U-BK-512' },
      ],
    },
    {
      name: 'iPhone 15 Plus 128GB',
      slug: 'iphone-15-plus',
      description: 'Màn hình lớn 6.7 inch rực rỡ với Dynamic Island, camera chính 48MP chụp chân dung sắc nét và thời lượng pin bền bỉ cả ngày dài.',
      isFeatured: true,
      isHotDeal: false,
      brandId: brands.apple.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED' },
        { label: 'Chip xử lý', value: 'Apple A16 Bionic' },
        { label: 'Camera sau', value: '48MP Main + 12MP Ultra Wide' },
        { label: 'Pin & Sạc', value: '4383 mAh, cổng USB-C' },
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
      description: 'Thiết kế gập vỏ sò thời thượng với màn hình phụ Flex Window 3.4 inch lớn nhất từ trước đến nay, bản lề Flex không kẽ hở.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories['dien-thoai'].id,
      specs: [
        { label: 'Màn hình chính', value: '6.7 inch Foldable Dynamic AMOLED 2X, 120Hz' },
        { label: 'Màn hình phụ', value: '3.4 inch Super AMOLED Flex Window' },
        { label: 'Chip xử lý', value: 'Snapdragon 8 Gen 2 for Galaxy' },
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
        { label: 'Camera', value: '200MP OIS + 8MP + 2MP' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Midnight', colorHex: '#18181b', ram: '8GB', rom: '256GB', price: 7990000, oldPrice: 9490000, stock: 35, sku: 'RN13P-BK-256' },
        { color: 'Tím Aurora', colorHex: '#c4b5fd', ram: '12GB', rom: '512GB', price: 9490000, oldPrice: 10990000, stock: 18, sku: 'RN13P-PP-512' },
      ],
    },
    {
      name: 'Apple Watch Ultra 2 GPS + Cellular',
      slug: 'apple-watch-ultra-2',
      description: 'Đồng hồ thông minh bền bỉ nhất từ Apple với vỏ Titan 49mm, độ sáng màn hình 3000 nits, GPS hai tần số chính xác và pin 36 giờ.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Kích thước', value: '49mm Titanium chuẩn hàng không' },
        { label: 'Màn hình', value: 'Retina LTPO OLED luôn bật, 3000 nits' },
        { label: 'Chống nước', value: '100m (WR100), đạt chuẩn EN13319' },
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
      name: 'Samsung Galaxy Watch6 Classic 47mm',
      slug: 'samsung-galaxy-watch6-classic',
      description: 'Vòng bezel xoay vật lý mang tính biểu tượng, khung thép không gỉ sang trọng, theo dõi nhịp tim, ECG và phân tích thành phần cơ thể BIA.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.samsung.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.5 inch Super AMOLED kính Sapphire' },
        { label: 'Chất liệu', value: 'Thép không gỉ 47mm' },
        { label: 'Pin', value: '425 mAh, sạc nhanh không dây' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#1f2937', ram: '2GB', rom: '16GB', price: 5990000, oldPrice: 8990000, stock: 24, sku: 'SGW6C-BK-47' },
        { color: 'Bạc Ánh Kim', colorHex: '#d1d5db', ram: '2GB', rom: '16GB', price: 5990000, oldPrice: 8990000, stock: 14, sku: 'SGW6C-SV-47' },
      ],
    },
    {
      name: 'Garmin Forerunner 965 AMOLED',
      slug: 'garmin-forerunner-965',
      description: 'Đồng hồ chạy bộ & ba môn phối hợp chuyên nghiệp với màn hình AMOLED rực rỡ, viền Titanium nhẹ và thời lượng pin lên đến 23 ngày.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.garmin.id,
      categoryId: categories.smartwatch.id,
      specs: [
        { label: 'Màn hình', value: '1.4 inch AMOLED cảm ứng' },
        { label: 'Thời lượng pin', value: 'Lên đến 23 ngày (chế độ Smartwatch)' },
        { label: 'Định vị', value: 'GPS đa băng tần SatIQ + bản đồ màu' },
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
      description: 'Tai nghe True Wireless chống ồn chủ động ANC gấp 2 lần thế hệ trước, chip H2, âm thanh thích ứng và hộp sạc MagSafe chuẩn USB-C.',
      isFeatured: true,
      isHotDeal: true,
      brandId: brands.apple.id,
      categoryId: categories['tai-nghe'].id,
      specs: [
        { label: 'Chip âm thanh', value: 'Apple H2' },
        { label: 'Chống ồn', value: 'ANC chủ động + Xuyên âm thích ứng' },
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
        { label: 'Chống ồn', value: 'Bộ xử lý HD QN1 + V1 (8 micro)' },
        { label: 'Pin', value: '30 giờ (sạc nhanh 3 phút nghe 3 giờ)' },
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
      description: 'Chất âm rock đặc trưng của Marshall, thiết kế da cổ điển gập gọn cùng thời lượng pin kỷ lục hơn 80 giờ phát nhạc liên tục.',
      isFeatured: false,
      isHotDeal: false,
      brandId: brands.marshall.id,
      categoryId: categories['phu-kien'].id,
      specs: [
        { label: 'Thời lượng pin', value: '80+ giờ không dây, hỗ trợ sạc không dây Qi' },
        { label: 'Driver', value: '40mm Dynamic' },
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', displayOrder: 1 },
      ],
      variants: [
        { color: 'Đen Cổ Điển', colorHex: '#18181b', ram: 'N/A', rom: '80h Pin', price: 3690000, oldPrice: 4290000, stock: 28, sku: 'MAR-M4-BK' },
        { color: 'Nâu Vintage', colorHex: '#78350f', ram: 'N/A', rom: '80h Pin', price: 3790000, oldPrice: 4390000, stock: 3, sku: 'MAR-M4-BR' },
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

  console.log(`✅ Đã tạo ${createdProducts.length} sản phẩm với biến thể thật`);

  // 6. Tạo Đơn hàng mẫu (nhiều tháng & nhiều trạng thái cho Dashboard + MyOrders)
  const ip15V1 = createdProducts[0].variants[0];
  const s24V1 = createdProducts[1].variants[0];
  const mi14V1 = createdProducts[2].variants[0];
  const app2V1 = createdProducts[9].variants[0];
  const sonyV1 = createdProducts[10].variants[0];

  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  await prisma.order.create({
    data: {
      userId: customer1.id,
      addressId: customer1.addresses[0].id,
      status: 'DELIVERED',
      totalAmount: Number(ip15V1.price),
      paymentMethod: 'vnpay',
      createdAt: daysAgo(18),
      items: {
        create: [{ variantId: ip15V1.id, quantity: 1, priceSnapshot: ip15V1.price }],
      },
      payment: {
        create: { gateway: 'vnpay', transactionId: 'VNP-100001', amount: Number(ip15V1.price), status: 'SUCCESS' },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer1.id,
      addressId: customer1.addresses[0].id,
      status: 'SHIPPING',
      totalAmount: Number(s24V1.price) + Number(app2V1.price),
      paymentMethod: 'momo',
      createdAt: daysAgo(3),
      items: {
        create: [
          { variantId: s24V1.id, quantity: 1, priceSnapshot: s24V1.price },
          { variantId: app2V1.id, quantity: 1, priceSnapshot: app2V1.price },
        ],
      },
      payment: {
        create: { gateway: 'momo', transactionId: 'MOMO-200002', amount: Number(s24V1.price) + Number(app2V1.price), status: 'SUCCESS' },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer1.id,
      addressId: customer1.addresses[0].id,
      status: 'PENDING',
      totalAmount: Number(mi14V1.price),
      paymentMethod: 'sepay',
      createdAt: daysAgo(1),
      items: {
        create: [{ variantId: mi14V1.id, quantity: 1, priceSnapshot: mi14V1.price }],
      },
      payment: {
        create: { gateway: 'sepay', amount: Number(mi14V1.price), status: 'PENDING' },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer2.id,
      addressId: customer2.addresses[0].id,
      status: 'DELIVERED',
      totalAmount: Number(sonyV1.price) * 2,
      paymentMethod: 'cod',
      createdAt: daysAgo(35),
      items: {
        create: [{ variantId: sonyV1.id, quantity: 2, priceSnapshot: sonyV1.price }],
      },
      payment: {
        create: { gateway: 'cod', amount: Number(sonyV1.price) * 2, status: 'SUCCESS' },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer3.id,
      addressId: customer3.addresses[0].id,
      status: 'PAID',
      totalAmount: Number(ip15V1.price),
      paymentMethod: 'vnpay',
      createdAt: daysAgo(2),
      items: {
        create: [{ variantId: ip15V1.id, quantity: 1, priceSnapshot: ip15V1.price }],
      },
      payment: {
        create: { gateway: 'vnpay', transactionId: 'VNP-300003', amount: Number(ip15V1.price), status: 'SUCCESS' },
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: customer2.id,
      addressId: customer2.addresses[0].id,
      status: 'CANCELLED',
      totalAmount: Number(s24V1.price),
      paymentMethod: 'cod',
      createdAt: daysAgo(10),
      items: {
        create: [{ variantId: s24V1.id, quantity: 1, priceSnapshot: s24V1.price }],
      },
      payment: {
        create: { gateway: 'cod', amount: Number(s24V1.price), status: 'FAILED' },
      },
    },
  });

  console.log('✅ Đã tạo 6 đơn hàng mẫu đa trạng thái');

  // 7. Tạo Đánh giá mẫu (Review)
  await prisma.review.createMany({
    data: [
      {
        userId: customer1.id,
        productId: createdProducts[0].id,
        rating: 5,
        comment: 'iPhone 15 Pro Max khung titan cầm cực nhẹ, camera zoom 5x rất sắc nét. Giao hàng nhanh đóng gói kỹ!',
      },
      {
        userId: customer2.id,
        productId: createdProducts[0].id,
        rating: 5,
        comment: 'Hàng chính hãng VN/A chuẩn, giá tốt hơn ngoài shop nhiều. Sẽ ủng hộ MobileStore tiếp.',
      },
      {
        userId: customer3.id,
        productId: createdProducts[1].id,
        rating: 5,
        comment: 'Galaxy AI dịch thuật và khoanh tròn tìm kiếm quá tiện, bút S-Pen ghi chú mượt.',
      },
      {
        userId: customer2.id,
        productId: createdProducts[10].id,
        rating: 5,
        comment: 'Tai nghe Sony WH-1000XM5 chống ồn đỉnh cao, đeo cả ngày đi làm không đau tai.',
      },
    ],
  });

  console.log('✅ Đã tạo đánh giá mẫu');
  console.log('🎉 Hoàn tất quá trình Seeding dữ liệu thật thành công!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi chạy seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
