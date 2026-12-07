import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { BLOG_POSTS } from '../../data/blogPosts';

export default function TechBlogSection() {
  const featuredBlogs = BLOG_POSTS.slice(0, 2);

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
        <Link
          to="/blog"
          className="text-xs sm:text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 transition-colors"
        >
          <span>Xem tất cả bài viết</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 2 Big Featured Cards Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {featuredBlogs.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
          >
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

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
                {post.desc}
              </p>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-cyan-600 group-hover:text-cyan-700">
                <span>Đọc tiếp</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
