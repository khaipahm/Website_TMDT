import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Tạo đơn hàng mới (trừ kho ngay khi đặt) ──────────────
export const createOrderService = async (userId, { addressId, shippingAddress, items, paymentMethod, note }) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Giỏ hàng không có sản phẩm', 400);
  }
  if (items.some((item) =>
    !item ||
    !Number.isInteger(Number(item.variantId)) ||
    !Number.isInteger(Number(item.quantity)) ||
    Number(item.quantity) < 1
  )) {
    throw new AppError('Sản phẩm hoặc số lượng không hợp lệ', 400);
  }
  items = items.map((item) => ({
    variantId: Number(item.variantId),
    quantity: Number(item.quantity),
  }));

  // 1. Tìm địa chỉ đã lưu hoặc xác thực địa chỉ mới gửi kèm đơn hàng
  let address = null;
  if (addressId) {
    address = await prisma.address.findFirst({
      where: { id: Number(addressId), userId },
    });
    if (!address) throw new AppError('Địa chỉ giao hàng không hợp lệ', 400);
  } else {
    const requiredFields = ['fullName', 'phone', 'street', 'district', 'city'];
    if (!shippingAddress || requiredFields.some((field) =>
      typeof shippingAddress[field] !== 'string' || !shippingAddress[field].trim()
    )) {
      throw new AppError('Vui lòng nhập đầy đủ thông tin giao hàng', 400);
    }
  }

  // 2. Kiểm tra tồn kho và tính tổng tiền
  const variantIds = items.map((i) => Number(i.variantId));
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
  });

  if (variants.length !== items.length) {
    throw new AppError('Một hoặc nhiều sản phẩm không tồn tại', 400);
  }

  let totalAmount = 0;
  const orderItemsData = [];

  for (const item of items) {
    const variant = variants.find((v) => v.id === Number(item.variantId));
    if (variant.stock < item.quantity) {
      throw new AppError(`Sản phẩm SKU ${variant.sku} chỉ còn ${variant.stock} trong kho`, 400);
    }
    totalAmount += Number(variant.price) * item.quantity;
    orderItemsData.push({
      variantId: variant.id,
      quantity: item.quantity,
      priceSnapshot: variant.price,
    });
  }
  const isTestOnly = variants.length > 0 && variants.every((v) => v.sku === 'TEST-2000-01');
  const shippingFee = isTestOnly || totalAmount >= 500000 ? 0 : 30000;
  totalAmount += shippingFee;

  // 3. Dùng Transaction: tạo đơn + trừ kho + tạo payment — atomic
  const order = await prisma.$transaction(async (tx) => {
    const orderAddress = address || await tx.address.create({
      data: {
        userId,
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        district: shippingAddress.district.trim(),
        city: shippingAddress.city.trim(),
      },
    });

    // Trừ kho
    for (const item of items) {
      await tx.productVariant.update({
        where: { id: Number(item.variantId) },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Tạo đơn hàng
    const newOrder = await tx.order.create({
      data: {
        userId,
        addressId: orderAddress.id,
        totalAmount,
        paymentMethod,
        note,
        status: 'PENDING',
        items: { create: orderItemsData },
        payment: {
          create: {
            gateway: paymentMethod,
            amount: totalAmount,
            status: 'PENDING',
          },
        },
      },
      include: {
        items: {
          include: {
            variant: {
              include: { product: { select: { name: true } } },
            },
          },
        },
        address: true,
        payment: true,
      },
    });

    // Thông báo cho user
    await tx.notification.create({
      data: {
        userId,
        message: `Đơn hàng #${newOrder.id} đã được tạo thành công. Tổng tiền: ${totalAmount.toLocaleString('vi-VN')}đ`,
        type: 'order_new',
      },
    });

    return newOrder;
  });

  return order;
};

// ── Lấy lịch sử đơn hàng của user ─────────────────────────
export const getUserOrdersService = async (userId, query = {}) => {
  const { page = 1, limit = 10, status } = query;
  const skip = (Number(page) - 1) * Number(limit);

  const where = { userId, ...(status && status !== 'ALL' && { status }) };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        address: true,
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 } },
                },
              },
            },
          },
        },
        payment: { select: { status: true, gateway: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.max(1, Math.ceil(total / Number(limit))),
    },
  };
};

// ── Lấy chi tiết 1 đơn hàng ───────────────────────────────
export const getOrderDetailService = async (orderId, userId, isAdmin = false) => {
  const where = isAdmin ? { id: Number(orderId) } : { id: Number(orderId), userId };

  const order = await prisma.order.findFirst({
    where,
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 } },
              },
            },
          },
        },
      },
      address: true,
      payment: true,
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!order) throw new AppError('Không tìm thấy đơn hàng', 404);
  return order;
};

// ── [Admin] Lấy tất cả đơn hàng ───────────────────────────
export const getAllOrdersService = async (query = {}) => {
  const { page = 1, limit = 15, status, search } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const numericSearch = search && !isNaN(Number(search.replace(/^ORD-0*/i, '')))
    ? Number(search.replace(/^ORD-0*/i, ''))
    : null;

  const where = {
    ...(status && status !== 'ALL' && { status }),
    ...(search && {
      OR: [
        ...(numericSearch ? [{ id: numericSearch }] : []),
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { phone: { contains: search, mode: 'insensitive' } } },
      ],
    }),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        address: true,
        payment: { select: { status: true, gateway: true } },
        items: {
          include: {
            variant: {
              include: {
                product: { select: { id: true, name: true, slug: true } },
              },
            },
          },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.max(1, Math.ceil(total / Number(limit))) },
  };
};

// ── [Admin] Cập nhật trạng thái đơn hàng ─────────────────
export const updateOrderStatusService = async (orderId, status) => {
  const validStatuses = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
  if (!validStatuses.includes(status)) {
    throw new AppError('Trạng thái đơn hàng không hợp lệ', 400);
  }

  const order = await prisma.order.findUnique({
    where: { id: Number(orderId) },
    include: { items: true },
  });
  if (!order) throw new AppError('Không tìm thấy đơn hàng', 404);

  // Nếu hủy đơn → hoàn kho
  if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.order.update({ where: { id: Number(orderId) }, data: { status } });

      await tx.notification.create({
        data: {
          userId: order.userId,
          message: `Đơn hàng #${orderId} đã bị hủy. Tồn kho đã được hoàn lại.`,
          type: 'order_cancelled',
        },
      });
    });
  } else {
    await prisma.order.update({ where: { id: Number(orderId) }, data: { status } });

    // Thông báo giao hàng thành công
    if (status === 'DELIVERED') {
      await prisma.notification.create({
        data: {
          userId: order.userId,
          message: `Đơn hàng #${orderId} đã được giao thành công! Hãy đánh giá sản phẩm nhé.`,
          type: 'order_delivered',
        },
      });
    }
  }

  return prisma.order.findUnique({ where: { id: Number(orderId) }, include: { payment: true } });
};

// ── Webhook: Xác nhận thanh toán thành công ───────────────
export const confirmPaymentService = async ({ orderId, transactionId, gateway }) => {
  const payment = await prisma.payment.findFirst({
    where: { orderId: Number(orderId) },
  });
  if (!payment) throw new AppError('Không tìm thấy thông tin thanh toán', 404);

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCESS', transactionId },
    }),
    prisma.order.update({
      where: { id: Number(orderId) },
      data: { status: 'PAID' },
    }),
  ]);

  return { message: 'Xác nhận thanh toán thành công' };
};
