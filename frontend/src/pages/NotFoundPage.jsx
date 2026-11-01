import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="relative min-h-screen bg-[#0b0f19] flex items-center justify-center overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center px-4">
        {/* Giant 404 background text */}
        <div
          className="absolute select-none font-black text-[180px] leading-none bg-gradient-to-b from-cyan-400 to-blue-600 bg-clip-text text-transparent opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          404
        </div>

        {/* Icon */}
        <div className="relative mb-6 flex items-center justify-center w-24 h-24 rounded-full bg-cyan-500/10 border border-cyan-500/30">
          <SearchX className="w-12 h-12 text-cyan-400" />
        </div>

        {/* Heading */}
        <h1 className="relative text-3xl md:text-4xl font-bold text-white mb-3">
          Trang không tìm thấy
        </h1>

        {/* Subtext */}
        <p className="relative text-gray-400 text-base md:text-lg max-w-md mb-10">
          Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
        </p>

        {/* Buttons */}
        <div className="relative flex flex-col sm:flex-row gap-4">
          <Link
            to="/"
            className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-semibold rounded-xl transition-colors duration-200"
          >
            Về trang chủ
          </Link>
          <Link
            to="/products"
            className="px-8 py-3 border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 font-semibold rounded-xl transition-colors duration-200"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </div>
  );
}
