import { useState } from 'react';
import {
  Search, Filter, Eye, CheckCircle, XCircle, Truck, Package,
  Clock, ChevronLeft, ChevronRight, ChevronDown,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

/* ─── Mock data ───────────────────────────────────────────────── */
const INITIAL_ORDERS = [
  {
    id: 'ORD-001', customer: { name: 'Nguyễn Văn A', phone: '0901234567' },
    items: 2, total: 29490000, paymentMethod: 'VNPAY',
    paymentStatus: 'PAID', status: 'DELIVERED', createdAt: '01/11/2024',
    address: '123 Lê Lợi, Q.1, TP.HCM',
    products: ['iPhone 15 Pro Max 256GB x1', 'Ốp lưng x1'],
  },
  {
    id: 'ORD-002', customer: { name: 'Trần Thị B', phone: '0912345678' },
    items: 1, total: 31990000, paymentMethod: 'COD',
    paymentStatus: 'PENDING', status: 'SHIPPING', createdAt: '01/11/2024',
    address: '45 Trần Hưng Đạo, Q.5, TP.HCM',
    products: ['Samsung S24 Ultra 512GB x1'],
  },
  {
    id: 'ORD-003', customer: { name: 'Lê Văn C', phone: '0923456789' },
    items: 3, total: 26990000, paymentMethod: 'MOMO',
    paymentStatus: 'PAID', status: 'PENDING', createdAt: '31/10/2024',
    address: '78 Nguyễn Trãi, Q. Thanh Xuân, Hà Nội',
    products: ['Xiaomi 14 Ultra 256GB x1', 'Sạc nhanh x1', 'Cáp USB-C x1'],
  },
  {
    id: 'ORD-004', customer: { name: 'Phạm Thị D', phone: '0934567890' },
    items: 1, total: 24990000, paymentMethod: 'VNPAY',
    paymentStatus: 'PAID', status: 'PAID', createdAt: '30/10/2024',
    address: '99 Hoàng Diệu, Q. Hải Châu, Đà Nẵng',
    products: ['OPPO Find X7 Ultra x1'],
  },
  {
    id: 'ORD-005', customer: { name: 'Hoàng Văn E', phone: '0945678901' },
    items: 1, total: 19490000, paymentMethod: 'COD',
    paymentStatus: 'CANCELLED', status: 'CANCELLED', createdAt: '29/10/2024',
    address: '12 Trường Chinh, Q. Tân Bình, TP.HCM',
    products: ['iPhone 15 128GB x1'],
  },
  {
    id: 'ORD-006', customer: { name: 'Vũ Thị F', phone: '0956789012' },
    items: 2, total: 21480000, paymentMethod: 'MOMO',
    paymentStatus: 'PAID', status: 'DELIVERED', createdAt: '28/10/2024',
    address: '56 Đinh Tiên Hoàng, Q. Bình Thạnh, TP.HCM',
    products: ['Samsung A55 5G 128GB x2'],
  },
  {
    id: 'ORD-007', customer: { name: 'Đặng Văn G', phone: '0967890123' },
    items: 1, total: 6990000, paymentMethod: 'COD',
    paymentStatus: 'PENDING', status: 'PENDING', createdAt: '28/10/2024',
    address: '34 Lý Thường Kiệt, Q. Hoàn Kiếm, Hà Nội',
    products: ['Redmi Note 13 Pro 256GB x1'],
  },
  {
    id: 'ORD-008', customer: { name: 'Ngô Thị H', phone: '0978901234' },
    items: 1, total: 11990000, paymentMethod: 'VNPAY',
    paymentStatus: 'PAID', status: 'SHIPPING', createdAt: '27/10/2024',
    address: '8 Ngô Quyền, TP. Huế',
    products: ['OPPO Reno 11 5G 256GB x1'],
  },
  {
    id: 'ORD-009', customer: { name: 'Trịnh Văn I', phone: '0989012345' },
    items: 4, total: 79960000, paymentMethod: 'MOMO',
    paymentStatus: 'PAID', status: 'DELIVERED', createdAt: '26/10/2024',
    address: '200 Lê Duẩn, Q. Hai Bà Trưng, Hà Nội',
    products: ['iPhone 15 Pro Max 256GB x2', 'Samsung S24 Ultra 512GB x1', 'Sạc MagSafe x1'],
  },
  {
    id: 'ORD-010', customer: { name: 'Lý Thị K', phone: '0990123456' },
    items: 1, total: 26990000, paymentMethod: 'COD',
    paymentStatus: 'PENDING', status: 'PENDING', createdAt: '25/10/2024',
    address: '15 Bạch Đằng, Q. Hải Châu, Đà Nẵng',
    products: ['Xiaomi 14 Ultra 256GB x1'],
  },
];

const STATUS_TABS  = ['Tất cả', 'PENDING', 'PAID', 'SHIPPING', 'DELIVERED', 'CANCELLED'];
const STATUS_OPTIONS = ['PENDING', 'PAID', 'SHIPPING', 'DELIVERED', 'CANCELLED'];
const PAGE_SIZE = 5;

const STATUS_CFG = {
  PENDING:   { label: 'Chờ xử lý',    cls: 'bg-yellow-500/15 text-yellow-400', Icon: Clock       },
  PAID:      { label: 'Đã thanh toán', cls: 'bg-cyan-500/15   text-cyan-400',   Icon: CheckCircle },
  SHIPPING:  { label: 'Đang giao',     cls: 'bg-blue-500/15   text-blue-400',   Icon: Truck       },
  DELIVERED: { label: 'Đã giao',       cls: 'bg-green-500/15  text-green-400',  Icon: Package     },
  CANCELLED: { label: 'Đã hủy',        cls: 'bg-red-500/15    text-red-400',    Icon: XCircle     },
};

const PAYMENT_CFG = {
  PAID:      { label: 'Đã TT', cls: 'bg-green-500/15 text-green-400' },
  PENDING:   { label: 'Chờ TT', cls: 'bg-yellow-500/15 text-yellow-400' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-red-500/15 text-red-400' },
};

/* ─── Component ───────────────────────────────────────────────── */
export default function OrdersAdminPage() {
  const [orders, setOrders]     = useState(INITIAL_ORDERS);
  const [search, setSearch]     = useState('');
  const [tab, setTab]           = useState('Tất cả');
  const [page, setPage]         = useState(1);
  const [expanded, setExpanded] = useState(null);  // order id

  /* Filter */
  const filtered = orders.filter(o => {
    const matchTab    = tab === 'Tất cả' || o.status === tab;
    const q           = search.toLowerCase();
    const matchSearch = o.id.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleTabChange = t => { setTab(t); setPage(1); };
  const handleSearch    = v => { setSearch(v); setPage(1); };

  const handleStatusChange = (id, newStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
  };

  const toggleExpand = id => setExpanded(v => v === id ? null : id);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Package className="w-5 h-5 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">Quản lý đơn hàng</h1>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 flex-wrap">
        {STATUS_TABS.map(t => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              tab === t
                ? 'bg-cyan-500 text-white'
                : 'bg-[#111827] border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
            }`}
          >
            {t === 'Tất cả' ? 'Tất cả' : (STATUS_CFG[t]?.label ?? t)}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Tìm mã đơn hoặc tên khách..."
          className="w-full bg-[#111827] border border-gray-700 text-white placeholder-gray-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      {/* Table */}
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
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-gray-500">Không tìm thấy đơn hàng</td>
                </tr>
              )}
              {paginated.map(order => {
                const st  = STATUS_CFG[order.status]  ?? { label: order.status,        cls: 'bg-gray-700 text-gray-300' };
                const pt  = PAYMENT_CFG[order.paymentStatus] ?? { label: order.paymentStatus, cls: 'bg-gray-700 text-gray-300' };
                const isExpanded = expanded === order.id;

                return (
                  <>
                    <tr key={order.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                      {/* Expand toggle */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="text-gray-500 hover:text-cyan-400 transition-colors"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      </td>
                      <td className="px-4 py-3 text-cyan-400 font-mono font-medium">{order.id}</td>
                      <td className="px-4 py-3">
                        <p className="text-gray-200 font-medium">{order.customer.name}</p>
                        <p className="text-gray-500 text-xs">{order.customer.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-400">{order.items} sản phẩm</td>
                      <td className="px-4 py-3 text-right text-white font-semibold whitespace-nowrap">{formatCurrency(order.total)}</td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-400 text-xs">{order.paymentMethod}</p>
                          <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium ${pt.cls}`}>
                            {pt.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{order.createdAt}</td>
                      {/* Status dropdown */}
                      <td className="px-4 py-3 text-center">
                        <select
                          value={order.status}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                          className="bg-[#0b0f19] border border-gray-700 text-gray-300 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{STATUS_CFG[s]?.label ?? s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* Expand row: address + items */}
                    {isExpanded && (
                      <tr key={`${order.id}-expand`} className="border-b border-gray-800/50 bg-black/20">
                        <td colSpan={9} className="px-8 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">Địa chỉ giao hàng</p>
                              <p className="text-gray-300 text-sm">{order.address}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">Sản phẩm</p>
                              <ul className="space-y-1">
                                {order.products.map((prod, i) => (
                                  <li key={i} className="text-gray-300 text-sm flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 flex-shrink-0" />
                                    {prod}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-gray-500 text-sm">
            {filtered.length} đơn hàng · Trang {page}/{totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                  n === page ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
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
