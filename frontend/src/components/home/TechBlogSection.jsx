import React from 'react';
import { ArrowRight, Calendar, User } from 'lucide-react';

const blogs = [
  {
    id: 1,
    title: 'Top 5 smartphone cao cấp 2026 sở hữu camera AI đỉnh nhất hiện nay',
    date: '12 Tháng 10, 2026',
    author: 'Minh Tuấn Tech',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600',
    category: 'ĐÁNH GIÁ',
    desc: 'Điểm mặt những chiếc flagship có khả năng quay chụp chuyên nghiệp, xử lý thuật toán zoom quang học 100x và chỉnh sửa ảnh thông minh bằng AI.'
  },
  {
    id: 2,
    title: 'So sánh chi tiết iPhone 15 Pro Max và Galaxy S24 Ultra: Kẻ tám lạng, người nửa cân',
    date: '10 Tháng 10, 2026',
    author: 'Khánh Linh Mobile',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
    category: 'SO SÁNH',
    desc: 'Cuộc đối đầu kinh điển giữa hai ông lớn công nghệ: Đâu là lựa chọn tối ưu về hiệu năng, thời lượng pin và hệ sinh thái cho người dùng?'
  }
];

export default function TechBlogSection() {
  return (
    <section id="blog" className="max-w-7xl mx-auto px-4 mt-14">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Blog Công Nghệ
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Cập nhật xu hướng và thủ thuật công nghệ mới nhất
          </p>
        </div>
        <a 
          href="#blog" 
          className="text-xs sm:text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 transition-colors"
        >
          <span>Xem tất cả bài viết</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      {/* 2 Big Featured Cards Side-by-Side as in Screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {blogs.map((post) => (
          <div 
            key={post.id}
            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
          >
            {/* Image with Category Badge */}
            <div className="relative h-56 sm:h-64 overflow-hidden">
              <img 
                src={post.image} 
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <span className="absolute top-4 left-4 bg-cyan-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow">
                {post.category}
              </span>

              {/* Text Overlay at Bottom of Image */}
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="flex items-center gap-4 text-[11px] text-gray-300 mb-1.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3 text-cyan-400" />
                    {post.author}
                  </span>
                </div>
                <h3 className="font-extrabold text-base sm:text-lg line-clamp-2 group-hover:text-cyan-300 transition-colors drop-shadow">
                  {post.title}
                </h3>
              </div>
            </div>

            {/* Description Excerpt */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
                {post.desc}
              </p>
              
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-cyan-600 group-hover:text-cyan-700">
                <span>Đọc tiếp</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

          </div>
        ))}
      </div>

    </section>
  );
}
