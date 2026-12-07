import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Clock, ArrowRight, ShoppingCart, Star } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { getProductsApi } from '../../api/product.api';
import { mapProductToCard } from '../../utils/productMapper';

export default function HotDealSection() {
  const addToCart = useCartStore((state) => state.addToCart);

  const [hotDealProduct, setHotDealProduct] = useState(null);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [timeLeft, setTimeLeft] = useState({
    hours: 2,
    minutes: 45,
    seconds: 30,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchDeals = async () => {
      try {
        const res = await getProductsApi({ isHotDeal: 'true', limit: 8 });
        if (!mounted) return;
        const mapped = (res.data?.data?.products || []).map(mapProductToCard);
        if (mapped.length > 0) {
          setHotDealProduct(mapped[0]);
          setBestSellers(mapped.slice(1, 7));
        } else {
          const fallback = await getProductsApi({ limit: 7 });
          if (!mounted) return;
          const fbMapped = (fallback.data?.data?.products || []).map(mapProductToCard);
          setHotDealProduct(fbMapped[0] || null);
          setBestSellers(fbMapped.slice(1, 7));
        }
      } catch (err) {
        console.error('Lỗi tải Hot Deal:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchDeals();
    return () => {
      mounted = false;
    };
  }, []);

  const formatNumber = (num) => String(num).padStart(2, '0');

  if (loading) {
    return (
      <section id="hot-deal" className="max-w-7xl mx-auto px-4 mt-12">
        <div className="h-96 bg-white rounded-2xl border border-gray-100 animate-pulse" />
      </section>
    );
  }

  if (!hotDealProduct) return null;

  const dealDiscount =
    hotDealProduct.oldPrice > hotDealProduct.price
      ? Math.round((1 - hotDealProduct.price / hotDealProduct.oldPrice) * 100)
      : 0;

  return (
    <section id="hot-deal" className="max-w-7xl mx-auto px-4 mt-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ── LEFT: DEAL HOT TRONG NGÀY (COUNTDOWN CARD) ── */}
        <div className="lg:col-span-4 bg-white rounded-2xl border-2 border-cyan-400 p-6 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-600 font-black text-base uppercase tracking-tight">
              <Flame className="w-5 h-5 fill-rose-600 animate-bounce" />
              <span>HOT DEAL HÔM NAY</span>
            </div>
            {dealDiscount > 0 && (
              <span className="bg-rose-500 text-white text-xs font-extrabold px-2.5 py-1 rounded-full">
                -{dealDiscount}%
              </span>
            )}
          </div>

          <Link
            to={`/products/${hotDealProduct.slug}`}
            className="w-full h-56 flex items-center justify-center p-4 my-2 group"
          >
            <img
              src={hotDealProduct.image}
              alt={hotDealProduct.name}
              className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
            />
          </Link>

          <div className="space-y-3 text-center">
            <div className="text-xs text-gray-500 font-medium">Bản Chính Hãng VN/A</div>
            <Link
              to={`/products/${hotDealProduct.slug}`}
              className="block font-extrabold text-gray-900 text-lg sm:text-xl line-clamp-1 hover:text-cyan-600 transition-colors"
            >
              {hotDealProduct.name}
            </Link>

            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl font-black text-rose-600">
                {formatCurrency(hotDealProduct.price)}
              </span>
              {hotDealProduct.oldPrice > hotDealProduct.price && (
                <span className="text-sm text-gray-400 line-through">
                  {formatCurrency(hotDealProduct.oldPrice)}
                </span>
              )}
            </div>

            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-xs text-gray-500 font-medium">
                <span>Kho hiện có</span>
                <span className="text-rose-600 font-semibold">
                  Còn {hotDealProduct.totalStock} sản phẩm
                </span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-rose-500 rounded-full transition-all duration-500"
                  style={{ width: '76%' }}
                />
              </div>
            </div>

            <div className="pt-2">
              <div className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-cyan-600" />
                KẾT THÚC TRONG
              </div>
              <div className="flex items-center justify-center gap-2 bg-[#111827] text-white py-2 px-3 rounded-xl font-mono shadow-inner">
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-cyan-400">{formatNumber(timeLeft.hours)}</span>
                  <span className="text-[9px] text-gray-400 font-sans">Giờ</span>
                </div>
                <span className="text-cyan-400 font-black text-lg">:</span>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-cyan-400">{formatNumber(timeLeft.minutes)}</span>
                  <span className="text-[9px] text-gray-400 font-sans">Phút</span>
                </div>
                <span className="text-cyan-400 font-black text-lg">:</span>
                <div className="flex flex-col items-center">
                  <span className="text-lg font-black text-rose-400 animate-pulse">{formatNumber(timeLeft.seconds)}</span>
                  <span className="text-[9px] text-gray-400 font-sans">Giây</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => addToCart(hotDealProduct)}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3 rounded-xl shadow-md cyan-glow-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>ĐẶT MUA NGAY</span>
            </button>
          </div>
        </div>

        {/* ── RIGHT: SẢN PHẨM BÁN CHẠY (BEST SELLERS GRID 2x3) ── */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-6 bg-cyan-500 rounded-full" />
              <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight">
                Sản phẩm bán chạy
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs sm:text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 transition-colors"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {bestSellers.map((item) => (
              <div
                key={item.id}
                className="group border border-gray-100 hover:border-cyan-300 rounded-xl p-3 sm:p-4 hover:shadow-lg transition-all flex flex-col justify-between bg-white relative"
              >
                <Link
                  to={`/products/${item.slug}`}
                  className="w-full h-32 sm:h-36 flex items-center justify-center p-2 mb-2 relative"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(item);
                    }}
                    className="absolute bottom-1 right-1 w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-500 hover:text-white flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-sm cursor-pointer"
                    title="Thêm vào giỏ"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </Link>

                <div className="space-y-1 text-left">
                  <div className="text-[11px] text-gray-400 font-medium">
                    {item.category}
                  </div>
                  <Link
                    to={`/products/${item.slug}`}
                    className="block text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 group-hover:text-cyan-600 transition-colors"
                  >
                    {item.name}
                  </Link>

                  <div className="flex items-center gap-1 text-[11px] text-amber-500 font-semibold">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{item.rating}</span>
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-baseline gap-1">
                    <span className="text-sm sm:text-base font-extrabold text-rose-600">
                      {formatCurrency(item.price)}
                    </span>
                    {item.oldPrice > item.price && (
                      <span className="text-[11px] text-gray-400 line-through">
                        {formatCurrency(item.oldPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
