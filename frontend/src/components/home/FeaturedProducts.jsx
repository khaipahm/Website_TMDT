import React, { useState } from 'react';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatCurrency';

const allProducts = [
  // Phones
  {
    id: 201,
    name: 'iPhone 15 Pro Max 256GB',
    category: 'Smartphone',
    price: 29490000,
    oldPrice: 34990000,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=350',
    color: 'Titan Tự Nhiên',
  },
  {
    id: 202,
    name: 'Samsung Galaxy S24 Ultra 5G',
    category: 'Smartphone',
    price: 27990000,
    oldPrice: 32990000,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=350',
    color: 'Xám Titan',
  },
  {
    id: 203,
    name: 'Xiaomi 14 Ultra 5G Leica',
    category: 'Smartphone',
    price: 25490000,
    oldPrice: 29990000,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=350',
    color: 'Trắng Gốm',
  },
  // Smartwatches
  {
    id: 204,
    name: 'Apple Watch Ultra 2 GPS + Cellular',
    category: 'Smartwatch',
    price: 19490000,
    oldPrice: 21990000,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=350',
    color: 'Dây Vải Cam',
  },
  {
    id: 205,
    name: 'Samsung Galaxy Watch6 44mm LTE',
    category: 'Smartwatch',
    price: 5490000,
    oldPrice: 6990000,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=350',
    color: 'Đen Graphite',
  },
  {
    id: 206,
    name: 'Garmin Forerunner 965 AMOLED',
    category: 'Smartwatch',
    price: 15490000,
    oldPrice: 16990000,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=350',
    color: 'Vàng Titan',
  },
  // Audio / Headphones
  {
    id: 207,
    name: 'Sony WH-1000XM5 Chống Ồn Cao Cấp',
    category: 'Accessories',
    price: 6990000,
    oldPrice: 8490000,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=350',
    color: 'Bạc Ánh Kim',
  },
  {
    id: 208,
    name: 'Apple AirPods Max Chụp Tai',
    category: 'Accessories',
    price: 11990000,
    oldPrice: 13990000,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=350',
    color: 'Xanh Sky Blue',
  },
  {
    id: 209,
    name: 'Marshall Major IV Wireless Bluetooth',
    category: 'Accessories',
    price: 3690000,
    oldPrice: 4290000,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=350',
    color: 'Nâu Cổ Điển',
  },
];

const tabs = ['Tất cả', 'Smartphone', 'Accessories', 'Smartwatch'];

export default function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState('Tất cả');
  const addToCart = useCartStore((state) => state.addToCart);

  const filtered = activeTab === 'Tất cả' 
    ? allProducts 
    : allProducts.filter((p) => p.category === activeTab);

  return (
    <section id="featured" className="max-w-7xl mx-auto px-4 mt-14">
      
      {/* SECTION HEADER & TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Sản phẩm nổi bật
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Tuyển chọn các thiết bị công nghệ được yêu thích nhất
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab
                  ? 'bg-gray-950 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS GRID (3x3 = 9 cards as in screenshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="group bg-white rounded-2xl border border-gray-100 hover:border-cyan-300 p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between relative overflow-hidden"
          >
            {/* Discount Tag */}
            <div className="absolute top-4 left-4 z-10">
              <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                GIẢM {Math.round((1 - product.price / product.oldPrice) * 100)}%
              </span>
            </div>

            {/* Product Image */}
            <div className="w-full h-44 sm:h-48 flex items-center justify-center p-3 my-2 relative">
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow"
              />
            </div>

            {/* Info */}
            <div className="space-y-2 text-left pt-2 border-t border-gray-50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400 font-medium">{product.category}</span>
                <div className="flex items-center gap-1 text-amber-500 font-semibold text-[11px]">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{product.rating}</span>
                </div>
              </div>

              <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-1 group-hover:text-cyan-600 transition-colors">
                {product.name}
              </h3>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-black text-rose-600">
                  {formatCurrency(product.price)}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  {formatCurrency(product.oldPrice)}
                </span>
              </div>

              {/* Add To Cart Button */}
              <button
                onClick={() => addToCart(product)}
                className="w-full mt-2 bg-gray-50 hover:bg-cyan-500 text-gray-800 hover:text-white border border-gray-200 hover:border-cyan-500 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm group-hover:shadow"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>THÊM VÀO GIỎ</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Xem Thêm Button */}
      <div className="text-center mt-8">
        <button className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-gray-300 hover:border-cyan-500 text-gray-700 hover:text-cyan-600 text-xs font-bold transition-all bg-white hover:bg-cyan-50/50 shadow-sm cursor-pointer">
          <span>Xem thêm sản phẩm</span>
          <span>↓</span>
        </button>
      </div>

    </section>
  );
}
