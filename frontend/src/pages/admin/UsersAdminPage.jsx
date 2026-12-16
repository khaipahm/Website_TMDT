import { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  UserCheck,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { useAuthStore } from '../../store/useAuthStore';
import {
  getAdminUsersApi,
  createAdminUserApi,
  updateAdminUserApi,
  deleteAdminUserApi,
} from '../../api/admin.api';

const ROLE_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'ADMIN', label: 'Quản trị viên (ADMIN)' },
  { key: 'CUSTOMER', label: 'Khách hàng (CUSTOMER)' },
];

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  role: 'CUSTOMER',
  password: '',
};

const PAGE_SIZE = 8;

export default function UsersAdminPage() {
  const currentUser = useAuthStore((s) => s.user);

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalAll: 0,
    totalAdmins: 0,
    totalCustomers: 0,
  });
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [roleTab, setRoleTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionAlert, setActionAlert] = useState({ type: '', text: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAdminUsersApi({
        page,
        limit: PAGE_SIZE,
        ...(roleTab !== 'ALL' && { role: roleTab }),
        ...(search.trim() && { search: search.trim() }),
      });
      const data = res.data?.data;
      setUsers(data?.users || []);
      setStats(data?.stats || { totalAll: 0, totalAdmins: 0, totalCustomers: 0 });
      setPagination(data?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      console.error('Lỗi tải danh sách tài khoản:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleTab, search]);

  const showNotice = (type, text) => {
    setActionAlert({ type, text });
    setTimeout(() => setActionAlert({ type: '', text: '' }), 3500);
  };

  const openAdd = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setErrorMsg('');
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditTarget(u);
    setForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      role: u.role || 'CUSTOMER',
      password: '',
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditTarget(null);
    setErrorMsg('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || (!editTarget && !form.email.trim())) {
      setErrorMsg('Vui lòng nhập đầy đủ họ tên và email.');
      return;
    }
    if (!editTarget && form.password.length < 6) {
      setErrorMsg('Mật khẩu tài khoản mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (editTarget && form.password && form.password.length < 6) {
      setErrorMsg('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }

    setSaving(true);
    try {
      if (editTarget) {
        await updateAdminUserApi(editTarget.id, {
          name: form.name.trim(),
          phone: form.phone.trim(),
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        });
        showNotice('success', `Đã cập nhật tài khoản ${form.name}`);
      } else {
        await createAdminUserApi({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          role: form.role,
          password: form.password,
        });
        showNotice('success', `Đã tạo tài khoản ${form.email}`);
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Lưu tài khoản thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickRoleChange = async (u, nextRole) => {
    if (u.role === nextRole) return;
    try {
      await updateAdminUserApi(u.id, { role: nextRole });
      showNotice('success', `Đã đổi vai trò của ${u.name} sang ${nextRole}`);
      fetchUsers();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Không thể đổi vai trò.');
    }
  };

  const handleDelete = async (u) => {
    try {
      await deleteAdminUserApi(u.id);
      setConfirmDelete(null);
      showNotice('success', `Đã xoá tài khoản ${u.email}`);
      fetchUsers();
    } catch (err) {
      setConfirmDelete(null);
      showNotice('error', err.response?.data?.message || 'Không thể xoá tài khoản.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Users className="w-5 h-5 text-cyan-400" />
          <h1 className="text-xl font-bold text-white">Quản trị tài khoản</h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-semibold rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Thêm tài khoản
        </button>
      </div>

      {/* Stat summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Tổng tài khoản</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.totalAll}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Quản trị viên (ADMIN)</p>
            <p className="text-2xl font-bold text-purple-400 mt-1">{stats.totalAdmins}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Khách hàng (CUSTOMER)</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{stats.totalCustomers}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-green-500/15 text-green-400 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Action notice */}
      {actionAlert.text && (
        <div
          className={`px-4 py-2.5 rounded-xl text-sm border ${
            actionAlert.type === 'success'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          {actionAlert.text}
        </div>
      )}

      {/* Filter tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {ROLE_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setRoleTab(t.key);
                setPage(1);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                roleTab === t.key
                  ? 'bg-cyan-500 text-black font-semibold'
                  : 'bg-[#111827] border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm tên, email hoặc SĐT..."
            className="w-full bg-[#111827] border border-gray-700 text-white placeholder-gray-500 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-800 bg-black/20">
                <th className="px-4 py-3 font-medium">Tài khoản</th>
                <th className="px-4 py-3 font-medium">Số điện thoại</th>
                <th className="px-4 py-3 font-medium">Vai trò</th>
                <th className="px-4 py-3 font-medium text-center">Đơn hàng</th>
                <th className="px-4 py-3 font-medium text-right">Tổng chi tiêu</th>
                <th className="px-4 py-3 font-medium">Ngày tạo</th>
                <th className="px-4 py-3 font-medium text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                    Không tìm thấy tài khoản nào
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  const initials = (u.name || 'U')
                    .split(' ')
                    .map((w) => w[0])
                    .slice(-2)
                    .join('')
                    .toUpperCase();

                  return (
                    <tr
                      key={u.id}
                      className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                              u.role === 'ADMIN'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                                : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                            }`}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="text-gray-100 font-medium flex items-center gap-1.5">
                              <span className="truncate max-w-[180px]">{u.name}</span>
                              {isSelf && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-semibold">
                                  Bạn
                                </span>
                              )}
                            </p>
                            <p className="text-gray-500 text-xs truncate max-w-[200px]">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-300 font-mono text-xs">
                        {u.phone || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleQuickRoleChange(u, e.target.value)}
                          title={isSelf ? 'Không thể đổi vai trò của chính mình' : 'Đổi vai trò'}
                          className={`text-xs font-semibold rounded-lg px-2.5 py-1 border focus:outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                              : 'bg-green-500/15 border-green-500/40 text-green-300'
                          }`}
                        >
                          <option value="CUSTOMER" className="bg-[#111827] text-white">
                            CUSTOMER
                          </option>
                          <option value="ADMIN" className="bg-[#111827] text-white">
                            ADMIN
                          </option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-center text-gray-300">
                        {u._count?.orders ?? 0}
                      </td>
                      <td className="px-4 py-3 text-right text-cyan-400 font-semibold whitespace-nowrap">
                        {formatCurrency(u.totalSpent || 0)}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-4 py-3">
                        {confirmDelete === u.id ? (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleDelete(u)}
                              className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded text-xs"
                            >
                              <Check className="w-3 h-3" /> Xác nhận
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="flex items-center gap-1 px-2 py-1 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded text-xs"
                            >
                              <X className="w-3 h-3" /> Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEdit(u)}
                              className="p-1.5 text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded transition-colors"
                              title="Chỉnh sửa / Đổi mật khẩu"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              disabled={isSelf}
                              onClick={() => setConfirmDelete(u.id)}
                              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                              title={isSelf ? 'Không thể xoá chính mình' : 'Xoá tài khoản'}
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

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-gray-500 text-sm">
            {pagination.total} tài khoản · Trang {page}/{pagination.totalPages}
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

      {/* Modal thêm / sửa tài khoản */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={closeModal}
          />
          <form
            onSubmit={handleSave}
            className="relative bg-[#111827] border border-gray-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold text-base">
                {editTarget ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
              </h2>
              <button
                type="button"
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
                  Họ và tên <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="VD: Nguyễn Văn A"
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1.5">
                  Email <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  disabled={!!editTarget}
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="user@mobilestore.com"
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 text-sm mb-1.5">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="0901234567"
                    className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1.5">
                    Vai trò
                  </label>
                  <select
                    value={form.role}
                    disabled={editTarget && currentUser?.id === editTarget.id}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  {editTarget
                    ? 'Đặt lại mật khẩu mới (bỏ trống nếu giữ nguyên)'
                    : 'Mật khẩu *'}
                </label>
                <input
                  type="password"
                  required={!editTarget}
                  minLength={editTarget ? undefined : 6}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder={editTarget ? 'Nhập để đổi mật khẩu...' : 'Tối thiểu 6 ký tự'}
                  className="w-full bg-[#0b0f19] border border-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-800">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-lg transition-colors"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
