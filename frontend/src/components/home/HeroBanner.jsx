import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    title: 'GALAXY S24 ULTRA 5G',
    subtitle: 'QUYỀN NĂNG GALAXY AI ĐỈNH CAO',
    desc: 'Thu cũ đổi mới trợ giá tới 5.000.000đ. Tặng kèm củ sạc 45W & Bảo hành 2 năm.',
    price: '27.990.000 ₫',
    oldPrice: '33.990.000 ₫',
    badge: 'MỞ BÁN CHÍNH THỨC',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800',
    accent: 'from-blue-600/30 via-cyan-500/20 to-transparent',
    btnText: 'MUA NGAY - NHẬN QUÀ'
  },
  {
    id: 2,
    title: 'IPHONE 15 PRO MAX',
    subtitle: 'KHUNG TITAN CHUẨN VŨ TRỤ',
    desc: 'Chip A17 Pro chơi game cực đỉnh, Camera tiềm vọng 5x siêu nét. Trả góp 0%.',
    price: '29.490.000 ₫',
    oldPrice: '34.990.000 ₫',
    badge: 'SIÊU PHẨM BÁN CHẠY',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
    accent: 'from-cyan-600/30 via-indigo-500/20 to-transparent',
    btnText: 'KHÁM PHÁ NGAY'
  },
  {
    id: 3,
    title: 'XIAOMI 14 ULTRA',
    subtitle: 'HỆ THỐNG QUANG HỌC LEICA THẾ HỆ MỚI',
    desc: 'Cảm biến 1-inch siêu lớn, màn hình cong siêu thực 2K AMOLED 120Hz.',
    price: '25.490.000 ₫',
    oldPrice: '29.990.000 ₫',
    badge: 'CAMERA PHONE ĐỈNH NHẤT',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800',
    accent: 'from-amber-600/30 via-rose-500/20 to-transparent',
    btnText: 'XEM CHI TIẾT'
  }
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const slide = slides[current];

  return (
    <div className="relative w-full overflow-hidden bg-[#090d16] text-white py-8 md:py-14 border-b border-gray-800">
      {/* Dynamic Background Wavy Tech Glow (as in screenshot) */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-r from-cyan-500/40 via-blue-600/30 to-indigo-600/20 rounded-full blur-3xl transform -rotate-12" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[300px] bg-gradient-to-r from-blue-500/30 to-cyan-400/20 rounded-full blur-3xl" />
        {/* Futuristic Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[380px] md:min-h-[440px]">
          
          {/* LEFT CONTENT */}
          <div className="lg:col-span-7 space-y-4 md:space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              {slide.badge}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent drop-shadow-md">
              {slide.title}
            </h1>

            <p className="text-sm md:text-lg text-cyan-200/90 font-medium">
              {slide.subtitle}
            </p>

            <p className="text-xs md:text-sm text-gray-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {slide.desc}
            </p>

            {/* Price & CTA Button */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl md:text-3xl font-black text-rose-400">
                  {slide.price}
                </span>
                <span className="text-sm md:text-base text-gray-400 line-through">
                  {slide.oldPrice}
                </span>
              </div>

              <a 
                href="#hot-deal"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-gray-950 font-bold px-6 py-3 rounded-xl shadow-lg cyan-glow transition-all hover:scale-105 cursor-pointer"
              >
                <span>{slide.btnText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* RIGHT FLOATING PHONE IMAGE */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative group cursor-pointer">
              {/* Back Glow Ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/50 to-blue-600/50 rounded-full blur-2xl opacity-60 group-hover:opacity-100 transition-opacity" />
              
              <img 
                src={slide.image} 
                alt={slide.title}
                className="relative z-10 w-64 sm:w-80 md:w-96 h-72 sm:h-96 object-contain drop-shadow-[0_20px_35px_rgba(0,180,216,0.35)] transform -rotate-3 hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>

        </div>
      </div>

      {/* Navigation Arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gray-900/80 border border-gray-700/80 text-white flex items-center justify-center hover:bg-cyan-500 hover:border-cyan-400 transition-all z-20 cursor-pointer shadow-md"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button 
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gray-900/80 border border-gray-700/80 text-white flex items-center justify-center hover:bg-cyan-500 hover:border-cyan-400 transition-all z-20 cursor-pointer shadow-md"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`transition-all rounded-full ${
              current === idx 
                ? 'w-7 h-2 bg-cyan-400' 
                : 'w-2 h-2 bg-gray-600 hover:bg-gray-400'
            }`}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
