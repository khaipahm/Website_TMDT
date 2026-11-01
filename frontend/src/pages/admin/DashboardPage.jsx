import { TrendingUp, Package, ShoppingCart, Users, DollarSign, ArrowUp, ArrowDown } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

/* ─── Static data ─────────────────────────────────────────────── */
const STATS = [
  { label: 'Doanh thu tháng', value: 485000000, change: +12.5, icon: DollarSign, color: 'cyan',   isCurrency: true  },
  { label: 'Đơn hàng mới',    value: 128,       change: +8.2,  icon: ShoppingCart, color: 'blue',   isCurrency: false },
  { label: 'Sản phẩm',        value: 342,       change: +3,    icon: Package,      color: 'purple', isCurrency: false },
  { label: 'Khách hàng',      value: 1847,      change: +15.3, icon: Users,        color: 'green',  isCurrency: false },
];

const REVENUE_DATA = [
  { month: 'T4', value: 320 },
  { month: 'T5', value: 280 },
  { month: 'T6', value: 410 },
  { month: 'T7', value: 380 },
  { month: 'T8', value: 450 },
  { month: 'T9', value: 390 },
  { month: 'T10', value: 485 },
];

const RECENT_ORDERS = [
  { id: 'ORD-001', customer: 'Nguyễn Văn A', product: 'iPhone 15 Pro Max 256GB',   total: 29490000, status: 'DELIVERED', date: '01/11/2024' },
  { id: 'ORD-002', customer: 'Trần Thị B',   product: 'Samsung S24 Ultra 512GB',   total: 31990000, status: 'SHIPPING',  date: '01/11/2024' },
  { id: 'ORD-003', customer: 'Lê Văn C',     product: 'Xiaomi 14 Ultra 256GB',     total: 26990000, status: 'PENDING',   date: '31/10/2024' },
  { id: 'ORD-004', customer: 'Phạm Thị D',   product: 'OPPO Find X7 Ultra',        total: 24990000, status: 'PAID',      date: '30/10/2024' },
  { id: 'ORD-005', customer: 'Hoàng Văn E',  product: 'iPhone 15 128GB',           total: 19490000, status: 'CANCELLED', date: '29/10/2024' },
];

const TOP_PRODUCTS = [
  { name: 'iPhone 15 Pro Max', sold: 234, revenue: 6900660000, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=60' },
  { name: 'Samsung S24 Ultra', sold: 189, revenue: 6046110000, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=60' },
  { name: 'Xiaomi 14 Ultra',   sold: 156, revenue: 4210440000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60'  },
];

/* ─── Helpers ─────────────────────────────────────────────────── */
const STATUS_MAP = {
  DELIVERED: { label: 'Đã giao',    cls: 'bg-green-500/15 text-green-400'  },
  SHIPPING:  { label: 'Đang giao',  cls: 'bg-blue-500/15  text-blue-400'   },
  PENDING:   { label: 'Chờ xử lý', cls: 'bg-yellow-500/15 text-yellow-400' },
  PAID:      { label: 'Đã thanh toán', cls: 'bg-cyan-500/15 text-cyan-400' },
  CANCELLED: { label: 'Đã hủy',    cls: 'bg-red-500/15   text-red-400'     },
};

const COLOR_MAP = {
  cyan:   'bg-cyan-500/15   text-cyan-400',
  blue:   'bg-blue-500/15   text-blue-400',
  purple: 'bg-purple-500/15 text-purple-400',
  green:  'bg-green-500/15  text-green-400',
};

const maxValue = Math.max(...REVENUE_DATA.map(d => d.value));

/* ─── Component ───────────────────────────────────────────────── */
export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <TrendingUp className="w-6 h-6 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">Tổng quan</h1>
      </div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ label, value, change, icon: Icon, color, isCurrency }) => (
          <div key={label} className="bg-[#111827] rounded-xl p-5 border border-gray-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">{label}</p>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${COLOR_MAP[color]}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">
              {isCurrency ? formatCurrency(value) : value.toLocaleString('vi-VN')}
            </p>
            <div className={`flex items-center gap-1 text-sm font-medium ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
              {Math.abs(change)}% so với tháng trước
            </div>
          </div>
        ))}
      </div>

      {/* ── Chart + Top products ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Bar chart */}
        <div className="xl:col-span-2 bg-[#111827] rounded-xl p-5 border border-gray-800">
          <h2 className="text-white font-semibold mb-6">Doanh thu theo tháng (triệu ₫)</h2>
          <div className="flex items-end gap-3 h-48">
            {REVENUE_DATA.map(({ month, value }) => {
              const heightPct = Math.round((value / maxValue) * 100);
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-10">
                    <div className="bg-gray-900 border border-cyan-500/30 text-cyan-300 text-xs rounded-lg px-3 py-1.5 whitespace-nowrap shadow-lg">
                      <span className="font-semibold">{month}</span> — {value}M
                    </div>
                    <div className="w-2 h-2 bg-gray-900 border-b border-r border-cyan-500/30 rotate-45 -mt-1" />
                  </div>

                  {/* Bar */}
                  <div
                    className="w-full rounded-t-lg transition-all duration-300 cursor-pointer group-hover:opacity-80"
                    style={{
                      height: `${heightPct}%`,
                      background: 'linear-gradient(to top, #0891b2, #22d3ee)',
                    }}
                  />
                  <span className="text-gray-500 text-xs">{month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top products */}
        <div className="bg-[#111827] rounded-xl p-5 border border-gray-800">
          <h2 className="text-white font-semibold mb-4">Sản phẩm bán chạy</h2>
          <div className="space-y-4">
            {TOP_PRODUCTS.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="text-gray-600 text-sm w-4 font-bold">{i + 1}</span>
                <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-gray-800" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.name}</p>
                  <p className="text-gray-500 text-xs">Đã bán: <span className="text-cyan-400">{p.sold}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 text-xs font-medium whitespace-nowrap">
                    {formatCurrency(p.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent orders ── */}
      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h2 className="text-white font-semibold">Đơn hàng gần đây</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-800">
                <th className="px-5 py-3 font-medium">Mã ĐH</th>
                <th className="px-5 py-3 font-medium">Khách hàng</th>
                <th className="px-5 py-3 font-medium">Sản phẩm</th>
                <th className="px-5 py-3 font-medium text-right">Tổng tiền</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
                <th className="px-5 py-3 font-medium">Ngày</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_ORDERS.map(order => {
                const st = STATUS_MAP[order.status] ?? { label: order.status, cls: 'bg-gray-700 text-gray-300' };
                return (
                  <tr key={order.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3 text-cyan-400 font-mono font-medium">{order.id}</td>
                    <td className="px-5 py-3 text-gray-200">{order.customer}</td>
                    <td className="px-5 py-3 text-gray-400 max-w-[220px] truncate">{order.product}</td>
                    <td className="px-5 py-3 text-right text-white font-semibold">{formatCurrency(order.total)}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{order.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
