import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Newspaper,
  Calendar,
  User,
  Clock,
  ArrowLeft,
  ArrowRight,
  Search,
} from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';

const CATEGORIES = ['Tất cả', 'ĐÁNH GIÁ', 'SO SÁNH', 'THỦ THUẬT'];

export default function BlogPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [keyword, setKeyword] = useState('');

  const activePost = slug ? BLOG_POSTS.find((p) => p.slug === slug) : null;

  if (slug && activePost) {
    const related = BLOG_POSTS.filter((p) => p.id !== activePost.id).slice(0, 2);

    return (
      <div className="min-h-screen bg-[#0b0f19] text-white py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Blog Công Nghệ
          </button>

          <article className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="relative h-64 sm:h-96 overflow-hidden">
              <img
                src={activePost.image}
                alt={activePost.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-black/30 to-transparent" />
              <span className="absolute top-4 left-4 bg-cyan-500 text-black text-xs font-black px-3 py-1 rounded-md">
                {activePost.category}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  {activePost.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-cyan-400" />
                  {activePost.author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  {activePost.readTime}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                {activePost.title}
              </h1>

              <p className="text-cyan-300/90 text-sm sm:text-base font-medium border-l-4 border-cyan-500 pl-4 py-1 bg-cyan-500/5 rounded-r-lg">
                {activePost.desc}
              </p>

              <div className="space-y-4 text-gray-300 leading-relaxed text-sm sm:text-base pt-2">
                {activePost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </article>

          {/* Related */}
          <div className="mt-10">
            <h2 className="text-lg font-bold text-white mb-4">Bài viết khác</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="bg-[#111827] border border-gray-800 hover:border-cyan-500/40 rounded-xl p-4 flex gap-3 items-center transition-all"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-cyan-400">
                      {post.category}
                    </span>
                    <h3 className="text-sm font-bold text-white line-clamp-2 mt-0.5">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredPosts = BLOG_POSTS.filter((p) => {
    const matchCat =
      selectedCategory === 'Tất cả' || p.category === selectedCategory;
    const matchKw =
      !keyword.trim() ||
      p.title.toLowerCase().includes(keyword.toLowerCase()) ||
      p.desc.toLowerCase().includes(keyword.toLowerCase());
    return matchCat && matchKw;
  });

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-800 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Newspaper className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Blog Công Nghệ
              </h1>
              <p className="text-xs sm:text-sm text-gray-400">
                Tin tức, đánh giá chuyên sâu và thủ thuật smartphone mới nhất
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm bài viết..."
              className="w-full bg-[#111827] border border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500 border-cyan-500 text-black'
                  : 'bg-[#111827] border-gray-700 text-gray-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            Không tìm thấy bài viết nào phù hợp.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPosts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group bg-[#111827] border border-gray-800 hover:border-cyan-500/40 rounded-2xl overflow-hidden shadow-lg transition-all flex flex-col justify-between"
              >
                <div className="relative h-56 sm:h-64 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <span className="absolute top-4 left-4 bg-cyan-500 text-black text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md">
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
                    <h2 className="font-extrabold text-base sm:text-lg line-clamp-2 group-hover:text-cyan-300 transition-colors">
                      {post.title}
                    </h2>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs sm:text-sm text-gray-400 line-clamp-2 leading-relaxed">
                    {post.desc}
                  </p>
                  <div className="pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-bold text-cyan-400">
                    <span>Đọc bài viết ({post.readTime})</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
