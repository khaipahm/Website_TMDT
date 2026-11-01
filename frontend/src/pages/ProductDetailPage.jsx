import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShoppingCart, Zap, Star, Shield, RefreshCw, Truck, Tag,
  ChevronRight, Plus, Minus, Heart, Share2,
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { formatCurrency } from '../utils/formatCurrency';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_PRODUCT = {
  id: 1,
  name: 'iPhone 15 Pro Max',
  slug: 'iphone-15-pro-max',
  brand: 'Apple',
  category: 'Smartphone',
  description:
    'iPhone 15 Pro Max với chip A17 Pro, màn hình Super Retina XDR 6.7 inch, hệ thống camera Pro với zoom quang 5x. Khung titan aerospace-grade siêu nhẹ và bền bỉ.',
  specs: [
    { label: 'Màn hình', value: '6.7 inch Super Retina XDR OLED, 2796x1290' },
    { label: 'Chip', value: 'Apple A17 Pro (3nm)' },
    { label: 'Camera sau', value: '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto' },
    { label: 'Camera trước', value: '12MP TrueDepth' },
    { label: 'Pin', value: '4422 mAh, sạc nhanh 27W' },
    { label: 'Kết nối', value: 'USB-C, Wi-Fi 6E, Bluetooth 5.3, NFC' },
    { label: 'Hệ điều hành', value: 'iOS 17' },
  ],
  variants: [
    { id: 1, color: 'Titan Tự Nhiên', colorHex: '#b5a898', storage: '256GB', price: 29490000, oldPrice: 34990000, stock: 5 },
    { id: 2, color: 'Titan Tự Nhiên', colorHex: '#b5a898', storage: '512GB', price: 34490000, oldPrice: 39990000, stock: 3 },
    { id: 3, color: 'Titan Tự Nhiên', colorHex: '#b5a898', storage: '1TB',   price: 44490000, oldPrice: 49990000, stock: 2 },
    { id: 4, color: 'Titan Đen',      colorHex: '#1c1c1e', storage: '256GB', price: 29490000, oldPrice: 34990000, stock: 8 },
    { id: 5, color: 'Titan Đen',      colorHex: '#1c1c1e', storage: '512GB', price: 34490000, oldPrice: 39990000, stock: 4 },
    { id: 6, color: 'Titan Xanh',     colorHex: '#394a5b', storage: '256GB', price: 29490000, oldPrice: 34990000, stock: 6 },
    { id: 7, color: 'Titan Trắng',    colorHex: '#f0ede8', storage: '256GB', price: 29490000, oldPrice: 34990000, stock: 3 },
  ],
  images: [
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
    'https://images.unsplash.com/photo-1696446702183-f4c56dbf6e94?w=600',
    'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600',
    'https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=600',
  ],
  avgRating: 4.8,
  reviewCount: 247,
};

const MOCK_REVIEWS = [
  { id: 1, user: 'Nguyễn Văn A', rating: 5, comment: 'Sản phẩm tuyệt vời, giao hàng nhanh, đóng gói cẩn thận!',            createdAt: '2024-10-15', helpful: 12 },
  { id: 2, user: 'Trần Thị B',   rating: 5, comment: 'iPhone 15 Pro Max rất xứng đáng với giá tiền, camera quá đỉnh!',      createdAt: '2024-10-12', helpful: 8 },
  { id: 3, user: 'Lê Văn C',     rating: 4, comment: 'Máy đẹp, hiệu năng mạnh. Chỉ tiếc là hơi nặng so với dòng thường.', createdAt: '2024-10-08', helpful: 5 },
];

