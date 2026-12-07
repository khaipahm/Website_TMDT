import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  Star,
  ShoppingCart,
  Grid3x3,
  List,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import {
  getProductsApi,
  getBrandsApi,
  getCategoriesApi,
} from '../api/product.api.js';
import { mapProductToCard } from '../utils/productMapper.js';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
  { value: 'rating', label: 'Đánh giá cao' },
];

const PRICE_RANGES = [
  { label: 'Tất cả', min: undefined, max: undefined },
  { label: 'Dưới 5 triệu', min: 0, max: 5000000 },
  { label: '5 – 10 triệu', min: 5000000, max: 10000000 },
  { label: '10 – 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 – 30 triệu', min: 20000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: undefined },
];

const PER_PAGE = 9;

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const addToCart = useCartStore((s) => s.addToCart);

  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const [brandSlug, setBrandSlug] = useState(searchParams.get('brand') || '');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || '');
  const [isHotDeal, setIsHotDeal] = useState(searchParams.get('sale') === 'true');
  const [priceIdx, setPriceIdx] = useState(0);
  const [sortBy, setSortBy] = useState('createdAt');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [mobileFilter, setMobileFilter] = useState(false);

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Sync URL search params when user clicks Header nav or searches
  useEffect(() => {
    setKeyword(searchParams.get('search') || '');
    setBrandSlug(searchParams.get('brand') || '');
    setCategorySlug(searchParams.get('category') || '');
    setIsHotDeal(searchParams.get('sale') === 'true');
    setPage(1);
  }, [searchParams]);

  // Load brands & categories once
  useEffect(() => {
    let mounted = true;
    Promise.all([getBrandsApi(), getCategoriesApi()])
      .then(([bRes, cRes]) => {
        if (!mounted) return;
        setBrands(bRes.data?.data?.brands || []);
        setCategories(cRes.data?.data?.categories || []);
      })
      .catch((err) => console.error('Lỗi tải bộ lọc:', err));
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch products from PostgreSQL via backend API
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const { min, max } = PRICE_RANGES[priceIdx];
    const params = {
      page,
      limit: PER_PAGE,
      sortBy,
      ...(keyword.trim() && { keyword: keyword.trim() }),
      ...(brandSlug && { brandSlug }),
      ...(categorySlug && { categorySlug }),
      ...(isHotDeal && { isHotDeal: 'true' }),
      ...(min !== undefined && { minPrice: min }),
      ...(max !== undefined && { maxPrice: max }),
    };

    getProductsApi(params)
      .then((res) => {
        if (!mounted) return;
        const data = res.data?.data;
        setProducts((data?.products || []).map(mapProductToCard));
        setPagination(data?.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => {
        console.error('Lỗi tải danh sách sản phẩm:', err);
        if (mounted) setProducts([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [page, keyword, brandSlug, categorySlug, isHotDeal, priceIdx, sortBy]);

  const discount = (p) =>
    p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  const reset = () => {
    setKeyword('');
    setBrandSlug('');
    setCategorySlug('');
    setIsHotDeal(false);
    setPriceIdx(0);
    setSortBy('createdAt');
    setPage(1);
    setSearchParams({});
  };

  const Sidebar = () => (
    <div className="space-y-5 text-sm">
      <div>
        <h4 className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wide">
          Danh mục
        </h4>
        <button
          onClick={() => {
            setCategorySlug('');
            setPage(1);
          }}
          className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${
            !categorySlug
              ? 'bg-cyan-500 text-white font-semibold'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Tất cả
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCategorySlug(c.slug);
              setPage(1);
            }}
            className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${
              categorySlug === c.slug
                ? 'bg-cyan-500 text-white font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div>
        <h4 className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wide">
          Thương hiệu
        </h4>
        <button
          onClick={() => {
            setBrandSlug('');
            setPage(1);
          }}
          className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${
            !brandSlug
              ? 'bg-cyan-500 text-white font-semibold'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Tất cả
        </button>
        {brands.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              setBrandSlug(b.slug);
              setPage(1);
            }}
            className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${
              brandSlug === b.slug
                ? 'bg-cyan-500 text-white font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div>
        <h4 className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wide">
          Khoảng giá
        </h4>
        {PRICE_RANGES.map((r, i) => (
          <button
            key={i}
            onClick={() => {
              setPriceIdx(i);
              setPage(1);
            }}
            className={`block w-full text-left px-3 py-1.5 rounded-lg mb-0.5 transition-all ${
              priceIdx === i
                ? 'bg-cyan-500 text-white font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <button
        onClick={reset}
        className="w-full py-2 border border-gray-200 rounded-xl text-xs text-gray-500 hover:border-rose-400 hover:text-rose-500 transition-all font-semibold"
      >
        Xoá bộ lọc
      </button>
    </div>
  );

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-cyan-600">
            Trang chủ
          </Link>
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
                <input
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm kiếm sản phẩm..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-cyan-400 bg-slate-50 text-gray-900"
                />
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="pl-3 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-white text-gray-800 appearance-none cursor-pointer focus:outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>
              <div className="flex border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${
                    viewMode === 'grid'
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${
                    viewMode === 'list'
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => setMobileFilter(true)}
                className="lg:hidden flex items-center gap-1 px-3 py-2 text-sm border border-gray-200 rounded-xl text-gray-600"
              >
                <SlidersHorizontal className="w-4 h-4" /> Lọc
              </button>
              <span className="text-xs text-gray-400 ml-auto">
                {pagination.total} sản phẩm
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl border border-gray-100 p-4 h-80 animate-pulse"
                  >
                    <div className="h-44 bg-slate-100 rounded-xl mb-3" />
                    <div className="h-4 bg-slate-100 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-slate-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center border border-gray-100">
                <div className="text-5xl mb-3">🔍</div>
                <h3 className="font-bold text-gray-700">Không tìm thấy sản phẩm</h3>
                <button
                  onClick={reset}
                  className="mt-3 text-sm text-cyan-600 font-semibold hover:underline"
                >
                  Xoá bộ lọc
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/products/${p.slug}`}
                      className="relative block h-44 bg-slate-50 flex items-center justify-center p-3"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                      {discount(p) > 0 && (
                        <span className="absolute top-2 left-2 bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded">
                          -{discount(p)}%
                        </span>
                      )}
                      {!p.inStock && (
                        <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
                          <span className="font-bold text-gray-500 text-sm">Hết hàng</span>
                        </div>
                      )}
                    </Link>
                    <div className="p-4 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="text-xs text-gray-400 mb-1">
                          {p.brand} · {p.category}
                        </div>
                        <Link
                          to={`/products/${p.slug}`}
                          className="font-bold text-gray-900 text-sm line-clamp-2 hover:text-cyan-600 transition-colors"
                        >
                          {p.name}
                        </Link>
                        <div className="flex items-center gap-1 text-xs text-amber-500 mt-1">
                          <Star className="w-3 h-3 fill-amber-400" /> {p.rating}{' '}
                          <span className="text-gray-400">({p.reviewCount})</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-50">
                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="font-black text-rose-600">
                            {formatCurrency(p.price)}
                          </span>
                          {p.oldPrice > p.price && (
                            <span className="text-xs text-gray-400 line-through">
                              {formatCurrency(p.oldPrice)}
                            </span>
                          )}
                        </div>
                        <button
                          disabled={!p.inStock}
                          onClick={() => addToCart(p)}
                          className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 bg-gray-50 hover:bg-cyan-500 hover:text-white border border-gray-200 hover:border-cyan-500 text-gray-800 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />{' '}
                          {p.inStock ? 'THÊM VÀO GIỎ' : 'HẾT HÀNG'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 shadow-sm hover:shadow-lg transition-all p-4 flex gap-4 items-center"
                  >
                    <Link
                      to={`/products/${p.slug}`}
                      className="w-20 h-20 flex-shrink-0 bg-slate-50 rounded-xl flex items-center justify-center p-2"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400">
                        {p.brand} · {p.category}
                      </div>
                      <Link
                        to={`/products/${p.slug}`}
                        className="font-bold text-gray-900 hover:text-cyan-600 line-clamp-1 mt-0.5"
                      >
                        {p.name}
                      </Link>
                      <div className="flex items-center gap-1 text-xs text-amber-500 mt-1">
                        <Star className="w-3 h-3 fill-amber-400" /> {p.rating}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-black text-rose-600 text-lg">
                        {formatCurrency(p.price)}
                      </div>
                      {p.oldPrice > p.price && (
                        <div className="text-xs text-gray-400 line-through">
                          {formatCurrency(p.oldPrice)}
                        </div>
                      )}
                      <button
                        disabled={!p.inStock}
                        onClick={() => addToCart(p)}
                        className="mt-2 px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-50 hover:bg-cyan-500 hover:text-white border border-cyan-200 text-cyan-700 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        {p.inStock ? 'Thêm giỏ' : 'Hết hàng'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-xl border border-gray-200 hover:border-cyan-400 disabled:opacity-40 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                      page === n
                        ? 'bg-cyan-500 text-white shadow'
                        : 'border border-gray-200 hover:border-cyan-400 text-gray-600'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="p-2 rounded-xl border border-gray-200 hover:border-cyan-400 disabled:opacity-40 transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileFilter(false)}
          />
          <div className="absolute right-0 inset-y-0 w-72 bg-white shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black">Bộ lọc</h3>
              <button
                onClick={() => setMobileFilter(false)}
                className="p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}
