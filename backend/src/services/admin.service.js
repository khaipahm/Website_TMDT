import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Thống kê doanh thu theo tháng ─────────────────────────
export const getRevenueStatsService = async (year) => {
  const targetYear = Number(year) || new Date().getFullYear();

  // Lấy doanh thu từng tháng trong năm (chỉ đơn DELIVERED hoặc PAID)
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ['PAID', 'DELIVERED'] },
      createdAt: {
        gte: new Date(`${targetYear}-01-01`),
        lte: new Date(`${targetYear}-12-31`),
      },
    },
    select: { totalAmount: true, createdAt: true },
  });

  // Gom nhóm theo tháng
  const monthlyRevenue = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    revenue: 0,
    orderCount: 0,
  }));

  for (const order of orders) {
    const month = new Date(order.createdAt).getMonth(); // 0-indexed
    monthlyRevenue[month].revenue += Number(order.totalAmount);
    monthlyRevenue[month].orderCount += 1;
  }

  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
  const totalOrders = monthlyRevenue.reduce((sum, m) => sum + m.orderCount, 0);

  return { year: targetYear, totalRevenue, totalOrders, monthlyRevenue };
};

// ── Thống kê tổng quan (Dashboard cards) ──────────────────
export const getDashboardSummaryService = async () => {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalUsers,
    totalProducts,
    totalOrders,
    pendingOrders,
    monthRevenue,
    lowStockVariants,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.aggregate({
      where: {
        status: { in: ['PAID', 'DELIVERED'] },
        createdAt: { gte: startOfMonth },
      },
      _sum: { totalAmount: true },
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: { select: { name: true } } },
      orderBy: { stock: 'asc' },
      take: 10,
    }),
  ]);

  return {
    totalUsers,
    totalProducts,
    totalOrders,
    pendingOrders,
    revenueThisMonth: Number(monthRevenue._sum.totalAmount) || 0,
    lowStockVariants,
  };
};

// ── Top sản phẩm bán chạy ─────────────────────────────────
export const getTopProductsService = async (limit = 10) => {
  const topVariants = await prisma.orderItem.groupBy({
    by: ['variantId'],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: Number(limit),
  });

  const variantIds = topVariants.map((v) => v.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 } },
      },
    },
  });

  // Gắn thêm totalSold vào kết quả
  return topVariants.map((tv) => ({
    ...variants.find((v) => v.id === tv.variantId),
    totalSold: tv._sum.quantity,
  }));
};

// ── Thống kê đơn hàng theo trạng thái ─────────────────────
export const getOrderStatusStatsService = async () => {
  const stats = await prisma.order.groupBy({
    by: ['status'],
    _count: { _all: true },
  });

  return stats.map((s) => ({ status: s.status, count: s._count._all }));
};

// ══════════════════════════════════════════════════════════════
//  QUẢN TRỊ TÀI KHOẢN (USERS)
// ══════════════════════════════════════════════════════════════

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
      reviews: true,
    },
  },
};

export const getUsersService = async (query = {}) => {
  const { page = 1, limit = 8, role, search } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Number(limit) || 8);
  const skip = (pageNum - 1) * limitNum;

  const where = {
    ...(role && role !== 'ALL' && { role }),
    ...(search?.trim() && {
      OR: [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { email: { contains: search.trim(), mode: 'insensitive' } },
        { phone: { contains: search.trim(), mode: 'insensitive' } },
      ],
    }),
  };

  const [users, total, totalAdmins, totalCustomers] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      select: SAFE_USER_SELECT,
    }),
    prisma.user.count({ where }),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
  ]);

  // Tính tổng chi tiêu theo từng user trong trang hiện tại
  const userIds = users.map((u) => u.id);
  const spentGroups = userIds.length
    ? await prisma.order.groupBy({
        by: ['userId'],
        where: {
          userId: { in: userIds },
          status: { in: ['PAID', 'PROCESSING', 'SHIPPING', 'DELIVERED'] },
        },
        _sum: { totalAmount: true },
      })
    : [];

  const spentMap = new Map(
    spentGroups.map((g) => [g.userId, Number(g._sum.totalAmount || 0)])
  );

  const enrichedUsers = users.map((u) => ({
    ...u,
    totalSpent: spentMap.get(u.id) || 0,
  }));

  return {
    users: enrichedUsers,
    stats: {
      totalAll: totalAdmins + totalCustomers,
      totalAdmins,
      totalCustomers,
    },
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
};

export const createUserByAdminService = async ({ name, email, password, phone, role = 'CUSTOMER' }) => {
  if (!name?.trim() || !email?.trim() || !password) {
    throw new AppError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu', 400);
  }
  if (password.length < 6) {
    throw new AppError('Mật khẩu phải có tối thiểu 6 ký tự', 400);
  }
  if (!['ADMIN', 'CUSTOMER'].includes(role)) {
    throw new AppError('Vai trò không hợp lệ', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new AppError('Email này đã tồn tại trong hệ thống', 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone?.trim() || null,
      role,
      cart: { create: {} },
    },
    select: SAFE_USER_SELECT,
  });
};

export const updateUserByAdminService = async (targetUserId, currentAdminId, data) => {
  const id = Number(targetUserId);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy tài khoản', 404);

  const { name, phone, role, password } = data;

  if (role && !['ADMIN', 'CUSTOMER'].includes(role)) {
    throw new AppError('Vai trò không hợp lệ', 400);
  }

  if (id === currentAdminId && role && role !== 'ADMIN') {
    throw new AppError('Không thể tự hạ quyền tài khoản Admin đang đăng nhập', 400);
  }

  if (password && password.length < 6) {
    throw new AppError('Mật khẩu mới phải có tối thiểu 6 ký tự', 400);
  }

  const updateData = {
    ...(name?.trim() && { name: name.trim() }),
    ...(phone !== undefined && { phone: phone?.trim() || null }),
    ...(role && { role }),
    ...(password && { passwordHash: await bcrypt.hash(password, 10) }),
  };

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: SAFE_USER_SELECT,
  });
};

export const deleteUserByAdminService = async (targetUserId, currentAdminId) => {
  const id = Number(targetUserId);
  if (id === currentAdminId) {
    throw new AppError('Không thể xoá tài khoản Admin đang đăng nhập', 400);
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    include: { _count: { select: { orders: true, reviews: true } } },
  });
  if (!existing) throw new AppError('Không tìm thấy tài khoản', 404);

  if (existing._count.orders > 0) {
    throw new AppError('Không thể xoá tài khoản đã phát sinh đơn hàng trong hệ thống', 400);
  }

  if (existing._count.reviews > 0) {
    await prisma.review.deleteMany({ where: { userId: id } });
  }

  await prisma.user.delete({ where: { id } });
};
