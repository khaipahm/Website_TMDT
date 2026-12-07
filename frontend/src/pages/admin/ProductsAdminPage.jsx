import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  getProductsApi,
  getBrandsApi,
  getCategoriesApi,
} from '../../api/product.api';
import {
  createProductApi,
  updateProductApi,
  deleteProductApi,
} from '../../api/admin.api';

const EMPTY_FORM = {
  name: '',
  brandId: '',
  categoryId: '',
  description: '',
  price: '',
  stock: '10',
  color: 'Đen',
  ram: '8GB',
  rom: '256GB',
  imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600',
};

const PAGE_SIZE = 6;

export default function ProductsAdminPage() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchCatalog = async () => {
    try {
      const [bRes, cRes] = await Promise.all([getBrandsApi(), getCategoriesApi()]);
      setBrands(bRes.data?.data?.brands || []);
      setCategories(cRes.data?.data?.categories || []);
    } catch (err) {
      console.error('Lỗi tải brands/categories:', err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProductsApi({
        page,
        limit: PAGE_SIZE,
        ...(search.trim() && { keyword: search.trim() }),
      });
      const data = res.data?.data;
      setProducts(data?.products || []);
      setPagination(data?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách sản phẩm:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  const openAdd = () => {
    setEditTarget(null);
    setErrorMsg('');
    setForm({
      ...EMPTY_FORM,
      brandId: brands[0]?.id || '',
      categoryId: categories[0]?.id || '',
    });
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditTarget(p);
    setErrorMsg('');
    setForm({
      ...EMPTY_FORM,
      name: p.name,
      brandId: p.brandId || p.brand?.id || '',
      categoryId: p.categoryId || p.category?.id || '',
      description: p.description || '',
      price: p.variants?.[0]?.price || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditTarget(null);
    setErrorMsg('');
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.brandId || !form.categoryId) {
      setErrorMsg('Vui lòng nhập tên sản phẩm, thương hiệu và danh mục.');
      return;
    }

    setSaving(true);
    setErrorMsg('');
    try {
      if (editTarget) {
        await updateProductApi(editTarget.id, {
          name: form.name.trim(),
          brandId: Number(form.brandId),
          categoryId: Number(form.categoryId),
          description: form.description,
        });
      } else {
        await createProductApi({
          name: form.name.trim(),
          brandId: Number(form.brandId),
          categoryId: Number(form.categoryId),
          description: form.description,
          images: form.imageUrl ? [{ url: form.imageUrl, displayOrder: 1 }] : [],
          variants: [
            {
              color: form.color || 'Đen',
              colorHex: '#18181b',
              ram: form.ram || '8GB',
              rom: form.rom || '256GB',
              price: Number(form.price) || 10000000,
              stock: Number(form.stock) || 10,
            },
          ],
        });
      }
      closeModal();
      fetchProducts();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Lưu sản phẩm thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProductApi(id);
      setConfirmDelete(null);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xoá sản phẩm (có thể đã phát sinh đơn hàng).');
      setConfirmDelete(null);
    }
  };

  const handleSearch = (v) => {
    setSearch(v);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Package className="w-5 h-5 text-cyan-400" />
          <h1 className="text-xl font-bold text-white">Quản lý sản phẩm</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Tìm theo tên sản phẩm..."
          className="w-full bg-[#111827] border border-gray-700 text-white placeholder-gray-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
        />
      </div>

      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-800 bg-black/20">
                <th className="px-4 py-3 font-medium">Sản phẩm</th>
                <th className="px-4 py-3 font-medium">Brand</th>
                <th className="px-4 py-3 font-medium text-right">Giá từ</th>
                <th className="px-4 py-3 font-medium text-center">Tồn kho</th>
                <th className="px-4 py-3 font-medium text-center">Variants</th>
                <th className="px-4 py-3 font-medium text-center">Trạng thái</th>
                <th className="px-4 py-3 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                    Không tìm thấy sản phẩm
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const totalStock = (p.variants || []).reduce(
                    (s, v) => s + (v.stock || 0),
                    0
                  );
                  const minPrice = p.variants?.[0]
                    ? Number(p.variants[0].price)
                    : 0;
                  const img =
                    p.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=60';

                  return (
                    <tr
                      key={p.id}
                      className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover bg-gray-800 flex-shrink-0"
                          />
                          <div>
                            <span className="text-gray-200 font-medium leading-snug block max-w-[200px] truncate">
                              {p.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {p.category?.name}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400">{p.brand?.name}</td>
                      <td className="px-4 py-3 text-right text-white font-semibold whitespace-nowrap">
                        {formatCurrency(minPrice)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={
                            totalStock === 0
                              ? 'text-red-400 font-medium'
                              : totalStock <= 10
                              ? 'text-yellow-400 font-medium'
                              : 'text-gray-300'
                          }
                        >
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-400">
                        {p.variants?.length || 0}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            totalStock > 0
                              ? 'bg-green-500/15 text-green-400'
                              : 'bg-red-500/15 text-red-400'
                          }`}
                        >
                          {totalStock > 0 ? 'Còn hàng' : 'Hết hàng'}
                        </span>
                      </td>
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-gray-500 text-sm">
            {pagination.total} sản phẩm · Trang {page}/{pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                  n === page
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal thêm/sửa */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="relative bg-[#111827] border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold text-base">
                {editTarget ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {errorMsg && (
                <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <div>
                <label className="block text-gray-400 text-sm mb-1.5">
                  Tên sản phẩm
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="VD: iPhone 16 Pro Max"
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 text-sm mb-1.5">
                    Thương hiệu
                  </label>
                  <select
                    value={form.brandId}
                    onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}
                    className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm mb-1.5">
                    Danh mục
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!editTarget && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5">
                        Giá bán (₫)
                      </label>
                      <input
                        type="number"
                        value={form.price}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, price: e.target.value }))
                        }
                        placeholder="29490000"
                        className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5">
                        Số lượng tồn kho
                      </label>
                      <input
                        type="number"
                        value={form.stock}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, stock: e.target.value }))
                        }
                        className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5">Màu</label>
                      <input
                        type="text"
                        value={form.color}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, color: e.target.value }))
                        }
                        className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5">RAM</label>
                      <input
                        type="text"
                        value={form.ram}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, ram: e.target.value }))
                        }
                        className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5">ROM</label>
                      <input
                        type="text"
                        value={form.rom}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, rom: e.target.value }))
                        }
                        className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-1.5">
                      URL ảnh sản phẩm
                    </label>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, imageUrl: e.target.value }))
                      }
                      className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-gray-400 text-sm mb-1.5">Mô tả</label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="Nhập mô tả sản phẩm..."
                  rows={3}
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white placeholder-gray-600 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 resize-none"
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
                disabled={saving}
                onClick={handleSave}
                className="px-5 py-2 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
