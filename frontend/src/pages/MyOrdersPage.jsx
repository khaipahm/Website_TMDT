import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  ShoppingBag,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { getMyOrdersApi } from '../api/order.api';

const TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ xác nhận' },
  { key: 'PAID', label: 'Đã thanh toán' },
  { key: 'SHIPPING', label: 'Đang giao' },
  { key: 'DELIVERED', label: 'Đã giao' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const STATUS_CONFIG = {
  PENDING: {
    label: 'Chờ xác nhận',
    color: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    icon: <Clock size={13} />,
  },
  PAID: {
    label: 'Đã thanh toán',
    color: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    icon: <CheckCircle size={13} />,
  },
  PROCESSING: {
    label: 'Đang xử lý',
    color: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    icon: <Package size={13} />,
  },
  SHIPPING: {
    label: 'Đang vận chuyển',
    color: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    icon: <Truck size={13} />,
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    color: 'bg-green-500/15 text-green-400 border-green-500/30',
    icon: <CheckCircle size={13} />,
  },
  CANCELLED: {
    label: 'Đã hủy',
    color: 'bg-red-500/15 text-red-400 border-red-500/30',
    icon: <XCircle size={13} />,
  },
};

const TIMELINE_STEPS = [
  { key: 'PENDING', label: 'Đặt hàng', icon: <Package size={14} /> },
  { key: 'PAID', label: 'Xác nhận', icon: <CheckCircle size={14} /> },
  { key: 'SHIPPING', label: 'Vận chuyển', icon: <Truck size={14} /> },
  { key: 'DELIVERED', label: 'Giao hàng', icon: <CheckCircle size={14} /> },
];

const STATUS_ORDER = ['PENDING', 'PAID', 'SHIPPING', 'DELIVERED'];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

const PAYMENT_LABEL = {
  cod: 'COD (Thanh toán khi nhận hàng)',
  vnpay: 'VNPay',
  momo: 'Ví MoMo',
  sepay: 'Chuyển khoản VietQR',
};

function mapOrder(o) {
  const addr = o.address;
  const fullAddress = addr
    ? `${addr.fullName} (${addr.phone}) - ${addr.street}, ${addr.district}, ${addr.city}`
    : 'Chưa có thông tin địa chỉ';

  return {
    id: o.id,
    displayId: `ORD-${String(o.id).padStart(4, '0')}`,
    createdAt: o.createdAt,
    status: o.status,
    paymentMethod: (o.paymentMethod || 'cod').toLowerCase(),
    paymentStatus: o.payment?.status || 'PENDING',
    total: Number(o.totalAmount || 0),
    address: fullAddress,
    items: (o.items || []).map((item) => {
      const v = item.variant || {};
      const p = v.product || {};
      return {
        id: item.id,
        name: p.name || 'Sản phẩm',
        color: v.color || '',
        storage: v.rom || '',
        price: Number(item.priceSnapshot || 0),
        quantity: item.quantity,
        image:
          p.images?.[0]?.url ||
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200',
      };
    }),
  };
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status,
    color: 'bg-gray-700 text-gray-400',
    icon: null,
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.color}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function OrderTimeline({ currentStatus }) {
  if (currentStatus === 'CANCELLED') {
    return (
      <div className="flex items-center gap-2 text-red-400 text-sm">
        <XCircle size={16} />
        <span>Đơn hàng đã bị hủy</span>
      </div>
    );
  }

  const normalized = currentStatus === 'PROCESSING' ? 'PAID' : currentStatus;
  const currentIdx = STATUS_ORDER.indexOf(normalized);

  return (
    <div className="relative flex items-center justify-between">
      <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-700" />
      <div
        className="absolute top-4 left-4 h-0.5 bg-cyan-500 transition-all duration-500"
        style={{
          width:
            currentIdx >= 0
              ? `${(currentIdx / (TIMELINE_STEPS.length - 1)) * 100}%`
              : '0%',
          maxWidth: 'calc(100% - 2rem)',
        }}
      />

      {TIMELINE_STEPS.map((step, idx) => {
        const done = currentIdx >= idx;
        const active = currentIdx === idx;
        return (
          <div key={step.key} className="relative flex flex-col items-center gap-1.5 z-10">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                done
                  ? 'bg-cyan-500 border-cyan-500 text-black'
                  : 'bg-[#0b0f19] border-gray-700 text-gray-600'
              } ${active ? 'ring-2 ring-cyan-500/30' : ''}`}
            >
              {step.icon}
            </div>
            <span className={`text-xs ${done ? 'text-cyan-400' : 'text-gray-600'}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden transition-all hover:border-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <Package size={16} className="text-cyan-400 shrink-0" />
          <div>
            <p className="font-bold text-sm text-white">{order.displayId}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatDate(order.createdAt)} · {formatTime(order.createdAt)}
            </p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="px-5 py-4 space-y-3">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#0d1117] shrink-0">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white line-clamp-1">{item.name}</p>
              <p className="text-xs text-gray-500">
                {[item.color, item.storage].filter(Boolean).join(' · ')}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-gray-500">x{item.quantity}</p>
              <p className="text-sm text-cyan-400 font-medium">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-gray-800 bg-[#0d1117]/40">
        <div>
          <p className="text-xs text-gray-500 mb-0.5">
            {PAYMENT_LABEL[order.paymentMethod] || order.paymentMethod.toUpperCase()}
          </p>
          <p className="text-lg font-bold text-cyan-400">{formatCurrency(order.total)}</p>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-2 rounded-lg transition-all"
        >
          <Eye size={14} />
          {expanded ? 'Ẩn chi tiết' : 'Xem chi tiết'}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {expanded && (
        <div className="px-5 py-5 border-t border-gray-800 space-y-5 bg-[#0b0f19]/60">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Địa chỉ giao hàng
            </p>
            <p className="text-sm text-gray-300">{order.address}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">
              Chi tiết sản phẩm ({order.items.length})
            </p>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 bg-[#111827] rounded-xl p-3 border border-gray-800"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#0d1117] shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {[item.color, item.storage].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Đơn giá: {formatCurrency(item.price)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-500 mb-0.5">x{item.quantity}</p>
                    <p className="font-bold text-cyan-400">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-4">
              Trạng thái đơn hàng
            </p>
            <OrderTimeline currentStatus={order.status} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyOrdersPage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyOrdersApi({ limit: 50 });
      const list = res.data?.data?.orders || [];
      setOrders(list.map(mapOrder));
    } catch (err) {
      console.error('Lỗi tải đơn hàng:', err);
      setOrders([]);
      setError(
        err.response?.data?.message ||
          'Không thể tải danh sách đơn hàng. Vui lòng đăng nhập lại hoặc thử lại sau.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders =
    activeTab === 'ALL'
      ? orders
      : orders.filter((o) => o.status === activeTab);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Package size={24} className="text-cyan-400" />
          <h1 className="text-2xl font-bold">Đơn hàng của tôi</h1>
          <span className="ml-auto text-sm text-gray-500">{orders.length} đơn hàng</span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
          {TABS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? orders.length
                : orders.filter((o) => o.status === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium border transition-all shrink-0 ${
                  activeTab === tab.key
                    ? 'bg-cyan-500 border-cyan-500 text-black'
                    : 'bg-transparent border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`text-xs rounded-full px-1.5 py-0.5 ${
                      activeTab === tab.key
                        ? 'bg-black/20 text-black'
                        : 'bg-gray-700 text-gray-300'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-[#111827] border border-gray-800 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#111827] border border-red-500/30 rounded-2xl p-8 text-center space-y-4">
            <XCircle size={40} className="text-red-400 mx-auto" />
            <p className="text-sm text-red-300">{error}</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={fetchOrders}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm"
              >
                Thử lại
              </button>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl border border-gray-700 text-gray-300 hover:text-white text-sm"
              >
                Đăng nhập lại
              </Link>
            </div>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center mb-5">
              <ShoppingBag size={36} className="text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-300 mb-2">
              Bạn chưa có đơn hàng nào
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              {activeTab === 'ALL'
                ? 'Hãy bắt đầu mua sắm để xem đơn hàng tại đây.'
                : `Không có đơn hàng ở trạng thái "${TABS.find((t) => t.key === activeTab)?.label}".`}
            </p>
            <Link
              to="/products"
              className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3 rounded-xl transition-all"
            >
              <ShoppingBag size={18} />
              Mua sắm ngay
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
