import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatCurrency';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { 
    items, 
    isOpen, 
    closeCart, 
    updateQuantity, 
    removeFromCart, 
    getTotalPrice, 
    getTotalCount 
  } = useCartStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={closeCart}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-gray-900 text-base">
                Giỏ hàng của bạn ({getTotalCount()})
              </h3>
            </div>
            <button 
              onClick={closeCart}
              className="p-1 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-gray-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-gray-700">Giỏ hàng của bạn đang trống</h4>
                <p className="text-xs text-gray-500">
                  Hãy chọn thêm các sản phẩm công nghệ tuyệt vời từ MobileStore nhé!
                </p>
                <button
                  onClick={closeCart}
                  className="mt-2 bg-cyan-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl hover:bg-cyan-600 transition-colors"
                >
                  TIẾP TỤC MUA SẮM
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div 
                  key={item.variantId}
                  className="flex gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-cyan-200 transition-colors"
                >
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-20 h-20 object-contain rounded-lg p-1 bg-slate-50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.variantId)}
                          className="text-gray-400 hover:text-rose-500 transition-colors p-0.5"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {item.color} | {item.storage}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-slate-50">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-1 hover:bg-gray-200 text-gray-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="p-1 hover:bg-gray-200 text-gray-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-black text-rose-600 text-sm">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Bar */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 font-medium">Tạm tính:</span>
                <span className="text-lg font-black text-rose-600">
                  {formatCurrency(getTotalPrice())}
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Phí vận chuyển sẽ được tính tại bước thanh toán.
              </p>
              <button 
                onClick={() => {
                  closeCart();
                  navigate('/cart');
                }}
                className="w-full bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-gray-950 font-black py-3 rounded-xl shadow-lg cyan-glow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>XEM GIỎ HÀNG</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
