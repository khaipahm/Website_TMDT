import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera } from 'lucide-react';

export default function XiaomiFeatureBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-12">
      <div className="relative overflow-hidden rounded-2xl bg-[#090c10] text-white border border-gray-800 shadow-2xl">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 px-6 sm:px-12 py-10 sm:py-14 flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Left Text */}
          <div className="space-y-4 max-w-lg text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-3 py-1 rounded-full">
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              #Power meets Style
            </span>

            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Xiaomi 14 Ultra
            </h2>

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Ống kính quang học Leica thế hệ mới, cảm biến hình ảnh 1 inch siêu lớn kết hợp thuật toán AI đỉnh cao. Trải nghiệm nhiếp ảnh di động chuyên nghiệp.
            </p>

            <div className="pt-2">
              <Link
                to="/products/xiaomi-14-ultra"
                className="inline-flex items-center gap-2 bg-white text-gray-950 font-bold px-6 py-3 rounded-xl hover:bg-cyan-400 transition-all shadow-lg hover:shadow-cyan-400/20 hover:scale-105 cursor-pointer"
              >
                <span>Khám phá kiệt tác</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Phone Back Camera Display */}
          <div className="w-full md:w-1/2 flex justify-center">
            <Link to="/products/xiaomi-14-ultra" className="relative group cursor-pointer block">
              <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-2xl group-hover:bg-cyan-400/30 transition-all" />
              <img
                src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700"
                alt="Xiaomi 14 Ultra"
                className="relative z-10 max-h-64 sm:max-h-72 object-contain rounded-2xl drop-shadow-[0_20px_35px_rgba(0,0,0,0.8)] group-hover:scale-105 transition-transform duration-500"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
