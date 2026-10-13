import React from 'react';
import { Truck, RotateCcw, Headphones, Percent } from 'lucide-react';

const badges = [
  {
    icon: Truck,
    title: 'Giao hàng toàn quốc',
    desc: 'Miễn phí vận chuyển đơn từ 500.000₫',
  },
  {
    icon: RotateCcw,
    title: 'Đổi trả dễ dàng',
    desc: 'Lỗi 1 đổi 1 trong vòng 30 ngày đầu',
  },
  {
    icon: Headphones,
    title: 'Hỗ trợ 24/7',
    desc: 'Tư vấn nhiệt tình: 1800.6868 (Miễn phí)',
  },
  {
    icon: Percent,
    title: 'Giá tốt & Ưu đãi',
    desc: 'Cam kết giá cạnh tranh, hoàn tiền nếu đâu rẻ hơn',
  },
];

export default function ServiceBadges() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-12">
      <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {badges.map((badge, idx) => {
          const Icon = badge.icon;
          return (
            <div key={idx} className="flex items-center gap-4 group">
              <div className="w-13 h-13 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center flex-shrink-0 text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white transition-all shadow-sm">
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-gray-900 group-hover:text-cyan-600 transition-colors">
                  {badge.title}
                </h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {badge.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
