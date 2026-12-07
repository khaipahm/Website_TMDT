import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { getProductsApi, getCategoriesApi } from '../../api/product.api';
import { mapProductToCard } from '../../utils/productMapper';

export default function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState('all');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    let mounted = true;
    const fetchInitial = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getProductsApi({ limit: 12 }),
          getCategoriesApi(),
        ]);
        if (!mounted) return;
        const rawProducts = prodRes.data?.data?.products || [];
        const rawCats = catRes.data?.data?.categories || [];
        setProducts(rawProducts.map(mapProductToCard));
        setCategories(rawCats);
      } catch (err) {
        console.error('Lỗi tải sản phẩm nổi bật:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchInitial();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered =
    activeTab === 'all'
      ? products
      : products.filter((p) => p.categorySlug === activeTab);

  return (
    <section id="featured" className="max-w-7xl mx-auto px-4 mt-14">
      {/* SECTION HEADER & TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Sản phẩm nổi bật
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Tuyển chọn các thiết bị công nghệ chính hãng từ Database
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'all'
                ? 'bg-gray-950 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
            }`}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === cat.slug
                  ? 'bg-gray-950 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS GRID */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-5 h-80 animate-pulse flex flex-col justify-between"
            >
              <div className="w-full h-44 bg-slate-100 rounded-xl" />
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded w-1/3" />
                <div className="h-4 bg-slate-100 rounded w-2/3" />
                <div className="h-9 bg-slate-100 rounded-xl w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 text-sm">
          Chưa có sản phẩm nào trong danh mục này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {filtered.slice(0, 9).map((product) => {
            const discountPct =
              product.oldPrice > product.price
                ? Math.round((1 - product.price / product.oldPrice) * 100)
                : 0;
            return (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between relative overflow-hidden"
              >
                {discountPct > 0 && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                      GIẢM {discountPct}%
                    </span>
                  </div>
                )}

                <Link
                  to={`/products/${product.slug}`}
                  className="w-full h-44 sm:h-48 flex items-center justify-center p-3 my-2 relative"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow"
                  />
                </Link>

                <div className="space-y-2 text-left pt-2 border-t border-gray-50">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-medium">{product.category}</span>
                    <div className="flex items-center gap-1 text-amber-500 font-semibold text-[11px]">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{product.rating}</span>
                    </div>
                  </div>

                  <Link
                    to={`/products/${product.slug}`}
                    className="block font-bold text-gray-900 text-sm sm:text-base line-clamp-1 group-hover:text-cyan-600 transition-colors"
                  >
                    {product.name}
                  </Link>

                  <div className="flex items-baseline gap-2">
                    <span className="text-base sm:text-lg font-black text-rose-600">
                      {formatCurrency(product.price)}
                    </span>
                    {product.oldPrice > product.price && (
                      <span className="text-xs text-gray-400 line-through">
                        {formatCurrency(product.oldPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    disabled={!product.inStock}
                    onClick={() => addToCart(product)}
                    className="w-full mt-2 bg-gray-50 hover:bg-cyan-500 text-gray-800 hover:text-white border border-gray-200 hover:border-cyan-500 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group-hover:shadow disabled:opacity-40"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{product.inStock ? 'THÊM VÀO GIỎ' : 'HẾT HÀNG'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Xem Thêm Button */}
      <div className="text-center mt-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-gray-300 hover:border-cyan-500 text-gray-700 hover:text-cyan-600 text-xs font-bold transition-all bg-white hover:bg-cyan-50/50 shadow-sm"
        >
          <span>Xem tất cả sản phẩm</span>
          <span>→</span>
        </Link>
      </div>
    </section>
  );
}
