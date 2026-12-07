import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck,
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { formatCurrency } from '../utils/formatCurrency';

const FREE_SHIPPING_THRESHOLD = 500000;
const SHIPPING_FEE = 30000;

export default function CartPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-cyan-400 transition-colors">Trang chủ</Link>
          <span>/</span>
          <span className="text-gray-200">Giỏ hàng</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-cyan-400 text-sm font-semibold mb-2">MOBILESTORE</p>
            <h1 className="text-2xl sm:text-3xl font-black">Giỏ hàng của bạn</h1>
          </div>
          {items.length > 0 && (
            <span className="text-sm text-gray-400">{itemCount} sản phẩm</span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl px-5 py-14 sm:py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag size={30} />
            </div>
            <h2 className="text-xl font-bold mb-2">Giỏ hàng đang trống</h2>
            <p className="text-gray-400 text-sm mb-7">
              Hãy chọn sản phẩm bạn yêu thích và quay lại đây để đặt hàng.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-5 py-3 rounded-xl transition-colors"
            >
              <ArrowLeft size={17} />
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            <section className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden">
              <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_120px_140px] gap-4 px-5 py-4 border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                <span>Sản phẩm</span>
                <span className="text-center">Số lượng</span>
                <span className="text-right">Thành tiền</span>
              </div>

              <div className="divide-y divide-gray-800">
                {items.map((item) => (
                  <article key={item.variantId} className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_120px_140px] gap-4 items-center">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#0b0f19] border border-gray-800 rounded-xl shrink-0 p-2">
                        <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-semibold text-sm sm:text-base text-white line-clamp-2">{item.name}</h2>
                        <p className="text-xs text-gray-500 mt-1">
                          {[item.color, item.storage].filter(Boolean).join(' · ')}
                        </p>
                        <p className="text-cyan-400 font-semibold text-sm mt-2">{formatCurrency(item.price)}</p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-rose-400 mt-2 transition-colors"
                        >
                          <Trash2 size={13} />
                          Xóa
                        </button>
                      </div>
                    </div>

                    <div className="flex sm:justify-center items-center gap-3">
                      <span className="sm:hidden text-xs text-gray-500">Số lượng</span>
                      <div className="inline-flex items-center border border-gray-700 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          aria-label={`Giảm số lượng ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tăng số lượng ${item.name}`}
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="sm:text-right text-sm font-bold text-white flex justify-between sm:block">
                      <span className="sm:hidden text-xs text-gray-500 font-normal">Thành tiền</span>
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                  </article>
                ))}
              </div>

              <div className="px-4 sm:px-5 py-4 border-t border-gray-800 flex flex-wrap justify-between gap-3">
                <Link to="/products" className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-medium">
                  <ArrowLeft size={16} />
                  Tiếp tục mua sắm
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={15} />
                  Xóa giỏ hàng
                </button>
              </div>
            </section>

            <aside className="bg-[#111827] border border-gray-800 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold mb-5">Tóm tắt đơn hàng</h2>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Tạm tính ({itemCount} sản phẩm)</span>
                  <span className="text-white">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Phí vận chuyển</span>
                  <span className={shippingFee === 0 ? 'text-green-400' : 'text-white'}>
                    {shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}
                  </span>
                </div>
                <div className="border-t border-gray-800 pt-4 flex justify-between items-center">
                  <span className="font-bold">Tổng cộng</span>
                  <span className="text-xl font-black text-cyan-400">{formatCurrency(total)}</span>
                </div>
              </div>

              {shippingFee > 0 && (
                <div className="mt-5 flex gap-2.5 rounded-xl bg-cyan-500/5 border border-cyan-500/15 p-3 text-xs text-gray-400">
                  <Truck size={16} className="text-cyan-400 shrink-0" />
                  <span>
                    Mua thêm {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} để được miễn phí vận chuyển.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full mt-5 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3.5 rounded-xl transition-colors"
              >
                Tiến hành thanh toán
                <ArrowRight size={17} />
              </button>
              <p className="text-center text-xs text-gray-600 mt-3">Thanh toán an toàn và bảo mật</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
