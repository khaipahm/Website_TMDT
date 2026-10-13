import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
  items: [
    {
      id: 1,
      variantId: 1,
      name: 'iPhone 15 Pro Max',
      color: 'Titan Tự Nhiên',
      storage: '256GB',
      price: 29490000,
      oldPrice: 34990000,
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400',
      quantity: 1,
    }
  ],
  isOpen: false,

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  addToCart: (product, qty = 1) => {
    set((state) => {
      const existingIndex = state.items.findIndex(
        (item) => item.id === product.id && item.color === product.color
      );
      if (existingIndex > -1) {
        const newItems = [...state.items];
        newItems[existingIndex].quantity += qty;
        return { items: newItems, isOpen: true };
      }
      return {
        items: [
          ...state.items,
          {
            id: product.id,
            variantId: product.variantId || product.id,
            name: product.name,
            color: product.color || 'Tiêu chuẩn',
            storage: product.storage || '128GB',
            price: product.price,
            oldPrice: product.oldPrice || product.price * 1.15,
            image: product.image,
            quantity: qty,
          },
        ],
        isOpen: true,
      };
    });
  },

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(id);
      return;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, quantity } : item
      ),
    }));
  },

  removeFromCart: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },

  clearCart: () => set({ items: [] }),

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
