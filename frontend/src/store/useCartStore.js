import { create } from 'zustand';
import {
  getCartApi,
  addCartItemApi,
  updateCartItemApi,
  removeCartItemApi,
  clearCartApi,
} from '../api/cart.api';

const CART_STORAGE_KEY = 'mobilestore_cart';

function readLocalCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function mapServerItems(cart) {
  return (cart?.items || []).map((item) => {
    const v = item.variant || {};
    const p = v.product || {};
    const price = Number(v.price || 0);
    return {
      cartItemId: item.id,
      id: p.id || item.variantId,
      variantId: item.variantId,
      name: p.name || 'Sản phẩm',
      color: v.color || 'Tiêu chuẩn',
      storage: v.rom || '',
      price,
      oldPrice: v.oldPrice ? Number(v.oldPrice) : Math.round(price * 1.15),
      image:
        p.images?.[0]?.url ||
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
      quantity: item.quantity,
    };
  });
}

export const useCartStore = create((set, get) => ({
  items: readLocalCart(),
  isOpen: false,

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  fetchCart: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const res = await getCartApi();
      const cart = res.data?.data?.cart;
      const mapped = mapServerItems(cart);
      saveLocalCart(mapped);
      set({ items: mapped });
    } catch (err) {
      console.error('Lỗi đồng bộ giỏ hàng:', err);
    }
  },

  addToCart: async (product, qty = 1) => {
    const variantId = product.variantId || product.id;
    set((state) => {
      const existingIndex = state.items.findIndex(
        (item) => item.variantId === variantId
      );
      let nextItems;
      if (existingIndex > -1) {
        nextItems = [...state.items];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantity: nextItems[existingIndex].quantity + qty,
        };
      } else {
        nextItems = [
          ...state.items,
          {
            id: product.id,
            variantId,
            name: product.name,
            color: product.color || 'Tiêu chuẩn',
            storage: product.storage || '',
            price: Number(product.price),
            oldPrice: Number(product.oldPrice || product.price * 1.15),
            image: product.image,
            quantity: qty,
          },
        ];
      }
      saveLocalCart(nextItems);
      return { items: nextItems, isOpen: true };
    });

    if (localStorage.getItem('accessToken')) {
      try {
        await addCartItemApi({ variantId, quantity: qty });
        await get().fetchCart();
      } catch (err) {
        console.error('Lỗi thêm vào giỏ trên server:', err);
      }
    }
  },

  updateQuantity: async (variantId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(variantId);
      return;
    }

    const targetItem = get().items.find((item) => item.variantId === variantId);
    set((state) => {
      const nextItems = state.items.map((item) =>
        item.variantId === variantId ? { ...item, quantity } : item
      );
      saveLocalCart(nextItems);
      return { items: nextItems };
    });

    if (localStorage.getItem('accessToken') && targetItem?.cartItemId) {
      try {
        await updateCartItemApi(targetItem.cartItemId, quantity);
      } catch (err) {
        console.error('Lỗi cập nhật số lượng giỏ hàng:', err);
      }
    }
  },

  removeFromCart: async (variantId) => {
    const targetItem = get().items.find((item) => item.variantId === variantId);
    set((state) => {
      const nextItems = state.items.filter(
        (item) => item.variantId !== variantId
      );
      saveLocalCart(nextItems);
      return { items: nextItems };
    });

    if (localStorage.getItem('accessToken') && targetItem?.cartItemId) {
      try {
        await removeCartItemApi(targetItem.cartItemId);
      } catch (err) {
        console.error('Lỗi xoá sản phẩm khỏi giỏ:', err);
      }
    }
  },

  clearCart: async (syncServer = false) => {
    saveLocalCart([]);
    set({ items: [] });
    if (syncServer && localStorage.getItem('accessToken')) {
      try {
        await clearCartApi();
      } catch (err) {
        console.error('Lỗi xoá giỏ hàng trên server:', err);
      }
    }
  },

  getTotalCount: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  },
}));
