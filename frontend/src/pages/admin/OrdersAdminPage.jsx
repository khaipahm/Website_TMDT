import { useState, useEffect, Fragment } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  Truck,
  Package,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { getAllOrdersApi, updateOrderStatusApi } from '../../api/admin.api';

const STATUS_TABS = [
  'Tất cả',
  'PENDING',
  'PAID',
  'PROCESSING',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED',
];

const STATUS_OPTIONS = [
  'PENDING',
  'PAID',
  'PROCESSING',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED',
];

const PAGE_SIZE = 8;

const STATUS_CFG = {
  PENDING: { label: 'Chờ xử lý', cls: 'bg-yellow-500/15 text-yellow-400', Icon: Clock },
  PAID: { label: 'Đã thanh toán', cls: 'bg-cyan-500/15 text-cyan-400', Icon: CheckCircle },
  PROCESSING: { label: 'Đang chuẩn bị', cls: 'bg-indigo-500/15 text-indigo-400', Icon: Package },
  SHIPPING: { label: 'Đang giao', cls: 'bg-blue-500/15 text-blue-400', Icon: Truck },
  DELIVERED: { label: 'Đã giao', cls: 'bg-green-500/15 text-green-400', Icon: Package },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-red-500/15 text-red-400', Icon: XCircle },
};

const PAYMENT_CFG = {
  SUCCESS: { label: 'Đã TT', cls: 'bg-green-500/15 text-green-400' },
  PENDING: { label: 'Chờ TT', cls: 'bg-yellow-500/15 text-yellow-400' },
  FAILED: { label: 'Thất bại', cls: 'bg-red-500/15 text-red-400' },
  REFUNDED: { label: 'Hoàn tiền', cls: 'bg-gray-500/15 text-gray-300' },
};

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('Tất cả');
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getAllOrdersApi({
        page,
        limit: PAGE_SIZE,
        ...(tab !== 'Tất cả' && { status: tab }),
        ...(search.trim() && { search: search.trim() }),
      });
      const data = res.data?.data;
      setOrders(data?.orders || []);
      setPagination(data?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, tab, search]);

  const handleTabChange = (t) => {
    setTab(t);
    setPage(1);
  };
  const handleSearch = (v) => {
    setSearch(v);
    setPage(1);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateOrderStatusApi(id, newStatus);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    }
  };

  const toggleExpand = (id) => setExpanded((v) => (v === id ? null : id));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Package className="w-5 h-5 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">Quản lý đơn hàng</h1>
      </div>

      <div className="flex gap-1 flex-wrap">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              tab === t
                ? 'bg-cyan-500 text-black font-semibold'
                : 'bg-[#111827] border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
            }`}
          >
            {t === 'Tất cả' ? 'Tất cả' : STATUS_CFG[t]?.label ?? t}
          </button>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Tìm mã đơn hoặc tên khách..."
          className="w-full bg-[#111827] border border-gray-700 text-white placeholder-gray-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-800 bg-black/20">
                <th className="px-4 py-3 font-medium w-8" />
                <th className="px-4 py-3 font-medium">Mã ĐH</th>
                <th className="px-4 py-3 font-medium">Khách hàng</th>
                <th className="px-4 py-3 font-medium text-center">Sản phẩm</th>
                <th className="px-4 py-3 font-medium text-right">Tổng tiền</th>
                <th className="px-4 py-3 font-medium">Thanh toán</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium">Ngày</th>
                <th className="px-4 py-3 font-medium text-center">Đổi trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-gray-400">
                    Đang tải đơn hàng...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-gray-500">
                    Không tìm thấy đơn hàng
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const st = STATUS_CFG[order.status] ?? {
                    label: order.status,
                    cls: 'bg-gray-700 text-gray-300',
                  };
                  const pStatus = order.payment?.status || 'PENDING';
                  const pt = PAYMENT_CFG[pStatus] ?? {
                    label: pStatus,
                    cls: 'bg-gray-700 text-gray-300',
                  };
                  const isExpanded = expanded === order.id;
                  const fullAddress = order.address
                    ? `${order.address.fullName} (${order.address.phone}) — ${order.address.street}, ${order.address.district}, ${order.address.city}`
                    : 'Chưa có địa chỉ';

                  return (
                    <Fragment key={order.id}>
                      <tr className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3">
                          <button
                            onClick={() => toggleExpand(order.id)}
                            className="text-gray-500 hover:text-cyan-400 transition-colors"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-cyan-400 font-mono font-medium">
                          ORD-{String(order.id).padStart(4, '0')}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-gray-200 font-medium">
                            {order.user?.name || 'Khách hàng'}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {order.address?.phone || order.user?.phone || ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-400">
                          {order._count?.items ?? order.items?.length ?? 0} sản phẩm
                        </td>
                        <td className="px-4 py-3 text-right text-white font-semibold whitespace-nowrap">
                          {formatCurrency(Number(order.totalAmount || 0))}
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-gray-400 text-xs uppercase">
                              {order.paymentMethod}
                            </p>
                            <span
                              className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium ${pt.cls}`}
                            >
                              {pt.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${st.cls}`}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className="bg-[#0b0f19] border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_CFG[s]?.label ?? s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="border-b border-gray-800/50 bg-black/20">
                          <td colSpan={9} className="px-8 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">
                                  Địa chỉ giao hàng
                                </p>
                                <p className="text-gray-300 text-sm">{fullAddress}</p>
                              </div>
                              <div>
                                <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">
                                  Sản phẩm
                                </p>
                                <ul className="space-y-1">
                                  {(order.items || []).map((item) => (
                                    <li
                                      key={item.id}
                                      className="text-gray-300 text-sm flex items-center gap-2"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 flex-shrink-0" />
                                      {item.variant?.product?.name || 'Sản phẩm'} (
                                      {item.variant?.color} · {item.variant?.rom}) x
                                      {item.quantity}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-gray-500 text-sm">
            {pagination.total} đơn hàng · Trang {page}/{pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                  n === page
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
