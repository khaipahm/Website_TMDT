import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function PromoDualBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* LEFT BANNER - iPhone Promo */}
        <Link
          to="/products/iphone-15-pro-max"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-[#18112e] text-white p-6 sm:p-8 flex items-center justify-between shadow-lg group cursor-pointer hover:shadow-xl transition-all"
        >
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-3 z-10 max-w-[65%]">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300 bg-purple-500/20 px-2.5 py-1 rounded-full border border-purple-500/30">
              <Sparkles className="w-3 h-3 text-purple-300" />
              HOT SALE MÙA NÀY
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              iPhone 15 Pro Max
            </h3>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Thiết kế Titan siêu nhẹ, camera tiềm vọng đỉnh cao. Giảm tới 5.500.000đ.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 group-hover:text-cyan-300 transition-colors pt-1">
              <span>Khám phá ngay</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          <div className="relative z-10 w-28 sm:w-40 flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
            <img
              src="https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500"
              alt="iPhone 15 Pro Max"
              className="w-full h-36 sm:h-44 object-cover rounded-xl drop-shadow-[0_15px_25px_rgba(168,85,247,0.4)]"
            />
          </div>
        </Link>

        {/* RIGHT BANNER - Xiaomi Promo */}
        <Link
          to="/products/xiaomi-14-ultra"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-100 via-gray-100 to-slate-200 text-gray-900 p-6 sm:p-8 flex items-center justify-between shadow-lg group cursor-pointer hover:shadow-xl transition-all border border-gray-200"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-3 z-10 max-w-[65%]">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-700 bg-slate-200/80 px-2.5 py-1 rounded-full border border-slate-300">
              ỐNG KÍNH LEICA
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-gray-900">
              Xiaomi 14 Series
            </h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Chụp ảnh bậc thầy, vi xử lý Snapdragon 8 Gen 3 siêu tốc. Trả góp 0%.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 group-hover:text-blue-700 transition-colors pt-1">
              <span>Xem ưu đãi độc quyền</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          <div className="relative z-10 w-28 sm:w-40 flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
            <img
              src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500"
              alt="Xiaomi 14 Ultra"
              className="w-full h-36 sm:h-44 object-cover rounded-xl drop-shadow-[0_15px_20px_rgba(0,0,0,0.15)]"
            />
          </div>
        </Link>
      </div>
    </section>
  );
}
