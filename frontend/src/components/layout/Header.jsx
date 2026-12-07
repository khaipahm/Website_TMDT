import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  ShoppingCart, 
  PhoneCall, 
  User, 
  ChevronDown, 
  Smartphone, 
  Watch, 
  Headphones, 
  Cable, 
  Flame, 
  Newspaper, 
  MapPin, 
  Menu, 
  X,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Header() {
  const [searchCategory, setSearchCategory] = useState('Tất cả danh mục');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const cartItemsCount = useCartStore((state) => state.getTotalCount());
  const cartTotalPrice = useCartStore((state) => state.getTotalPrice());
  const openCart = useCartStore((state) => state.openCart);
  const clearCart = useCartStore((state) => state.clearCart);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchKeyword.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    clearCart(false);
    setUserMenuOpen(false);
    navigate('/');
  };

  const navItems = [
    { label: 'ĐIỆN THOẠI', icon: Smartphone, to: '/products?category=dien-thoai', hot: false },
    { label: 'SMARTWATCH', icon: Watch, to: '/products?category=smartwatch', hot: false },
    { label: 'TAI NGHE & ÂM THANH', icon: Headphones, to: '/products?category=tai-nghe', hot: false },
    { label: 'PHỤ KIỆN', icon: Cable, to: '/products?category=phu-kien', hot: false },
    { label: 'KHUYẾN MÃI HOT', icon: Flame, to: '/products?sale=true', hot: true },
    { label: 'BLOG CÔNG NGHỆ', icon: Newspaper, to: '/products', hot: false },
    { label: 'HỆ THỐNG CỬA HÀNG', icon: MapPin, to: '/', hot: false },
  ];

  return (
    <header className="sticky top-0 z-40 w-full shadow-lg">
      {/* ── TOP BAR ── */}
      <div className="bg-[#0b0f19] text-gray-300 text-xs py-1.5 px-4 border-b border-gray-800">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Cam kết 100% chính hãng - Đổi mới trong 30 ngày
            </span>
            <span className="hidden md:inline text-gray-500">|</span>
            <span className="hidden md:inline text-gray-400">
              Giao hàng hỏa tốc trong 2 giờ
            </span>
          </div>

          <div className="flex items-center gap-5 text-gray-300">
            <a href="#footer" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
              <MapPin className="w-3 h-3 text-cyan-400" />
              Hệ thống 28 cửa hàng
            </a>
            <span className="text-gray-700">|</span>
            <a href="#blog" className="hover:text-cyan-400 transition-colors">
              Tin công nghệ
            </a>
            <span className="text-gray-700">|</span>
            <span className="text-gray-300 font-semibold flex items-center gap-1">
              Hotline: <strong className="text-cyan-400">1800.6868</strong> (Miễn phí)
            </span>
          </div>
        </div>
      </div>

      {/* ── MAIN HEADER ── */}
      <div className="bg-[#111827] text-white px-4 py-3.5 border-b border-gray-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8">
          
          {/* LOGO */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-cyan-500 to-blue-500 p-0.5 shadow-md cyan-glow-sm">
                <div className="w-full h-full bg-[#111827] rounded-[10px] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                  MOBILE<span className="text-cyan-400">STORE</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest text-cyan-400/80 font-medium -mt-1">
                  Công Nghệ Đỉnh Cao
                </span>
              </div>
            </Link>
          </div>

          {/* SEARCH BAR */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <form onSubmit={handleSearch} className="flex items-center bg-[#1e293b] rounded-lg border border-gray-700/80 focus-within:border-cyan-500 focus-within:ring-1 focus-within:ring-cyan-500 overflow-hidden shadow-inner transition-all">
              
              {/* Category Selector */}
              <div className="relative border-r border-gray-700/80">
                <select 
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="bg-transparent text-gray-300 text-xs font-medium py-2.5 pl-3 pr-7 appearance-none cursor-pointer focus:outline-none hover:text-white"
                >
                  <option value="Tất cả danh mục" className="bg-[#1e293b]">Tất cả danh mục</option>
                  <option value="Điện thoại" className="bg-[#1e293b]">Điện thoại</option>
                  <option value="Đồng hồ" className="bg-[#1e293b]">Đồng hồ</option>
                  <option value="Tai nghe" className="bg-[#1e293b]">Tai nghe</option>
                  <option value="Phụ kiện" className="bg-[#1e293b]">Phụ kiện</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Input */}
              <input 
                type="text" 
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Bạn tìm iPhone 15, Galaxy S24, Xiaomi 14..."
                className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-400 focus:outline-none"
              />

              {/* Search Button */}
              <button 
                type="submit" 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-5 py-2.5 flex items-center justify-center transition-all cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* ACTION BUTTONS (HOTLINE, USER, CART) */}
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* Hotline Box */}
            <div className="hidden xl:flex items-center gap-2.5 pl-2">
              <div className="w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <PhoneCall className="w-4 h-4 animate-pulse" />
              </div>
              <div className="text-left text-xs leading-tight">
                <div className="text-gray-400 text-[11px]">Hotline đặt hàng</div>
                <div className="text-cyan-400 font-bold text-sm">1800.6868</div>
              </div>
            </div>

            {/* User Account */}
            <div className="relative">
              {isAuthenticated ? (
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-left cursor-pointer group hover:text-cyan-400 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden sm:block text-xs leading-tight">
                    <div className="text-gray-400 text-[11px]">Xin chào,</div>
                    <div className="font-semibold text-gray-200 group-hover:text-cyan-300 max-w-[100px] truncate">
                      {user?.name || 'Tài khoản'}
                    </div>
                  </div>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-left cursor-pointer group hover:text-cyan-400 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-300 group-hover:border-cyan-400 group-hover:text-cyan-400 transition-all">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="hidden sm:block text-xs leading-tight">
                    <div className="text-gray-400 text-[11px]">Xin chào,</div>
                    <div className="font-semibold text-gray-200 group-hover:text-cyan-300">Đăng nhập</div>
                  </div>
                </Link>
              )}

              {/* Dropdown user menu */}
              {userMenuOpen && isAuthenticated && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#111827] border border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
                  <Link
                    to="/my-orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-cyan-400 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Đơn hàng của tôi
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 hover:text-cyan-400 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Quản trị Admin
                    </Link>
                  )}
                  <hr className="border-gray-700" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-3 text-sm text-rose-400 hover:bg-gray-800 w-full text-left transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button 
              onClick={openCart}
              className="relative flex items-center gap-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-3 sm:px-4 py-2 rounded-lg font-medium shadow-md cyan-glow-sm transition-all cursor-pointer group"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2.5 bg-rose-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-[#111827]">
                    {cartItemsCount}
                  </span>
                )}
              </div>
              <div className="hidden md:flex flex-col text-left text-xs leading-none">
                <span className="text-[10px] text-cyan-200">Giỏ hàng</span>
                <span className="font-bold text-[13px] mt-0.5">
                  {formatCurrency(cartTotalPrice)}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* MOBILE SEARCH (Visible on small screens) */}
        <div className="mt-3 md:hidden">
          <div className="flex items-center bg-[#1e293b] rounded-lg border border-gray-700 overflow-hidden">
            <input 
              type="text" 
              placeholder="Tìm kiếm điện thoại, phụ kiện..."
              className="flex-1 bg-transparent px-3 py-2 text-sm text-gray-100 placeholder-gray-400 focus:outline-none"
            />
            <button className="bg-cyan-500 text-white px-4 py-2">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── NAVIGATION MENU BAR ── */}
      <nav className="bg-[#0b0f19] border-b border-gray-800 hidden lg:block">
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-center justify-between text-xs font-semibold tracking-wider text-gray-300">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <li key={idx}>
                  <Link 
                    to={item.to}
                    className={`flex items-center gap-2 py-3 px-3 hover:text-cyan-400 hover:bg-white/5 transition-all rounded-md relative ${
                      item.hot ? 'text-rose-400' : ''
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${item.hot ? 'text-rose-400 animate-bounce' : 'text-cyan-400'}`} />
                    <span>{item.label}</span>
                    {item.hot && (
                      <span className="bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full uppercase tracking-tighter">
                        HOT
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* ── MOBILE NAV DRAWER ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#111827] border-b border-gray-800 px-4 py-3 text-sm text-gray-200">
          <div className="flex flex-col gap-2">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link 
                  key={idx}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 hover:text-cyan-400"
                >
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{item.label}</span>
                  {item.hot && (
                    <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      HOT
                    </span>
                  )}
                </Link>
              );
            })}
            <hr className="border-gray-700 my-1" />
            {isAuthenticated ? (
              <>
                <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 hover:text-cyan-400">
                  <ShoppingCart className="w-4 h-4 text-cyan-400" />
                  <span>Đơn hàng của tôi</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 text-rose-400 w-full">
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 hover:text-cyan-400">
                <User className="w-4 h-4 text-cyan-400" />
                <span>Đăng nhập / Đăng ký</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
