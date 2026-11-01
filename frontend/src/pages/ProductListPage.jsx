import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronDown, Star, ShoppingCart, Grid3x3, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCartStore } from '../store/useCartStore.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const MOCK_PRODUCTS = [
  { id: 1, name: 'iPhone 15 Pro Max 256GB', slug: 'iphone-15-pro-max', category: 'Smartphone', brand: 'Apple', price: 29490000, oldPrice: 34990000, rating: 5.0, reviewCount: 128, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400', inStock: true },
  { id: 2, name: 'Samsung Galaxy S24 Ultra 5G', slug: 'samsung-galaxy-s24-ultra', category: 'Smartphone', brand: 'Samsung', price: 27990000, oldPrice: 32990000, rating: 4.9, reviewCount: 95, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400', inStock: true },
  { id: 3, name: 'Xiaomi 14 Ultra 5G Leica', slug: 'xiaomi-14-ultra', category: 'Smartphone', brand: 'Xiaomi', price: 25490000, oldPrice: 29990000, rating: 4.8, reviewCount: 72, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400', inStock: true },
  { id: 4, name: 'Apple Watch Ultra 2 GPS', slug: 'apple-watch-ultra-2', category: 'Smartwatch', brand: 'Apple', price: 19490000, oldPrice: 21990000, rating: 5.0, reviewCount: 44, image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400', inStock: true },
  { id: 5, name: 'Samsung Galaxy Watch6 44mm', slug: 'galaxy-watch6-44mm', category: 'Smartwatch', brand: 'Samsung', price: 5490000, oldPrice: 6990000, rating: 4.8, reviewCount: 36, image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400', inStock: true },
  { id: 6, name: 'Sony WH-1000XM5 Chống Ồn', slug: 'sony-wh-1000xm5', category: 'Accessories', brand: 'Sony', price: 6990000, oldPrice: 8490000, rating: 4.9, reviewCount: 201, image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400', inStock: true },
  { id: 7, name: 'Apple AirPods Pro 2 USB-C', slug: 'airpods-pro-2-usbc', category: 'Accessories', brand: 'Apple', price: 5190000, oldPrice: 6190000, rating: 4.9, reviewCount: 188, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400', inStock: true },
  { id: 8, name: 'Samsung Galaxy Z Flip5 5G', slug: 'galaxy-z-flip5', category: 'Smartphone', brand: 'Samsung', price: 19990000, oldPrice: 25990000, rating: 4.7, reviewCount: 63, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400', inStock: false },
  { id: 9, name: 'Garmin Forerunner 965 AMOLED', slug: 'garmin-forerunner-965', category: 'Smartwatch', brand: 'Garmin', price: 15490000, oldPrice: 16990000, rating: 4.9, reviewCount: 29, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', inStock: true },
  { id: 10, name: 'Apple AirPods Max Sky Blue', slug: 'airpods-max-blue', category: 'Accessories', brand: 'Apple', price: 11990000, oldPrice: 13990000, rating: 4.8, reviewCount: 55, image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400', inStock: true },
  { id: 11, name: 'Xiaomi Watch 2 Pro', slug: 'xiaomi-watch-2-pro', category: 'Smartwatch', brand: 'Xiaomi', price: 4490000, oldPrice: 5490000, rating: 4.7, reviewCount: 41, image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400', inStock: true },
  { id: 12, name: 'Marshall Major IV Bluetooth', slug: 'marshall-major-iv', category: 'Accessories', brand: 'Marshall', price: 3690000, oldPrice: 4290000, rating: 4.7, reviewCount: 112, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', inStock: true },
];

const BRANDS = ['Tất cả', 'Apple', 'Samsung', 'Xiaomi', 'Sony', 'Garmin', 'Marshall'];
const CATEGORIES = ['Tất cả', 'Smartphone', 'Smartwatch', 'Accessories'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
  { value: 'rating', label: 'Đánh giá cao' },
];
const PRICE_RANGES = [
  { label: 'Tất cả', min: 0, max: Infinity },
  { label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { label: '5 – 10 triệu', min: 5000000, max: 10000000 },
  { label: '10 – 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 – 30 triệu', min: 20000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: Infinity },
];
const PER_PAGE = 9;

export default function ProductListPage() {
  const addToCart = useCartStore((s) => s.addToCart);
  const [keyword, setKeyword]       = useState('');
  const [brand, setBrand]           = useState('Tất cả');
  const [category, setCategory]     = useState('Tất cả');
  const [priceIdx, setPriceIdx]     = useState(0);
  const [sortBy, setSortBy]         = useState('newest');
  const [viewMode, setViewMode]     = useState('grid');
  const [page, setPage]             = useState(1);
  const [mobileFilter, setMobileFilter] = useState(false);

  const filtered = MOCK_PRODUCTS.filter((p) => {
    const { min, max } = PRICE_RANGES[priceIdx];
    return (
      (!keyword || p.name.toLowerCase().includes(keyword.toLowerCase())) &&
      (brand === 'Tất cả' || p.brand === brand) &&
      (category === 'Tất cả' || p.category === category) &&
      p.price >= min && p.price <= max
    );
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.id - a.id;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const discount = (p) => Math.round((1 - p.price / p.oldPrice) * 100);
  const reset = () => { setKeyword(''); setBrand('Tất cả'); setCategory('Tất cả'); setPriceIdx(0); setPage(1); };

  const Sidebar = () => (
    <div className="space-y-5 text-sm">
      {[{ title: 'Danh mục', list: CATEGORIES, val: category, set: setCategory },
        { title: 'Thương hiệu', list: BRANDS, val: brand, set: setBrand }].map(({ title, list, val, set }) => (
        <div key={title}>
          <h4 className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wide">{title}</h4>
          {list.map((v) => (
            <button key={v} onClick={() => { set(v); setPage(1); }}
              className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${val === v ? 'bg-cyan-500 text-white font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}>
              {v}
            </button>
          ))}
        </div>
      ))}
      <div>
        <h4 className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wide">Khoảng giá</h4>
        {PRICE_RANGES.map((r, i) => (
          <button key={i} onClick={() => { setPriceIdx(i); setPage(1); }}
            className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${priceIdx === i ? 'bg-cyan-500 text-white font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}>
            {r.label}
          </button>
        ))}
      </div>
      <button onClick={reset} className="w-full py-2 border border-gray-200 rounded-xl text-xs text-gray-500 hover:border-rose-400 hover:text-rose-500 transition-all font-semibold">Xoá bộ lọc</button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-cyan-600">Trang chủ</Link>
        <span>/</span>
        <span className="text-gray-700 font-semibold">Tất cả sản phẩm</span>
      </nav>
      <div className="flex gap-6">
        <aside className="hidden lg:block w-60 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-gray-900">Bộ lọc</h3>
              <SlidersHorizontal className="w-4 h-4 text-cyan-500" />
            </div>
            <Sidebar />
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm mb-4 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-40">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
                placeholder="Tìm kiếm sản phẩm..." className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-cyan-400 bg-slate-50" />
            </div>
            <div className="relative">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="pl-3 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-white appearance-none cursor-pointer focus:outline-none">
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <div className="flex border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:bg-gray-50'}`}><Grid3x3 className="w-4 h-4" /></button>
              <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:bg-gray-50'}`}><List className="w-4 h-4" /></button>
            </div>
            <button onClick={() => setMobileFilter(true)} className="lg:hidden flex items-center gap-1 px-3 py-2 text-sm border border-gray-200 rounded-xl text-gray-600">
              <SlidersHorizontal className="w-4 h-4" /> Lọc
            </button>
            <span className="text-xs text-gray-400 ml-auto">{filtered.length} sản phẩm</span>
          </div>

          {pageItems.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 text-center border border-gray-100">
              <div className="text-5xl mb-3">🔍</div>
              <h3 className="font-bold text-gray-700">Không tìm thấy sản phẩm</h3>
              <button onClick={reset} className="mt-3 text-sm text-cyan-600 font-semibold hover:underline">Xoá bộ lọc</button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {pageItems.map((p) => (
                <div key={p.id} className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col">
                  <Link to={`/products/${p.slug}`} className="relative block h-44 bg-slate-50 flex items-center justify-center p-3">
                    <img src={p.image} alt={p.name} className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded">-{discount(p)}%</span>
                    {!p.inStock && <div className="absolute inset-0 bg-white/75 flex items-center justify-center"><span className="font-bold text-gray-500 text-sm">Hết hàng</span></div>}
                  </Link>
                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="text-xs text-gray-400 mb-1">{p.brand} · {p.category}</div>
                      <Link to={`/products/${p.slug}`} className="font-bold text-gray-900 text-sm line-clamp-2 hover:text-cyan-600 transition-colors">{p.name}</Link>
                      <div className="flex items-center gap-1 text-xs text-amber-500 mt-1">
                        <Star className="w-3 h-3 fill-amber-400" /> {p.rating} <span className="text-gray-400">({p.reviewCount})</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="font-black text-rose-600">{formatCurrency(p.price)}</span>
                        <span className="text-xs text-gray-400 line-through">{formatCurrency(p.oldPrice)}</span>
                      </div>
                      <button disabled={!p.inStock} onClick={() => addToCart(p)} className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 bg-gray-50 hover:bg-cyan-500 hover:text-white border border-gray-200 hover:border-cyan-500 text-gray-800">
                        <ShoppingCart className="w-3.5 h-3.5" /> {p.inStock ? 'THÊM VÀO GIỎ' : 'HẾT HÀNG'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {pageItems.map((p) => (
                <div key={p.id} className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 shadow-sm hover:shadow-lg transition-all p-4 flex gap-4 items-center">
                  <Link to={`/products/${p.slug}`} className="w-20 h-20 flex-shrink-0 bg-slate-50 rounded-xl flex items-center justify-center p-2">
                    <img src={p.image} alt={p.name} className="max-h-full object-contain group-hover:scale-105 transition-transform" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-400">{p.brand} · {p.category}</div>
                    <Link to={`/products/${p.slug}`} className="font-bold text-gray-900 hover:text-cyan-600 line-clamp-1 mt-0.5">{p.name}</Link>
                    <div className="flex items-center gap-1 text-xs text-amber-500 mt-1"><Star className="w-3 h-3 fill-amber-400" /> {p.rating}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-black text-rose-600 text-lg">{formatCurrency(p.price)}</div>
                    <div className="text-xs text-gray-400 line-through">{formatCurrency(p.oldPrice)}</div>
                    <button disabled={!p.inStock} onClick={() => addToCart(p)} className="mt-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-50 hover:bg-cyan-500 hover:text-white border border-cyan-200 text-cyan-700 transition-all disabled:opacity-40">
                      {p.inStock ? 'Thêm giỏ' : 'Hết hàng'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-xl border border-gray-200 hover:border-cyan-400 disabled:opacity-40 transition-all"><ChevronLeft className="w-4 h-4" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${page === n ? 'bg-cyan-500 text-white shadow' : 'border border-gray-200 hover:border-cyan-400 text-gray-600'}`}>{n}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-xl border border-gray-200 hover:border-cyan-400 disabled:opacity-40 transition-all"><ChevronRight className="w-4 h-4" /></button>
            </div>
          )}
        </div>
      </div>

      {mobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFilter(false)} />
          <div className="absolute right-0 inset-y-0 w-72 bg-white shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black">Bộ lọc</h3>
              <button onClick={() => setMobileFilter(false)} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}