const RELATED_PRODUCTS = [
  { id: 10, name: 'iPhone 15',          price: 22990000, image: 'https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=400', slug: 'iphone-15' },
  { id: 11, name: 'Samsung Galaxy S24 Ultra', price: 31990000, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400', slug: 'samsung-galaxy-s24-ultra' },
  { id: 12, name: 'Google Pixel 8 Pro', price: 26990000, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400', slug: 'google-pixel-8-pro' },
  { id: 13, name: 'OnePlus 12',         price: 19990000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400', slug: 'oneplus-12' },
];

// ─── Star component ───────────────────────────────────────────────────────────

function Stars({ rating, size = 'sm' }) {
  const px = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${px} ${s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
        />
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ProductDetailPage() {
  useParams(); // keep for when real API is wired up

  const product = MOCK_PRODUCT;
  const { variants, images, specs } = product;

  // Derived helpers
  const uniqueColors = [...new Map(variants.map((v) => [v.color, v])).values()];

  // State
  const [selectedImage, setSelectedImage]   = useState(0);
  const [selectedColor, setSelectedColor]   = useState(uniqueColors[0].color);
  const [activeTab, setActiveTab]           = useState('specs');
  const [quantity, setQuantity]             = useState(1);
  const [helpfulVotes, setHelpfulVotes]     = useState({});

  const storageOptions  = variants.filter((v) => v.color === selectedColor);
  const [selectedStorage, setSelectedStorage] = useState(storageOptions[0].storage);

  const currentVariant = variants.find(
    (v) => v.color === selectedColor && v.storage === selectedStorage,
  );

  const savings = currentVariant ? currentVariant.oldPrice - currentVariant.price : 0;

  const addToCart = useCartStore((s) => s.addToCart);

  // Handlers
  const handleColorChange = (color) => {
    setSelectedColor(color);
    const newOptions = variants.filter((v) => v.color === color);
    // keep storage if available, otherwise reset
    const kept = newOptions.find((v) => v.storage === selectedStorage);
    setSelectedStorage(kept ? selectedStorage : newOptions[0].storage);
    setQuantity(1);
  };

  const handleStorageChange = (storage) => {
    const v = variants.find((v) => v.color === selectedColor && v.storage === storage);
    if (!v || v.stock === 0) return;
    setSelectedStorage(storage);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!currentVariant) return;
    addToCart(
      {
        id: currentVariant.id,
        variantId: currentVariant.id,
        name: `${product.name} - ${selectedColor}`,
        color: selectedColor,
        storage: selectedStorage,
        price: currentVariant.price,
        oldPrice: currentVariant.oldPrice,
        image: images[0],
        quantity,
      },
      quantity,
    );
  };

  const handleHelpful = (reviewId) => {
    setHelpfulVotes((prev) => ({ ...prev, [reviewId]: !prev[reviewId] }));
  };

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = MOCK_REVIEWS.filter((r) => r.rating === star).length;
    return { star, count, pct: Math.round((count / MOCK_REVIEWS.length) * 100) };
  });

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link to="/" className="hover:text-cyan-400 transition-colors">Trang chủ</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/category/smartphone" className="hover:text-cyan-400 transition-colors">Điện thoại</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-300">{product.name}</span>
        </nav>

        {/* ── Main Grid: Gallery + Info ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">

          {/* Gallery */}
          <div className="space-y-4">
            {/* Main image */}
            <div className="relative rounded-xl overflow-hidden border border-cyan-500/20 bg-[#111827]">
              {currentVariant && currentVariant.stock > 0 && (
                <span className="absolute top-3 left-3 z-10 text-xs font-semibold bg-cyan-500 text-black px-2.5 py-1 rounded-full">
                  Bán chạy
                </span>
              )}
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                <button className="p-2 rounded-full bg-[#1a2235]/80 hover:bg-[#1a2235] transition-colors text-gray-400 hover:text-rose-400">
                  <Heart className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-full bg-[#1a2235]/80 hover:bg-[#1a2235] transition-colors text-gray-400 hover:text-cyan-400">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-3">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === i
                      ? 'border-cyan-500 ring-2 ring-cyan-500/30'
                      : 'border-gray-700/50 hover:border-gray-500'
                  }`}
                >
                  <img src={src} alt={`Thumbnail ${i + 1}`} className="w-full aspect-square object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            {/* Brand tag */}
            <span className="inline-block text-xs font-semibold tracking-widest text-cyan-400 border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 rounded">
              {product.brand.toUpperCase()}
            </span>

            {/* Name */}
            <h1 className="text-2xl font-bold text-white leading-snug">{product.name}</h1>

            {/* Rating row */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Stars rating={product.avgRating} />
              <span className="text-yellow-400 font-semibold">{product.avgRating}</span>
              <span className="text-gray-400">({product.reviewCount} đánh giá)</span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">Đã bán <span className="text-gray-300 font-medium">1.2k</span></span>
            </div>

            {/* Price */}
            {currentVariant && (
              <div className="bg-[#111827] rounded-xl p-4 border border-gray-700/50 space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-cyan-400">
                    {formatCurrency(currentVariant.price)}
                  </span>
                  <span className="text-lg text-gray-500 line-through">
                    {formatCurrency(currentVariant.oldPrice)}
                  </span>
                </div>
                <p className="text-sm text-emerald-400">
                  Tiết kiệm {formatCurrency(savings)}
                </p>
              </div>
            )}

            {/* Color picker */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400">
                Màu: <span className="text-white font-medium">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {uniqueColors.map(({ color, colorHex }) => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    title={color}
                    className={`w-9 h-9 rounded-full border-2 transition-all ${
                      selectedColor === color
                        ? 'border-cyan-400 ring-2 ring-cyan-500/50 scale-110'
                        : 'border-gray-600 hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: colorHex }}
                  />
                ))}
              </div>
            </div>

            {/* Storage picker */}
            <div className="space-y-2">
              <p className="text-sm text-gray-400">Dung lượng:</p>
              <div className="flex flex-wrap gap-2">
                {storageOptions.map(({ storage, stock }) => {
                  const outOfStock = stock === 0;
                  const active = selectedStorage === storage;
                  return (
                    <button
                      key={storage}
                      onClick={() => handleStorageChange(storage)}
                      disabled={outOfStock}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                        outOfStock
                          ? 'border-gray-700 text-gray-600 line-through cursor-not-allowed'
                          : active
                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-400'
                          : 'border-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      {storage}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock indicator */}
            {currentVariant && (
              <p className={`text-sm font-medium ${currentVariant.stock <= 5 ? 'text-orange-400' : 'text-gray-400'}`}>
                {currentVariant.stock === 0
                  ? '❌ Hết hàng'
                  : `⚡ Còn ${currentVariant.stock} sản phẩm`}
              </p>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-400">Số lượng:</p>
              <div className="flex items-center border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-gray-700 transition-colors text-gray-300"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-2 text-white font-semibold border-x border-gray-700 min-w-[48px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(currentVariant ? currentVariant.stock : 1, q + 1))
                  }
                  className="px-3 py-2 hover:bg-gray-700 transition-colors text-gray-300"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!currentVariant || currentVariant.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-cyan-500 text-cyan-400 font-semibold hover:bg-cyan-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                THÊM VÀO GIỎ
              </button>
              <button
                disabled={!currentVariant || currentVariant.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Zap className="w-5 h-5" />
                MUA NGAY
              </button>
            </div>

            {/* Service badges */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              {[
                { Icon: Shield,    text: 'Bảo hành 12 tháng' },
                { Icon: RefreshCw, text: 'Đổi trả 7 ngày' },
                { Icon: Truck,     text: 'Giao nhanh 2h' },
                { Icon: Tag,       text: 'Giá tốt nhất' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-xs text-gray-400">
                  <Icon className="w-4 h-4 text-cyan-500 flex-shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tab Section ── */}
        <div className="bg-[#111827] rounded-2xl border border-gray-700/50 mb-12 overflow-hidden">
          {/* Tab nav */}
          <div className="flex border-b border-gray-700/50">
            {[
              { key: 'specs',       label: 'Thông số kỹ thuật' },
              { key: 'description', label: 'Mô tả sản phẩm' },
              { key: 'reviews',     label: `Đánh giá (${product.reviewCount})` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-6 py-4 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                  activeTab === key
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-6">
            {/* Specs */}
            {activeTab === 'specs' && (
              <table className="w-full text-sm">
                <tbody>
                  {specs.map(({ label, value }, i) => (
                    <tr key={label} className={i % 2 === 0 ? 'bg-[#0d1525]' : 'bg-transparent'}>
                      <td className="py-3 px-4 text-gray-400 font-medium w-1/3 rounded-l-lg">{label}</td>
                      <td className="py-3 px-4 text-gray-200 rounded-r-lg">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Description */}
            {activeTab === 'description' && (
              <p className="text-gray-300 leading-relaxed max-w-3xl">{product.description}</p>
            )}

            {/* Reviews */}
            {activeTab === 'reviews' && (
              <div className="space-y-8">
                {/* Overview */}
                <div className="flex flex-col sm:flex-row gap-8 items-start">
                  <div className="text-center space-y-2">
                    <p className="text-6xl font-bold text-white">{product.avgRating}</p>
                    <Stars rating={product.avgRating} size="lg" />
                    <p className="text-sm text-gray-400">{product.reviewCount} đánh giá</p>
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    {ratingDistribution.map(({ star, count, pct }) => (
                      <div key={star} className="flex items-center gap-3">
                        <span className="text-sm text-gray-400 w-4">{star}</span>
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-yellow-400 h-2 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-400 w-6 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review list */}
                <div className="space-y-4">
                  {MOCK_REVIEWS.map((review) => {
                    const initials = review.user
                      .split(' ')
                      .map((w) => w[0])
                      .slice(-2)
                      .join('');
                    const voted = helpfulVotes[review.id];
                    return (
                      <div key={review.id} className="bg-[#0d1525] rounded-xl p-5 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-sm flex-shrink-0">
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-white">{review.user}</p>
                              <Stars rating={review.rating} />
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">{review.createdAt}</p>
                          </div>
                        </div>
                        <p className="text-gray-300 text-sm leading-relaxed">{review.comment}</p>
                        <button
                          onClick={() => handleHelpful(review.id)}
                          className={`text-xs transition-colors ${voted ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                          👍 Hữu ích ({review.helpful + (voted ? 1 : 0)})
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Related Products ── */}
        <section>
          <h2 className="text-xl font-bold text-white mb-5">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {RELATED_PRODUCTS.map((rp) => (
              <Link
                key={rp.id}
                to={`/product/${rp.slug}`}
                className="group bg-[#111827] border border-gray-700/50 rounded-xl overflow-hidden hover:border-cyan-500/40 transition-all"
              >
                <div className="overflow-hidden">
                  <img
                    src={rp.image}
                    alt={rp.name}
                    className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-sm font-medium text-gray-200 group-hover:text-white line-clamp-2 leading-snug">
                    {rp.name}
                  </p>
                  <p className="text-cyan-400 font-bold text-sm">{formatCurrency(rp.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
