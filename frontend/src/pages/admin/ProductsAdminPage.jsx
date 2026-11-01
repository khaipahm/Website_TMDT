import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, Package, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

/* ─── Mock data ───────────────────────────────────────────────── */
const INITIAL_PRODUCTS = [
  { id: 1,  name: 'iPhone 15 Pro Max 256GB', brand: 'Apple',   category: 'Flagship',    price: 29490000, stock: 42,  status: 'active',   variants: 3, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=60' },
  { id: 2,  name: 'Samsung S24 Ultra 512GB', brand: 'Samsung', category: 'Flagship',    price: 31990000, stock: 18,  status: 'active',   variants: 4, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=60' },
  { id: 3,  name: 'Xiaomi 14 Ultra 256GB',   brand: 'Xiaomi',  category: 'Flagship',    price: 26990000, stock: 25,  status: 'active',   variants: 2, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60'  },
  { id: 4,  name: 'OPPO Find X7 Ultra',      brand: 'OPPO',    category: 'Flagship',    price: 24990000, stock: 10,  status: 'active',   variants: 2, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=60' },
  { id: 5,  name: 'iPhone 15 128GB',         brand: 'Apple',   category: 'Mid-range',   price: 19490000, stock: 67,  status: 'active',   variants: 5, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=60' },
  { id: 6,  name: 'Samsung A55 5G 128GB',    brand: 'Samsung', category: 'Mid-range',   price:  9490000, stock: 84,  status: 'active',   variants: 3, image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=60' },
  { id: 7,  name: 'Redmi Note 13 Pro 256GB', brand: 'Xiaomi',  category: 'Budget',      price:  6990000, stock:  5,  status: 'inactive', variants: 2, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60'  },
  { id: 8,  name: 'OPPO Reno 11 5G 256GB',   brand: 'OPPO',    category: 'Mid-range',   price: 11990000, stock:  0,  status: 'inactive', variants: 2, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=60' },
];

const EMPTY_FORM = { name: '', brand: '', category: '', description: '', price: '' };
const PAGE_SIZE = 5;

/* ─── Component ───────────────────────────────────────────────── */
export default function ProductsAdminPage() {
  const [products, setProducts]       = useState(INITIAL_PRODUCTS);
  const [search, setSearch]           = useState('');
  const [page, setPage]               = useState(1);
  const [showModal, setShowModal]     = useState(false);
  const [editTarget, setEditTarget]   = useState(null);  // null = add, obj = edit
  const [form, setForm]               = useState(EMPTY_FORM);
  const [confirmDelete, setConfirmDelete] = useState(null); // product id

  /* Filtered + paginated */
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* Handlers */
  const openAdd = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };
  const openEdit = p => {
    setEditTarget(p);
    setForm({ name: p.name, brand: p.brand, category: p.category, description: '', price: p.price });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditTarget(null); };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editTarget) {
      // TODO: Kết nối API để lưu sản phẩm
      setProducts(prev => prev.map(p =>
        p.id === editTarget.id
          ? { ...p, name: form.name, brand: form.brand, category: form.category, price: Number(form.price) || p.price }
          : p
      ));
    } else {
      // TODO: Kết nối API để lưu sản phẩm
      setProducts(prev => [...prev, {
        id: Date.now(), name: form.name, brand: form.brand, category: form.category,
        price: Number(form.price) || 0, stock: 0, status: 'active', variants: 0,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60',
      }]);
    }
    closeModal();
  };

  const handleDelete = id => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setConfirmDelete(null);
  };

  const handleSearch = v => { setSearch(v); setPage(1); };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Package className="w-5 h-5 text-cyan-400" />
          <h1 className="text-xl font-bold text-white">Quản lý sản phẩm</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Tìm theo tên sản phẩm..."
          className="w-full bg-[#111827] border border-gray-700 text-white placeholder-gray-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-800 bg-black/20">
                <th className="px-4 py-3 font-medium">Sản phẩm</th>
                <th className="px-4 py-3 font-medium">Brand</th>
                <th className="px-4 py-3 font-medium text-right">Giá</th>
                <th className="px-4 py-3 font-medium text-center">Tồn kho</th>
                <th className="px-4 py-3 font-medium text-center">Variants</th>
                <th className="px-4 py-3 font-medium text-center">Trạng thái</th>
                <th className="px-4 py-3 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500">Không tìm thấy sản phẩm</td>
                </tr>
              )}
              {paginated.map(p => (
                <tr key={p.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                  {/* Image + name */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-800 flex-shrink-0" />
                      <span className="text-gray-200 font-medium leading-snug max-w-[180px] truncate">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{p.brand}</td>
                  <td className="px-4 py-3 text-right text-white font-semibold whitespace-nowrap">{formatCurrency(p.price)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={p.stock === 0 ? 'text-red-400 font-medium' : p.stock <= 10 ? 'text-yellow-400 font-medium' : 'text-gray-300'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-400">{p.variants}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      p.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-gray-700 text-gray-400'
                    }`}>
                      {p.status === 'active' ? 'Hoạt động' : 'Ẩn'}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3">
                    {confirmDelete === p.id ? (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded text-xs transition-colors"
                        >
                          <Check className="w-3 h-3" /> Xác nhận
                        </button>
                        <button
                          onClick={() => setConfirmDelete(null)}
                          className="flex items-center gap-1 px-2 py-1 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded text-xs transition-colors"
                        >
                          <X className="w-3 h-3" /> Hủy
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded transition-colors"
                          title="Sửa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(p.id)}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-gray-500 text-sm">
            {filtered.length} sản phẩm · Trang {page}/{totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                  n === page ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Modal thêm/sửa ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-[#111827] border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold text-base">
                {editTarget ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {[
                { label: 'Tên sản phẩm', key: 'name', placeholder: 'VD: iPhone 15 Pro Max 256GB' },
                { label: 'Brand',         key: 'brand',    placeholder: 'VD: Apple' },
                { label: 'Category',      key: 'category', placeholder: 'VD: Flagship' },
                { label: 'Giá cơ bản (₫)', key: 'price', placeholder: '29490000', type: 'number' },
              ].map(({ label, key, placeholder, type = 'text' }) => (
                <div key={key}>
                  <label className="block text-gray-400 text-sm mb-1.5">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full bg-[#0b0f19] border border-gray-700 text-white placeholder-gray-600 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              ))}
              <div>
                <label className="block text-gray-400 text-sm mb-1.5">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Nhập mô tả sản phẩm..."
                  rows={3}
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white placeholder-gray-600 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-800">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-lg transition-colors"
              >
                Đóng
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-white rounded-lg transition-colors"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
