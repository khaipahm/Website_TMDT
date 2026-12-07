import React, { useState, useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  ChevronRight,
  Search,
  CheckCircle2,
  Send,
  PhoneCall,
  Mail,
  FileText,
  Wrench,
  MessageSquare,
} from 'lucide-react';
import { INFO_GROUPS, ALL_INFO_ITEMS } from '../data/infoPages';
import { useAuthStore } from '../store/useAuthStore';

export default function InfoPage() {
  const { slug } = useParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const currentItem = ALL_INFO_ITEMS.find((item) => item.slug === slug);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);

  const [feedback, setFeedback] = useState({ name: '', phone: '', topic: 'Chất lượng sản phẩm', content: '' });
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLookupCode('');
    setLookupResult(null);
    setFeedbackSent(false);
  }, [slug]);

  if (!slug) {
    return <Navigate to={`/info/${ALL_INFO_ITEMS[0].slug}`} replace />;
  }

  if (!currentItem) {
    return <Navigate to={`/info/${ALL_INFO_ITEMS[0].slug}`} replace />;
  }

  const handleLookup = (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    if (currentItem.interactiveType === 'invoice') {
      setLookupResult({
        code: lookupCode.trim().toUpperCase(),
        status: 'Đã phát hành hóa đơn VAT điện tử',
        detail:
          'Để tải bản PDF hóa đơn đầy đủ theo đúng tài khoản đặt mua, vui lòng đăng nhập và xem tại mục Đơn hàng của tôi.',
      });
    } else {
      setLookupResult({
        code: lookupCode.trim().toUpperCase(),
        status: 'Đã tiếp nhận — Đang kiểm tra kỹ thuật',
        detail:
          'Bộ phận kỹ thuật MobileStore đang xử lý thiết bị. Thời gian dự kiến hoàn tất: 2 – 3 ngày làm việc. Cần gấp vui lòng gọi 1800.6868.',
      });
    }
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedback.name.trim() || !feedback.content.trim()) return;
    setFeedbackSent(true);
    setFeedback({ name: '', phone: '', topic: 'Chất lượng sản phẩm', content: '' });
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-400 mb-6 flex-wrap">
          <Link to="/" className="hover:text-cyan-400 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-200 font-medium">{currentItem.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-[#111827] border border-gray-800 rounded-2xl p-4 space-y-5 lg:sticky lg:top-24">
            {INFO_GROUPS.map((group) => (
              <div key={group.groupTitle}>
                <h3 className="text-xs font-black tracking-wider text-cyan-400 uppercase px-3 mb-2">
                  {group.groupTitle}
                </h3>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const active = item.slug === currentItem.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          to={`/info/${item.slug}`}
                          className={`block px-3 py-2 rounded-xl text-xs sm:text-sm transition-all ${
                            active
                              ? 'bg-cyan-500/15 text-cyan-400 font-semibold border border-cyan-500/30'
                              : 'text-gray-400 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-8 xl:col-span-9 bg-[#111827] border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="border-b border-gray-800 pb-5 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{currentItem.updatedAt}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {currentItem.title}
              </h1>
              <p className="text-sm text-gray-400">{currentItem.subtitle}</p>
            </div>

            {/* Sections */}
            <div className="space-y-6">
              {currentItem.sections.map((sec) => (
                <div
                  key={sec.heading}
                  className="bg-[#0d1117] border border-gray-800/80 rounded-xl p-5 space-y-3"
                >
                  <h2 className="text-base sm:text-lg font-bold text-cyan-300">
                    {sec.heading}
                  </h2>
                  <ul className="space-y-2.5">
                    {sec.points.map((pt, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-gray-300 leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Interactive section: Invoice / Warranty Lookup */}
            {(currentItem.interactiveType === 'invoice' ||
              currentItem.interactiveType === 'warranty') && (
              <div className="bg-[#0d1117] border border-cyan-500/30 rounded-xl p-5 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                  {currentItem.interactiveType === 'invoice' ? (
                    <FileText className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <Wrench className="w-4 h-4 text-cyan-400" />
                  )}
                  {currentItem.interactiveType === 'invoice'
                    ? 'Tra cứu nhanh hóa đơn điện tử'
                    : 'Tra cứu nhanh tiến độ bảo hành'}
                </h3>
                <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={lookupCode}
                      onChange={(e) => setLookupCode(e.target.value)}
                      placeholder={
                        currentItem.interactiveType === 'invoice'
                          ? 'Nhập mã đơn hàng (VD: ORD-0001)...'
                          : 'Nhập mã phiếu BH hoặc SĐT / Mã đơn...'
                      }
                      className="w-full bg-[#111827] border border-gray-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition-colors cursor-pointer"
                  >
                    Tra cứu
                  </button>
                </form>

                {lookupResult && (
                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4 space-y-1.5 text-sm">
                    <p className="text-cyan-300 font-bold">
                      Mã tra cứu: {lookupResult.code} — {lookupResult.status}
                    </p>
                    <p className="text-gray-300 text-xs leading-relaxed">
                      {lookupResult.detail}
                    </p>
                    {isAuthenticated && currentItem.interactiveType === 'invoice' && (
                      <Link
                        to="/my-orders"
                        className="inline-block mt-2 text-xs font-bold text-cyan-400 hover:underline"
                      >
                        Đi tới Đơn hàng của tôi →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Interactive section: Feedback & Complaint form */}
            {currentItem.interactiveType === 'feedback' && (
              <div className="bg-[#0d1117] border border-cyan-500/30 rounded-xl p-5 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  Gửi góp ý hoặc yêu cầu hỗ trợ trực tuyến
                </h3>

                {feedbackSent ? (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-sm text-green-300 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>
                      Cảm ơn bạn đã gửi phản hồi! Bộ phận CSKH MobileStore sẽ liên hệ lại trong vòng 24 giờ.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={feedback.name}
                        onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                        placeholder="Họ và tên của bạn *"
                        className="bg-[#111827] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                      />
                      <input
                        type="tel"
                        value={feedback.phone}
                        onChange={(e) => setFeedback({ ...feedback, phone: e.target.value })}
                        placeholder="Số điện thoại liên hệ"
                        className="bg-[#111827] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <select
                      value={feedback.topic}
                      onChange={(e) => setFeedback({ ...feedback, topic: e.target.value })}
                      className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Chất lượng sản phẩm">Chất lượng sản phẩm</option>
                      <option value="Giao hàng & Vận chuyển">Giao hàng & Vận chuyển</option>
                      <option value="Bảo hành & Đổi trả">Bảo hành & Đổi trả</option>
                      <option value="Góp ý cải thiện dịch vụ">Góp ý cải thiện dịch vụ</option>
                    </select>
                    <textarea
                      required
                      rows={3}
                      value={feedback.content}
                      onChange={(e) => setFeedback({ ...feedback, content: e.target.value })}
                      placeholder="Nhập nội dung góp ý hoặc mã đơn hàng cần hỗ trợ *"
                      className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Gửi phản hồi
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Quick contact bar */}
            <div className="pt-4 border-t border-gray-800 flex flex-wrap items-center justify-between gap-4 text-xs text-gray-400">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-cyan-400" />
                  Hotline miễn phí: <strong className="text-white">1800.6868</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-cyan-400" />
                  support@mobilestore.com
                </span>
              </div>
              <Link to="/products" className="text-cyan-400 font-semibold hover:underline">
                Tiếp tục mua sắm →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
