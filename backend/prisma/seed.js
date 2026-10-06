import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu seeding dữ liệu mẫu...');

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
  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Quản trị viên Hệ thống',
      email: 'admin@mobilestore.com',
      passwordHash,
      role: 'ADMIN',
      phone: '0988888888',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Nguyễn Văn Khách',
      email: 'customer@gmail.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      phone: '0912345678',
      addresses: {
        create: {
          fullName: 'Nguyễn Văn Khách',
          phone: '0912345678',
          street: 'Số 123 Đường Cầu Giấy',
          district: 'Quận Cầu Giấy',
          city: 'Hà Nội',
          isDefault: true,
        },
      },
      cart: {
        create: {},
      },
    },
  });

  console.log('✅ Đã tạo tài khoản Admin và Customer mẫu');

  // 3. Tạo Brands (Thương hiệu)
  const apple = await prisma.brand.create({
    data: {
      name: 'Apple',
      slug: 'apple',
      logoUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=100',
    },
  });

  const samsung = await prisma.brand.create({
    data: {
      name: 'Samsung',
      slug: 'samsung',
      logoUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=100',
    },
  });

  const xiaomi = await prisma.brand.create({
    data: {
      name: 'Xiaomi',
      slug: 'xiaomi',
      logoUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=100',
    },
  });

  // 4. Tạo Categories (Danh mục)
  const phoneCat = await prisma.category.create({
    data: {
      name: 'Điện thoại thông minh',
      slug: 'dien-thoai-thong-minh',
      description: 'Các mẫu smartphone mới nhất thị trường',
    },
  });

  const accessoryCat = await prisma.category.create({
    data: {
      name: 'Phụ kiện công nghệ',
      slug: 'phu-kien-cong-nghe',
      description: 'Cáp sạc, tai nghe, ốp lưng chính hãng',
    },
  });

  console.log('✅ Đã tạo Brands và Categories');

  // 5. Tạo Sản phẩm và Biến thể (Product & Variants)
  const iphone15 = await prisma.product.create({
    data: {
      name: 'iPhone 15 Pro Max',
      slug: 'iphone-15-pro-max',
      description: 'Khung Titan chuẩn hàng không vũ trụ, chip A17 Pro mạnh mẽ, camera tiềm vọng 5x đỉnh cao.',
      brandId: apple.id,
      categoryId: phoneCat.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', displayOrder: 1 },
          { url: 'https://images.unsplash.com/photo-1695048133021-9533c66fce3b?w=600', displayOrder: 2 },
        ],
      },
      variants: {
        create: [
          {
            color: 'Titan Tự Nhiên',
            ram: '8GB',
            rom: '256GB',
            price: 29990000,
            stock: 25,
            sku: 'IP15PM-NT-256',
          },
          {
            color: 'Titan Tự Nhiên',
            ram: '8GB',
            rom: '512GB',
            price: 35990000,
            stock: 15,
            sku: 'IP15PM-NT-512',
          },
          {
            color: 'Titan Xanh',
            ram: '8GB',
            rom: '256GB',
            price: 29490000,
            stock: 20,
            sku: 'IP15PM-BL-256',
          },
        ],
      },
    },
  });

  const s24Ultra = await prisma.product.create({
    data: {
      name: 'Samsung Galaxy S24 Ultra 5G',
      slug: 'samsung-galaxy-s24-ultra-5g',
      description: 'Tích hợp quyền năng Galaxy AI, camera 200MP, bút S-Pen tiện dụng, vi xử lý Snapdragon 8 Gen 3 for Galaxy.',
      brandId: samsung.id,
      categoryId: phoneCat.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600', displayOrder: 1 },
        ],
      },
      variants: {
        create: [
          {
            color: 'Xám Titan',
            ram: '12GB',
            rom: '256GB',
            price: 27990000,
            stock: 30,
            sku: 'SS-S24U-GR-256',
          },
          {
            color: 'Đen Titan',
            ram: '12GB',
            rom: '512GB',
            price: 32990000,
            stock: 18,
            sku: 'SS-S24U-BK-512',
          },
        ],
      },
    },
  });

  const xiaomi14 = await prisma.product.create({
    data: {
      name: 'Xiaomi 14 Ultra',
      slug: 'xiaomi-14-ultra',
      description: 'Hệ thống quang học Leica đỉnh cao thế hệ mới, màn hình cong siêu mỏng AMOLED 2K 120Hz.',
      brandId: xiaomi.id,
      categoryId: phoneCat.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600', displayOrder: 1 },
        ],
      },
      variants: {
        create: [
          {
            color: 'Trắng Gốm',
            ram: '16GB',
            rom: '512GB',
            price: 25490000,
            stock: 12,
            sku: 'MI14U-WH-512',
          },
        ],
      },
    },
  });

  console.log('✅ Đã tạo sản phẩm và biến thể mẫu:');
  console.log(`   - ${iphone15.name}`);
  console.log(`   - ${s24Ultra.name}`);
  console.log(`   - ${xiaomi14.name}`);

  console.log('🎉 Hoàn tất quá trình Seeding dữ liệu thành công!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi chạy seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
