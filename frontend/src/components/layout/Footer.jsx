import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  ShieldCheck 
} from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer id="footer" className="mt-20 bg-[#090d16] text-gray-300 border-t border-gray-800">
      
      {/* ── NEWSLETTER STRIP (as in screenshot) ── */}
      <div className="bg-[#111827] border-b border-gray-800 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm sm:text-base">
                Đăng ký nhận thông tin khuyến mãi mới nhất
              </h4>
              <p className="text-xs text-gray-400">
                Nhận voucher giảm giá 500.000₫ cho đơn hàng đầu tiên
              </p>
            </div>
          </div>

          {/* Subscribe Form */}
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-stretch sm:items-center w-full md:w-auto max-w-md gap-2 sm:gap-0">
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              placeholder={subscribed ? 'Đã đăng ký nhận ưu đãi thành công!' : 'Nhập địa chỉ email của bạn...'}
              className="bg-gray-800 text-white text-xs px-4 py-2.5 rounded-xl sm:rounded-r-none border border-gray-700 focus:outline-none focus:border-cyan-500 flex-1 w-full"
            />
            <button type="submit" className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-gray-950 font-bold px-5 py-2.5 rounded-xl sm:rounded-l-none text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer">
              <span>{subscribed ? 'ĐÃ ĐĂNG KÝ' : 'ĐĂNG KÝ'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Social Icons (SVGs) */}
          <div className="flex items-center gap-3">
            <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-cyan-500 hover:text-white flex items-center justify-center transition-colors text-gray-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-colors text-gray-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>
            <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-pink-500 hover:text-white flex items-center justify-center transition-colors text-gray-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* ── MAIN FOOTER COLUMNS ── */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Column 1: Thông tin liên hệ */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-lg font-black bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                MOBILE<span className="text-cyan-400">STORE</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Hệ thống bán lẻ điện thoại, máy tính bảng và phụ kiện công nghệ chính hãng hàng đầu Việt Nam.
            </p>
            <div className="space-y-2 text-xs text-gray-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>Số 123 Cầu Giấy, P. Quan Hoa, Q. Cầu Giấy, Hà Nội</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>Hotline: <strong className="text-white">1800.6868</strong> (Miễn phí)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>support@mobilestore.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>Giờ làm việc: 08:00 - 22:00 (Cả CN & Lễ)</span>
              </div>
            </div>
          </div>

          {/* Column 2: Chính sách */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide">
              CHÍNH SÁCH BÁN HÀNG
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><Link to="/info/chinh-sach-bao-hanh" className="hover:text-cyan-400 transition-colors">Chính sách bảo hành 12 tháng</Link></li>
              <li><Link to="/info/chinh-sach-doi-tra" className="hover:text-cyan-400 transition-colors">Chính sách 1 đổi 1 trong 30 ngày</Link></li>
              <li><Link to="/info/chinh-sach-van-chuyen" className="hover:text-cyan-400 transition-colors">Chính sách vận chuyển & giao hàng</Link></li>
              <li><Link to="/info/chinh-sach-bao-mat" className="hover:text-cyan-400 transition-colors">Chính sách bảo mật thông tin</Link></li>
              <li><Link to="/info/quy-dinh-thanh-toan" className="hover:text-cyan-400 transition-colors">Quy định và hình thức thanh toán</Link></li>
            </ul>
          </div>

          {/* Column 3: Hỗ trợ khách hàng */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm tracking-wide">
              HỖ TRỢ KHÁCH HÀNG
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><Link to="/info/huong-dan-mua-hang" className="hover:text-cyan-400 transition-colors">Hướng dẫn mua hàng online</Link></li>
              <li><Link to="/info/huong-dan-tra-gop" className="hover:text-cyan-400 transition-colors">Hướng dẫn trả góp lãi suất 0%</Link></li>
              <li><Link to="/info/tra-cuu-hoa-don" className="hover:text-cyan-400 transition-colors">Tra cứu hóa đơn điện tử</Link></li>
              <li><Link to="/info/tra-cuu-bao-hanh" className="hover:text-cyan-400 transition-colors">Tra cứu tiến độ bảo hành</Link></li>
              <li><Link to="/info/gop-y-khieu-nai" className="hover:text-cyan-400 transition-colors">Góp ý & Khiếu nại dịch vụ</Link></li>
            </ul>
          </div>

          {/* Column 4: Phương thức thanh toán & Chứng nhận */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm tracking-wide">
              PHƯƠNG THỨC THANH TOÁN
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {['VietQR', 'MoMo', 'COD', 'VISA', 'Mastercard', 'Napas 247'].map((method, idx) => (
                <div key={idx} className="bg-gray-800 border border-gray-700 rounded-lg p-2 text-center text-[10px] font-bold text-gray-300">
                  {method}
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-1">
              <h4 className="text-white font-bold text-xs">CHỨNG NHẬN CHÍNH HÃNG</h4>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Đại lý ủy quyền chính thức</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── COPYRIGHT ── */}
      <div className="border-t border-gray-800/80 py-4 px-4 text-center text-xs text-gray-500">
        <p>© 2026 MobileStore - Nền tảng Thương mại Điện tử Bán điện thoại. All rights reserved.</p>
      </div>

    </footer>
  );
}
