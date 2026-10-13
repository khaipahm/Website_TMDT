import React from 'react';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'Trần Văn Hoàng',
    role: 'Lập trình viên Senior',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    content: 'Đặt mua iPhone 15 Pro Max tại shop được giao trong vòng 2 tiếng. Máy nguyên seal, tem bảo hành chính hãng, nhân viên tư vấn cài đặt tận tình.',
    highlight: false,
  },
  {
    id: 2,
    name: 'Nguyễn Ngọc Thúy',
    role: 'Giám đốc Marketing',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200',
    content: 'Sản phẩm chính hãng, máy mới tinh đập hộp seal chuẩn, bảo hành 12 tháng 1 đổi 1 cực kỳ an tâm. Rất hài lòng về dịch vụ hậu mãi và thái độ phục vụ tại đây!',
    highlight: true,
  },
  {
    id: 3,
    name: 'Lê Minh Quân',
    role: 'Content Creator',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    content: 'Mình đổi từ S22 lên S24 Ultra được trợ giá thu cũ đổi mới tới 4 triệu đồng. Thủ tục diễn ra rất nhanh gọn trong 15 phút. Sẽ tiếp tục ủng hộ shop.',
    highlight: false,
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#0b0f19] text-white py-16 mt-16 border-y border-gray-800 relative overflow-hidden">
      
      {/* Background Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        
        {/* Title */}
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold">
            TRẢI NGHIỆM THỰC TẾ
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-gray-200 to-cyan-200 bg-clip-text text-transparent">
            Khách hàng nghĩ gì khi mua sắm tại MobileStore?
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto">
            Hơn 50.000+ khách hàng đã tin tưởng lựa chọn sản phẩm và dịch vụ của chúng tôi
          </p>
        </div>

        {/* 3 Review Cards (Center card highlighted as in screenshot) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {testimonials.map((item) => {
            if (item.highlight) {
              return (
                <div
                  key={item.id}
                  className="bg-white text-gray-900 rounded-2xl p-6 sm:p-8 shadow-2xl relative border-2 border-cyan-400 cyan-glow transform md:-translate-y-3 transition-transform"
                >
                  {/* Glowing Top Cyan Border */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-white text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full shadow">
                    KHÁCH HÀNG THÂN THIẾT
                  </div>

                  {/* Avatar with cyan ring */}
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-cyan-400 to-blue-500 shadow-md">
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>

                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>

                    <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed pt-1">
                      "{item.content}"
                    </p>

                    <div className="pt-2 border-t border-gray-100 w-full">
                      <div className="font-extrabold text-sm text-gray-900">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-cyan-600 font-semibold">
                        {item.role}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6 text-gray-300 space-y-4 hover:border-gray-700 transition-all flex flex-col justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-12 h-12 rounded-full object-cover border border-gray-700"
                  />
                  <div>
                    <div className="font-bold text-sm text-white">{item.name}</div>
                    <div className="text-xs text-gray-400">{item.role}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-gray-400 italic leading-relaxed">
                  "{item.content}"
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
