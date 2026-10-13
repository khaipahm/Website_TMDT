import React from 'react';
import { ArrowRight } from 'lucide-react';

const categories = [
  {
    title: 'ĐIỆN THOẠI',
    count: 'Hơn 120 sản phẩm',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300',
    link: '#featured',
    badge: 'HOT',
    color: 'from-blue-500/10 to-cyan-500/10'
  },
  {
    title: 'SMARTWATCH',
    count: 'Hơn 45 sản phẩm',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=300',
    link: '#featured',
    badge: 'MỚI',
    color: 'from-purple-500/10 to-indigo-500/10'
  },
  {
    title: 'TAI NGHE',
    count: 'Hơn 70 sản phẩm',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=300',
    link: '#featured',
    badge: 'GIẢM 30%',
    color: 'from-emerald-500/10 to-teal-500/10'
  }
];

export default function CategoryHighlights() {
  return (
    <section className="max-w-7xl mx-auto px-4 -mt-6 sm:-mt-8 relative z-20">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
        {categories.map((cat, idx) => (
          <a
            key={idx}
            href={cat.link}
            className="group flex items-center justify-between p-4 hover:bg-slate-50/80 transition-all rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 flex items-center justify-center p-2 rounded-xl bg-slate-100 group-hover:scale-105 transition-transform">
                <img 
                  src={cat.image} 
                  alt={cat.title} 
                  className="w-full h-full object-contain drop-shadow"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-cyan-600 transition-colors">
                    {cat.title}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-700">
                    {cat.badge}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {cat.count}
                </p>
                <div className="inline-flex items-center text-xs font-semibold text-cyan-600 group-hover:translate-x-1 transition-transform">
                  <span>Xem ngay</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
