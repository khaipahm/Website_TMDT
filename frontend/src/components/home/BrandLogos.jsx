import React from 'react';

const brands = [
  { name: 'SAMSUNG', color: 'hover:text-[#1428a0]' },
  { name: 'APPLE', color: 'hover:text-gray-900' },
  { name: 'XIAOMI', color: 'hover:text-[#ff6900]' },
  { name: 'OPPO', color: 'hover:text-[#008952]' },
  { name: 'HUAWEI', color: 'hover:text-[#cf0a2c]' },
  { name: 'SONY', color: 'hover:text-black' },
];

export default function BrandLogos() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-16 pb-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
            ĐỐI TÁC CUNG CẤP CHÍNH HÃNG
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-6 items-center justify-items-center">
          {brands.map((b, idx) => (
            <div 
              key={idx}
              className={`text-lg sm:text-2xl font-black tracking-widest text-gray-400 ${b.color} transition-colors cursor-pointer select-none`}
            >
              {b.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
