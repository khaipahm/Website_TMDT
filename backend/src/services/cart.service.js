import prisma from '../config/db.js';
import AppError from '../utils/AppError.js';

// ── Lấy giỏ hàng của user kèm chi tiết sản phẩm ──
export const getCartService = async (userId) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { orderBy: { displayOrder: 'asc' }, take: 1 },
                },
              },
            },
          },
        },
        orderBy: { id: 'asc' },
      },
    },
  });

  // Tự động tạo giỏ hàng nếu chưa có (edge case)
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: { items: true },
    });
  }

  return cart;
};

// ── Thêm sản phẩm vào giỏ ──
export const addCartItemService = async (userId, { variantId, quantity = 1 }) => {
  const variant = await prisma.productVariant.findUnique({
    where: { id: Number(variantId) },
  });
  if (!variant) throw new AppError('Biến thể sản phẩm không tồn tại', 404);
  if (variant.stock < quantity) throw new AppError('Số lượng tồn kho không đủ', 400);

  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) cart = await prisma.cart.create({ data: { userId } });

  // Nếu đã có trong giỏ thì cộng dồn số lượng
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: Number(variantId) } },
  });

  if (existingItem) {
    const newQty = existingItem.quantity + Number(quantity);
    if (variant.stock < newQty) throw new AppError(`Chỉ còn ${variant.stock} sản phẩm trong kho`, 400);

    return prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQty },
      include: { variant: { include: { product: { include: { images: { take: 1 } } } } } },
    });
  }

  return prisma.cartItem.create({
    data: { cartId: cart.id, variantId: Number(variantId), quantity: Number(quantity) },
    include: { variant: { include: { product: { include: { images: { take: 1 } } } } } },
  });
};

// ── Cập nhật số lượng 1 item ──
export const updateCartItemService = async (userId, itemId, quantity) => {
  const item = await prisma.cartItem.findUnique({
    where: { id: Number(itemId) },
    include: { cart: true, variant: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError('Không tìm thấy sản phẩm trong giỏ hàng', 404);
  }
  if (item.variant.stock < quantity) {
    throw new AppError(`Chỉ còn ${item.variant.stock} sản phẩm trong kho`, 400);
  }

  return prisma.cartItem.update({
    where: { id: Number(itemId) },
    data: { quantity: Number(quantity) },
    include: { variant: { include: { product: { include: { images: { take: 1 } } } } } },
  });
};

// ── Xoá 1 item khỏi giỏ ──
export const removeCartItemService = async (userId, itemId) => {
  const item = await prisma.cartItem.findUnique({
    where: { id: Number(itemId) },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError('Không tìm thấy sản phẩm trong giỏ hàng', 404);
  }

  await prisma.cartItem.delete({ where: { id: Number(itemId) } });
};

// ── Xoá toàn bộ giỏ hàng ──
export const clearCartService = async (userId) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};
