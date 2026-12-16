import React from 'react';
import { Link } from 'react-router-dom';

const brands = [
  { name: 'SAMSUNG', slug: 'samsung', color: 'hover:text-[#1428a0]' },
  { name: 'APPLE', slug: 'apple', color: 'hover:text-gray-900' },
  { name: 'XIAOMI', slug: 'xiaomi', color: 'hover:text-[#ff6900]' },
  { name: 'OPPO', slug: 'oppo', color: 'hover:text-[#008952]' },
  { name: 'SONY', slug: 'sony', color: 'hover:text-black' },
  { name: 'GARMIN', slug: 'garmin', color: 'hover:text-cyan-600' },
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
          {brands.map((b) => (
            <Link
              key={b.slug}
              to={`/products?brand=${b.slug}`}
              className={`text-lg sm:text-2xl font-black tracking-widest text-gray-400 ${b.color} transition-colors cursor-pointer select-none`}
            >
              {b.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
