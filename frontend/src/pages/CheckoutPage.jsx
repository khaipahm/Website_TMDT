import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag, MapPin, CreditCard, ChevronRight, Truck,
  Shield, Phone, User, Home, QrCode, Loader2, CheckCircle
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { formatCurrency } from '../utils/formatCurrency';
import { createOrderApi } from '../api/order.api';
import { getProvincesApi, getWardsByProvinceApi } from '../api/location.api';

const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng',
    sub: 'Trả tiền mặt khi nhận hàng',
    icon: <Truck size={22} />,
    color: 'text-gray-300',
  },
  {
    id: 'vnpay',
    label: 'Thanh toán qua VNPay',
    sub: 'ATM/Visa/QR',
    icon: <CreditCard size={22} />,
    color: 'text-green-400',
  },
  {
    id: 'momo',
    label: 'Thanh toán qua MoMo',
    sub: 'Ví MoMo',
    icon: <Phone size={22} />,
    color: 'text-pink-400',
  },
  {
    id: 'sepay',
    label: 'Chuyển khoản VietQR',
    sub: 'Quét QR ngân hàng',
    icon: <QrCode size={22} />,
    color: 'text-cyan-400',
  },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    district: '',
    city: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Địa giới hành chính v2 (34 Tỉnh/Thành -> Phường/Xã sau sáp nhập 07/2025)
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState('');
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingWards, setLoadingWards] = useState(false);
  const [locationFallback, setLocationFallback] = useState(false);

  // Prefill user name/phone if user hydrates after mount
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Tải danh sách 34 Tỉnh/Thành phố (v2)
  useEffect(() => {
    let mounted = true;
    getProvincesApi()
      .then((res) => {
        if (!mounted) return;
        const list = res.data?.data?.provinces || [];
        setProvinces(list);
        if (list.length === 0) setLocationFallback(true);
      })
      .catch(() => {
        if (mounted) setLocationFallback(true);
      })
      .finally(() => {
        if (mounted) setLoadingProvinces(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleProvinceChange = async (e) => {
    const code = e.target.value;
    setSelectedProvinceCode(code);
    const selected = provinces.find((p) => String(p.code) === String(code));
    setForm((prev) => ({
      ...prev,
      city: selected ? selected.name : '',
      district: '',
    }));
    setWards([]);

    if (!code) return;
    setLoadingWards(true);
    try {
      const res = await getWardsByProvinceApi(code);
      setWards(res.data?.data?.wards || []);
    } catch {
      setWards([]);
    } finally {
      setLoadingWards(false);
    }
  };

  const handleWardChange = (e) => {
    setForm((prev) => ({ ...prev, district: e.target.value }));
  };

  // Redirect if cart is empty
  useEffect(() => {
    if (!items || items.length === 0) {
      navigate('/products', { replace: true });
    }
  }, [items, navigate]);

  if (!items || items.length === 0) return null;

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingFee = subtotal >= 500000 ? 0 : 30000;
  const total = subtotal + shippingFee;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await createOrderApi({
        shippingAddress: form,
        paymentMethod,
        items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
      });
      const { order, payment } = data.data;
      await clearCart(true);
      if (payment?.type === 'redirect' && payment.paymentUrl) {
        window.location.assign(payment.paymentUrl);
        return;
      }
      if (payment?.type === 'qr') {
        const methodParam = payment.gateway || paymentMethod;
        navigate(`/payment-result?status=pending&orderId=${order.id}&method=${methodParam}`, {
          state: { payment },
        });
        return;
      }
      if (payment?.type === 'cod') {
        navigate(`/payment-result?status=success&orderId=${order.id}`);
        return;
      }
      throw new Error('Phản hồi thanh toán không hợp lệ.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Đặt hàng thất bại, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'bg-[#0d1117] border border-gray-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 rounded-lg px-4 py-3 text-white w-full outline-none transition';

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#111827]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <ShoppingBag size={22} className="text-cyan-400" />
          <span className="font-bold text-lg">Thanh toán</span>
          <ChevronRight size={16} className="text-gray-500" />
          <Link to="/cart" className="text-gray-400 text-sm hover:text-cyan-400 transition-colors">
            Quay lại giỏ hàng
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-3 space-y-6">
              {/* Shipping Info */}
              <div className="bg-[#111827] rounded-2xl p-6 border border-gray-800">
                <h2 className="text-lg font-bold mb-5 flex items-center gap-2">
                  <MapPin size={20} className="text-cyan-400" />
                  Thông tin giao hàng
                </h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="fullName" className="block text-sm text-gray-400 mb-1">
                      Họ và tên <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        required
                        autoComplete="name"
                        placeholder="Nguyễn Văn A"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm text-gray-400 mb-1">
                      Số điện thoại <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        autoComplete="tel"
                        placeholder="0901234567"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="street" className="block text-sm text-gray-400 mb-1">
                      Địa chỉ (số nhà, tên đường) <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Home size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input
                        type="text"
                        id="street"
                        name="street"
                        value={form.street}
                        onChange={handleChange}
                        required
                        autoComplete="street-address"
                        placeholder="123 Nguyễn Văn Linh"
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-sm text-gray-400 mb-1">
                        Tỉnh / Thành phố <span className="text-red-400">*</span>
                      </label>
                      {locationFallback ? (
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={form.city}
                          onChange={handleChange}
                          required
                          placeholder="Thành phố Hà Nội"
                          className={inputClass}
                        />
                      ) : (
                        <select
                          id="city"
                          value={selectedProvinceCode}
                          onChange={handleProvinceChange}
                          required
                          disabled={loadingProvinces}
                          className={inputClass}
                        >
                          <option value="">
                            {loadingProvinces
                              ? 'Đang tải Tỉnh/Thành phố...'
                              : '-- Chọn Tỉnh / Thành phố --'}
                          </option>
                          {provinces.map((p) => (
                            <option key={p.code} value={p.code}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label htmlFor="district" className="block text-sm text-gray-400 mb-1">
                        Phường / Xã <span className="text-red-400">*</span>
                      </label>
                      {locationFallback ? (
                        <input
                          type="text"
                          id="district"
                          name="district"
                          value={form.district}
                          onChange={handleChange}
                          required
                          placeholder="Phường Ba Đình"
                          className={inputClass}
                        />
                      ) : (
                        <select
                          id="district"
                          value={form.district}
                          onChange={handleWardChange}
                          required
                          disabled={!selectedProvinceCode || loadingWards}
                          className={`${inputClass} disabled:opacity-50`}
                        >
                          <option value="">
                            {!selectedProvinceCode
                              ? 'Chọn Tỉnh/Thành trước'
                              : loadingWards
                              ? 'Đang tải Phường/Xã...'
                              : '-- Chọn Phường / Xã --'}
                          </option>
                          {wards.map((w) => (
                            <option key={w.code} value={w.name}>
                              {w.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-[#111827] rounded-2xl p-6 border border-gray-800">
                <h2 className="text-lg font-bold mb-5 flex items-center gap-2">
                  <CreditCard size={20} className="text-cyan-400" />
                  Phương thức thanh toán
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={paymentMethod === method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${
                        paymentMethod === method.id
                          ? 'border-cyan-500 bg-cyan-500/5'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      <span className={method.color}>{method.icon}</span>
                      <div>
                        <p className="font-medium text-sm text-white">{method.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{method.sub}</p>
                      </div>
                      {paymentMethod === method.id && (
                        <CheckCircle size={16} className="text-cyan-400 ml-auto shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                {/* QR Preview Block (VietQR VietinBank & MoMo) */}
                {(paymentMethod === 'sepay' || paymentMethod === 'momo') && (() => {
                  const isMomo = paymentMethod === 'momo';
                  const preview = isMomo
                    ? {
                        title: 'Thông tin thanh toán qua Ví MoMo',
                        borderCls: 'border-pink-500/40',
                        titleCls: 'text-pink-400',
                        qrSrc: '/images/momo-qr.jpg',
                        qrAlt: 'Mã QR Ví MoMo - PHAM VAN KHAI',
                        channelLabel: 'Ví / Cổng',
                        channelValue: 'Ví điện tử MoMo (VietQR Napas 247)',
                        subLabel: 'Số điện thoại',
                        subValue: '*******507',
                        accountName: 'PHAM VAN KHAI',
                      }
                    : {
                        title: 'Thông tin chuyển khoản VietQR (VietinBank)',
                        borderCls: 'border-cyan-500/30',
                        titleCls: 'text-cyan-400',
                        qrSrc: '/images/vietqr-bank.jpg',
                        qrAlt: 'Mã QR chuyển khoản VietinBank - PHAM VAN KHAI',
                        channelLabel: 'Ngân hàng',
                        channelValue: 'VietinBank — CN ĐÔNG HẢI PHÒNG - PGD ĐỒ SƠN',
                        subLabel: 'Số tài khoản',
                        subValue: '105879669225',
                        accountName: 'PHAM VAN KHAI',
                      };

                  return (
                    <div className={`mt-4 p-5 bg-[#0d1117] rounded-xl border ${preview.borderCls} space-y-4`}>
                      <p className={`${preview.titleCls} font-semibold flex items-center gap-2 text-sm`}>
                        <QrCode size={16} /> {preview.title}
                      </p>
                      <div className="flex flex-col sm:flex-row items-center gap-5">
                        <div className="w-44 rounded-xl overflow-hidden bg-white p-1.5 border border-gray-700 shrink-0 shadow-lg">
                          <img
                            src={preview.qrSrc}
                            alt={preview.qrAlt}
                            className="w-full h-auto rounded-lg object-contain"
                          />
                        </div>
                        <div className="flex-1 space-y-2 text-sm w-full">
                          <div className="flex justify-between gap-2 border-b border-gray-800 pb-1.5">
                            <span className="text-gray-400">{preview.channelLabel}</span>
                            <span className="text-white font-semibold text-right">{preview.channelValue}</span>
                          </div>
                          <div className="flex justify-between gap-2 border-b border-gray-800 pb-1.5">
                            <span className="text-gray-400">Chủ tài khoản</span>
                            <span className="text-white font-semibold text-right">{preview.accountName}</span>
                          </div>
                          <div className="flex justify-between gap-2 border-b border-gray-800 pb-1.5">
                            <span className="text-gray-400">{preview.subLabel}</span>
                            <span className={`${preview.titleCls} font-mono font-bold text-right`}>
                              {preview.subValue}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-gray-400">Số tiền</span>
                            <span className="text-emerald-400 font-bold text-right">
                              {formatCurrency(total)}
                            </span>
                          </div>
                          <p className="text-xs text-yellow-400/90 pt-1">
                            Nhấn &quot;ĐẶT HÀNG&quot; để nhận mã đơn hàng và nội dung chuyển khoản định danh.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2 text-sm text-gray-500 px-1">
                <Shield size={14} className="text-cyan-500/60" />
                <span>Thông tin của bạn được mã hóa và bảo mật an toàn</span>
              </div>
            </div>

            {/* RIGHT COLUMN — Order Summary */}
            <div className="lg:col-span-2">
              <div className="bg-[#111827] rounded-2xl p-6 border border-gray-800 sticky top-24">
                <h2 className="text-lg font-bold mb-5 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ShoppingBag size={20} className="text-cyan-400" />
                    Đơn hàng của bạn
                  </span>
                  <span className="text-sm font-normal text-gray-400">
                    {items.reduce((count, item) => count + item.quantity, 0)} sản phẩm
                  </span>
                </h2>

                {/* Items */}
                <div className="space-y-4 mb-6">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#0d1117] shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {[item.color, item.storage].filter(Boolean).join(' · ')}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">x{item.quantity}</span>
                          <span className="text-sm text-cyan-400 font-medium">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Divider */}
                <div className="border-t border-gray-800 mb-4" />

                {/* Totals */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-400">
                    <span>Tạm tính</span>
                    <span className="text-white">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Phí vận chuyển</span>
                    <span className={shippingFee === 0 ? 'text-green-400' : 'text-white'}>
                      {shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}
                    </span>
                  </div>
                  {shippingFee === 0 && (
                    <p className="text-xs text-green-400/70">
                      🎉 Bạn được miễn phí vận chuyển cho đơn từ 500.000đ
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-800 my-4" />

                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold text-base">Tổng cộng</span>
                  <span className="text-xl font-bold text-cyan-400">{formatCurrency(total)}</span>
                </div>

                {error && (
                  <p className="text-red-400 text-sm mb-4 text-center bg-red-500/10 py-2 rounded-lg">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-800 text-black font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      ĐẶT HÀNG
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-gray-600 mt-3">
                  Bằng cách đặt hàng, bạn đồng ý với{' '}
                  <Link to="/terms" className="text-cyan-600 hover:underline">
                    điều khoản dịch vụ
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
