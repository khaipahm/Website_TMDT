import { useState, useEffect } from 'react';
import {
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  Clock,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  getDashboardSummaryApi,
  getRevenueStatsApi,
  getTopProductsApi,
  getAllOrdersApi,
} from '../../api/admin.api';

const STATUS_MAP = {
  DELIVERED: { label: 'Đã giao', cls: 'bg-green-500/15 text-green-400' },
  SHIPPING: { label: 'Đang giao', cls: 'bg-blue-500/15 text-blue-400' },
  PENDING: { label: 'Chờ xử lý', cls: 'bg-yellow-500/15 text-yellow-400' },
  PAID: { label: 'Đã thanh toán', cls: 'bg-cyan-500/15 text-cyan-400' },
  PROCESSING: { label: 'Đang xử lý', cls: 'bg-indigo-500/15 text-indigo-400' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-red-500/15 text-red-400' },
};

const COLOR_MAP = {
  cyan: 'bg-cyan-500/15 text-cyan-400',
  blue: 'bg-blue-500/15 text-blue-400',
  purple: 'bg-purple-500/15 text-purple-400',
  green: 'bg-green-500/15 text-green-400',
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchDashboard = async () => {
      try {
        const [sumRes, revRes, topRes, ordRes] = await Promise.all([
          getDashboardSummaryApi(),
          getRevenueStatsApi(new Date().getFullYear()),
          getTopProductsApi(5),
          getAllOrdersApi({ limit: 5, page: 1 }),
        ]);
        if (!mounted) return;
        setSummary(sumRes.data?.data?.summary || null);
        setMonthlyRevenue(revRes.data?.data?.stats?.monthlyRevenue || []);
        setTopProducts(topRes.data?.data?.products || []);
        setRecentOrders(ordRes.data?.data?.orders || []);
      } catch (err) {
        console.error('Lỗi tải dashboard admin:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const statsCards = [
    {
      label: 'Doanh thu tháng',
      value: summary?.revenueThisMonth ?? 0,
      sub: 'Đơn đã thanh toán / giao',
      icon: DollarSign,
      color: 'cyan',
      isCurrency: true,
    },
    {
      label: 'Tổng đơn hàng',
      value: summary?.totalOrders ?? 0,
      sub: `${summary?.pendingOrders ?? 0} đơn chờ xử lý`,
      icon: ShoppingCart,
      color: 'blue',
      isCurrency: false,
    },
    {
      label: 'Sản phẩm',
      value: summary?.totalProducts ?? 0,
      sub: `${summary?.lowStockVariants?.length ?? 0} biến thể sắp hết`,
      icon: Package,
      color: 'purple',
      isCurrency: false,
    },
    {
      label: 'Khách hàng',
      value: summary?.totalUsers ?? 0,
      sub: 'Tài khoản đã đăng ký',
      icon: Users,
      color: 'green',
      isCurrency: false,
    },
  ];

  const chartData = monthlyRevenue.map((m) => ({
    month: `T${m.month}`,
    value: Math.round(m.revenue / 1000000),
    rawRevenue: m.revenue,
    orderCount: m.orderCount,
  }));
  const maxValue = Math.max(1, ...chartData.map((d) => d.value));

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-40 bg-[#111827] rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-[#111827] rounded-xl border border-gray-800" />
          ))}
        </div>
        <div className="h-72 bg-[#111827] rounded-xl border border-gray-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <TrendingUp className="w-6 h-6 text-cyan-400" />
        <h1 className="text-xl font-bold text-white">Tổng quan hệ thống</h1>
      </div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statsCards.map(({ label, value, sub, icon: Icon, color, isCurrency }) => (
          <div
            key={label}
            className="bg-[#111827] rounded-xl p-5 border border-gray-800 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">{label}</p>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${COLOR_MAP[color]}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">
              {isCurrency ? formatCurrency(value) : value.toLocaleString('vi-VN')}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Chart + Top products ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Bar chart */}
        <div className="xl:col-span-2 bg-[#111827] rounded-xl p-5 border border-gray-800">
          <h2 className="text-white font-semibold mb-6">
            Doanh thu 12 tháng năm {new Date().getFullYear()} (triệu ₫)
          </h2>
          <div className="flex items-end gap-2 sm:gap-3 h-48">
            {chartData.map(({ month, value, rawRevenue, orderCount }) => {
              const heightPct = value > 0 ? Math.max(6, Math.round((value / maxValue) * 100)) : 2;
              return (
                <div
                  key={month}
                  className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end"
                >
                  <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-10">
                    <div className="bg-gray-900 border border-cyan-500/30 text-cyan-300 text-xs rounded-lg px-3 py-1.5 whitespace-nowrap shadow-lg">
                      <span className="font-semibold">{month}</span> — {formatCurrency(rawRevenue)} ({orderCount} đơn)
                    </div>
                    <div className="w-2 h-2 bg-gray-900 border-b border-r border-cyan-500/30 rotate-45 -mt-1" />
                  </div>

                  <div
                    className="w-full rounded-t-lg transition-all duration-300 cursor-pointer group-hover:opacity-80"
                    style={{
                      height: `${heightPct}%`,
                      background:
                        value > 0
                          ? 'linear-gradient(to top, #0891b2, #22d3ee)'
                          : '#1f2937',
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
          {topProducts.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có dữ liệu đơn hàng.</p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((v, i) => {
                const name = v.product?.name || 'Sản phẩm';
                const img =
                  v.product?.images?.[0]?.url ||
                  'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60';
                const revenue = Number(v.price || 0) * (v.totalSold || 0);
                return (
                  <div key={v.id || i} className="flex items-center gap-3">
                    <span className="text-gray-600 text-sm w-4 font-bold">{i + 1}</span>
                    <img
                      src={img}
                      alt={name}
                      className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-gray-800"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{name}</p>
                      <p className="text-gray-500 text-xs">
                        {v.color} {v.rom} · Đã bán:{' '}
                        <span className="text-cyan-400">{v.totalSold}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 text-xs font-medium whitespace-nowrap">
                        {formatCurrency(revenue)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                    Chưa có đơn hàng nào
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => {
                  const st = STATUS_MAP[order.status] ?? {
                    label: order.status,
                    cls: 'bg-gray-700 text-gray-300',
                  };
                  const firstProduct =
                    order.items?.[0]?.variant?.product?.name ||
                    `${order._count?.items || 0} sản phẩm`;
                  return (
                    <tr
                      key={order.id}
                      className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-5 py-3 text-cyan-400 font-mono font-medium">
                        ORD-{String(order.id).padStart(4, '0')}
                      </td>
                      <td className="px-5 py-3 text-gray-200">
                        {order.user?.name || 'Khách hàng'}
                      </td>
                      <td className="px-5 py-3 text-gray-400 max-w-[220px] truncate">
                        {firstProduct}
                        {order.items?.length > 1 ? ` (+${order.items.length - 1})` : ''}
                      </td>
                      <td className="px-5 py-3 text-right text-white font-semibold">
                        {formatCurrency(Number(order.totalAmount || 0))}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
