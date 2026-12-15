import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Star,
  Shield,
  RefreshCw,
  Truck,
  Tag,
  ChevronRight,
  Plus,
  Minus,
  Heart,
  Share2,
  Send,
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { formatCurrency } from '../utils/formatCurrency';
import {
  getProductDetailApi,
  getProductsApi,
  createReviewApi,
} from '../api/product.api';
import { mapProductToCard } from '../utils/productMapper';

function Stars({ rating, size = 'sm' }) {
  const px = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`${px} ${
            s <= Math.round(rating)
              ? 'text-yellow-400 fill-yellow-400'
              : 'text-gray-600'
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const addToCart = useCartStore((s) => s.addToCart);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [activeTab, setActiveTab] = useState('specs');
  const [quantity, setQuantity] = useState(1);
  const [helpfulVotes, setHelpfulVotes] = useState({});

  // Review form state
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewMsg, setReviewMsg] = useState({ type: '', text: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProductDetailApi(slug);
      const data = res.data?.data?.product;
      if (!data) {
        setError('Không tìm thấy sản phẩm');
        return;
      }
      setProduct(data);
      setSelectedImage(0);
      setQuantity(1);

      const variants = data.variants || [];
      if (variants.length > 0) {
        const firstColor = variants[0].color;
        setSelectedColor(firstColor);
        const firstOption = variants.find((v) => v.color === firstColor);
        setSelectedStorage(firstOption?.rom || '');
      }

      // Fetch related products in same category
      if (data.categoryId) {
        const relRes = await getProductsApi({ categoryId: data.categoryId, limit: 5 });
        const relList = (relRes.data?.data?.products || [])
          .filter((p) => p.id !== data.id)
          .slice(0, 4)
          .map(mapProductToCard);
        setRelatedProducts(relList);
      }
    } catch (err) {
      console.error('Lỗi tải chi tiết sản phẩm:', err);
      setError('Không tìm thấy sản phẩm hoặc lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-square rounded-xl bg-[#111827]" />
          <div className="space-y-4">
            <div className="h-6 bg-[#111827] rounded w-24" />
            <div className="h-10 bg-[#111827] rounded w-3/4" />
            <div className="h-24 bg-[#111827] rounded-xl" />
            <div className="h-12 bg-[#111827] rounded-xl w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="text-xl font-bold text-rose-400 mb-3">
          {error || 'Không tìm thấy sản phẩm'}
        </p>
        <Link
          to="/products"
          className="px-5 py-2.5 rounded-xl bg-cyan-500 text-black font-bold text-sm hover:bg-cyan-400"
        >
          Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const images =
    product.images?.length > 0
      ? product.images.map((img) => img.url)
      : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600'];
  const specs = Array.isArray(product.specs) ? product.specs : [];
  const reviews = product.reviews || [];

  const uniqueColors = [...new Map(variants.map((v) => [v.color, v])).values()];
  const storageOptions = variants.filter((v) => v.color === selectedColor);
  const currentVariant = variants.find(
    (v) => v.color === selectedColor && v.rom === selectedStorage
  );

  const currentPrice = currentVariant ? Number(currentVariant.price) : 0;
  const currentOldPrice = currentVariant?.oldPrice
    ? Number(currentVariant.oldPrice)
    : Math.round(currentPrice * 1.15);
  const savings = Math.max(0, currentOldPrice - currentPrice);

  const handleColorChange = (color) => {
    setSelectedColor(color);
    const newOptions = variants.filter((v) => v.color === color);
    const kept = newOptions.find((v) => v.rom === selectedStorage);
    setSelectedStorage(kept ? selectedStorage : newOptions[0]?.rom || '');
    setQuantity(1);
  };

  const handleStorageChange = (rom) => {
    const v = variants.find((item) => item.color === selectedColor && item.rom === rom);
    if (!v || v.stock === 0) return;
    setSelectedStorage(rom);
    setQuantity(1);
  };

  const buildCartPayload = () => ({
    id: product.id,
    variantId: currentVariant.id,
    name: `${product.name} - ${selectedColor}`,
    color: selectedColor,
    storage: selectedStorage,
    price: currentPrice,
    oldPrice: currentOldPrice,
    image: images[0],
    quantity,
  });

  const handleAddToCart = () => {
    if (!currentVariant) return;
    addToCart(buildCartPayload(), quantity);
  };

  const handleBuyNow = () => {
    if (!currentVariant) return;
    addToCart(buildCartPayload(), quantity);
    navigate('/checkout');
  };

  const handleHelpful = (reviewId) => {
    setHelpfulVotes((prev) => ({ ...prev, [reviewId]: !prev[reviewId] }));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMsg({ type: '', text: '' });
    if (!commentInput.trim()) {
      setReviewMsg({ type: 'error', text: 'Vui lòng nhập nội dung đánh giá' });
      return;
    }
    setSubmittingReview(true);
    try {
      await createReviewApi(product.id, {
        rating: ratingInput,
        comment: commentInput.trim(),
      });
      setCommentInput('');
      setReviewMsg({ type: 'success', text: 'Cảm ơn bạn đã gửi đánh giá!' });
      fetchDetail();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Không thể gửi đánh giá. Bạn cần mua và nhận hàng thành công trước khi đánh giá.';
      setReviewMsg({ type: 'error', text: msg });
    } finally {
      setSubmittingReview(false);
    }
  };

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6 flex-wrap">
          <Link to="/" className="hover:text-cyan-400 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link
            to={`/products${product.category?.slug ? `?category=${product.category.slug}` : ''}`}
            className="hover:text-cyan-400 transition-colors"
          >
            {product.category?.name || 'Sản phẩm'}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-300">{product.name}</span>
        </nav>

        {/* ── Main Grid: Gallery + Info ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="relative rounded-xl overflow-hidden border border-cyan-500/20 bg-[#111827]">
              {currentVariant && currentVariant.stock > 0 && (
                <span className="absolute top-3 left-3 z-10 text-xs font-semibold bg-cyan-500 text-black px-2.5 py-1 rounded-full">
                  Chính hãng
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
                src={images[selectedImage] || images[0]}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            </div>

            {images.length > 1 && (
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
                    <img
                      src={src}
                      alt={`Thumbnail ${i + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            <span className="inline-block text-xs font-semibold tracking-widest text-cyan-400 border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 rounded">
              {(product.brand?.name || 'BRAND').toUpperCase()}
            </span>

            <h1 className="text-2xl font-bold text-white leading-snug">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <Stars rating={product.avgRating || 5} />
              <span className="text-yellow-400 font-semibold">
                {product.avgRating || 5}
              </span>
              <span className="text-gray-400">
                ({product.reviewCount || 0} đánh giá)
              </span>
              {currentVariant?.sku && (
                <>
                  <span className="text-gray-600">|</span>
                  <span className="text-gray-400">
                    SKU: <span className="text-gray-300 font-medium">{currentVariant.sku}</span>
                  </span>
                </>
              )}
            </div>

            {currentVariant && (
              <div className="bg-[#111827] rounded-xl p-4 border border-gray-700/50 space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-cyan-400">
                    {formatCurrency(currentPrice)}
                  </span>
                  {currentOldPrice > currentPrice && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatCurrency(currentOldPrice)}
                    </span>
                  )}
                </div>
                {savings > 0 && (
                  <p className="text-sm text-emerald-400">
                    Tiết kiệm {formatCurrency(savings)}
                  </p>
                )}
              </div>
            )}

            {/* Color picker */}
            {uniqueColors.length > 0 && (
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
                      style={{ backgroundColor: colorHex || '#334155' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Storage / Edition picker */}
            {storageOptions.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Phiên bản / Dung lượng:</p>
                <div className="flex flex-wrap gap-2">
                  {storageOptions.map((v) => {
                    const outOfStock = v.stock === 0;
                    const active = selectedStorage === v.rom;
                    return (
                      <button
                        key={v.id}
                        onClick={() => handleStorageChange(v.rom)}
                        disabled={outOfStock}
                        className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                          outOfStock
                            ? 'border-gray-700 text-gray-600 line-through cursor-not-allowed'
                            : active
                            ? 'border-cyan-500 bg-cyan-500/20 text-cyan-400'
                            : 'border-gray-700 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        {v.ram && v.ram !== 'N/A' ? `${v.ram} / ${v.rom}` : v.rom}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock indicator */}
            {currentVariant && (
              <p
                className={`text-sm font-medium ${
                  currentVariant.stock <= 5 ? 'text-orange-400' : 'text-gray-400'
                }`}
              >
                {currentVariant.stock === 0
                  ? '❌ Hết hàng'
                  : `⚡ Còn ${currentVariant.stock} sản phẩm trong kho`}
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
                    setQuantity((q) =>
                      Math.min(currentVariant ? currentVariant.stock : 1, q + 1)
                    )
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
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-cyan-500 text-cyan-400 font-semibold hover:bg-cyan-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                THÊM VÀO GIỎ
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!currentVariant || currentVariant.stock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Zap className="w-5 h-5" />
                MUA NGAY
              </button>
            </div>

            {/* Service badges */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              {[
                { Icon: Shield, text: 'Bảo hành 12 tháng' },
                { Icon: RefreshCw, text: 'Đổi trả 7 ngày' },
                { Icon: Truck, text: 'Giao nhanh 2h' },
                { Icon: Tag, text: 'Giá tốt nhất' },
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
          <div className="flex border-b border-gray-700/50 overflow-x-auto">
            {[
              { key: 'specs', label: 'Thông số kỹ thuật' },
              { key: 'description', label: 'Mô tả sản phẩm' },
              { key: 'reviews', label: `Đánh giá (${product.reviewCount || 0})` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-6 py-4 text-sm font-semibold transition-colors border-b-2 -mb-px whitespace-nowrap ${
                  activeTab === key
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'specs' && (
              specs.length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {specs.map(({ label, value }, i) => (
                      <tr
                        key={label}
                        className={i % 2 === 0 ? 'bg-[#0d1525]' : 'bg-transparent'}
                      >
                        <td className="py-3 px-4 text-gray-400 font-medium w-1/3 rounded-l-lg">
                          {label}
                        </td>
                        <td className="py-3 px-4 text-gray-200 rounded-r-lg">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-400 text-sm">
                  Thông số kỹ thuật đang được cập nhật cho sản phẩm này.
                </p>
              )
            )}

            {activeTab === 'description' && (
              <p className="text-gray-300 leading-relaxed max-w-3xl whitespace-pre-line">
                {product.description || 'Chưa có mô tả chi tiết.'}
              </p>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8">
                {/* Overview */}
                <div className="flex flex-col sm:flex-row gap-8 items-start">
                  <div className="text-center space-y-2">
                    <p className="text-6xl font-bold text-white">
                      {product.avgRating || 5}
                    </p>
                    <Stars rating={product.avgRating || 5} size="lg" />
                    <p className="text-sm text-gray-400">
                      {product.reviewCount || 0} đánh giá
                    </p>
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
                        <span className="text-sm text-gray-400 w-6 text-right">
                          {count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review form for logged-in user */}
                {isAuthenticated && (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="bg-[#0d1525] border border-gray-800 rounded-xl p-5 space-y-3"
                  >
                    <h4 className="font-semibold text-white text-sm">
                      Viết đánh giá của bạn
                    </h4>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRatingInput(s)}
                          className="p-1"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              s <= ratingInput
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      rows={3}
                      placeholder="Chia sẻ trải nghiệm sử dụng sản phẩm..."
                      className="w-full bg-[#111827] border border-gray-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                    />
                    {reviewMsg.text && (
                      <p
                        className={`text-xs ${
                          reviewMsg.type === 'success'
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {reviewMsg.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                    </button>
                  </form>
                )}

                {/* Review list */}
                {reviews.length === 0 ? (
                  <p className="text-sm text-gray-400">
                    Chưa có đánh giá nào cho sản phẩm này.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => {
                      const userName = review.user?.name || 'Khách hàng';
                      const initials = userName
                        .split(' ')
                        .map((w) => w[0])
                        .slice(-2)
                        .join('');
                      const voted = helpfulVotes[review.id];
                      return (
                        <div
                          key={review.id}
                          className="bg-[#0d1525] rounded-xl p-5 space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-sm flex-shrink-0">
                              {initials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-white">{userName}</p>
                                <Stars rating={review.rating} />
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                              </p>
                            </div>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {review.comment}
                          </p>
                          <button
                            onClick={() => handleHelpful(review.id)}
                            className={`text-xs transition-colors ${
                              voted
                                ? 'text-cyan-400'
                                : 'text-gray-500 hover:text-gray-300'
                            }`}
                          >
                            👍 Hữu ích ({voted ? 1 : 0})
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white mb-5">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((rp) => (
                <Link
                  key={rp.id}
                  to={`/products/${rp.slug}`}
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
                    <p className="text-cyan-400 font-bold text-sm">
                      {formatCurrency(rp.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
