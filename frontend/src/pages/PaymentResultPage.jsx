import { useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShoppingBag,
  Home,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const payment = location.state?.payment;
  const status = searchParams.get('status'); // 'success' | 'failed' | 'pending'
  const orderId = searchParams.get('orderId');
  const method = searchParams.get('method') || payment?.gateway || 'sepay';
  const vnpCode = searchParams.get('vnp_ResponseCode');

  const [copiedField, setCopiedField] = useState('');

  // Determine final status
  const isSuccess = status === 'success' || vnpCode === '00';
  const isFailed = status === 'failed' || (vnpCode && vnpCode !== '00');
  const isPending = !isSuccess && !isFailed;
  const isMomo = method === 'momo';

  const qrInfo = isMomo
    ? {
        title: 'Thông tin thanh toán Ví MoMo',
        bankLabel: 'Ví điện tử',
        bankName: payment?.bankName || 'Ví điện tử MoMo',
        branchLabel: 'Hình thức',
        bankBranch: payment?.bankBranch || 'Quét mã QR MoMo / VietQR Napas 247',
        accountLabel: 'Số ví MoMo',
        bankAccount: payment?.bankAccount || '*******507',
        accountName: payment?.accountName || 'PHAM VAN KHAI',
        amount: payment?.amount,
        transferContent:
          payment?.transferContent || (orderId ? `MOBILESTORE${orderId}` : 'MOBILESTORE'),
        staticQrImageUrl: payment?.staticQrImageUrl || '/images/momo-qr.jpg',
        accentCls: 'text-pink-400',
        borderCls: 'border-pink-500/30',
      }
    : {
        title: 'Thông tin chuyển khoản ngân hàng',
        bankLabel: 'Ngân hàng',
        bankName: payment?.bankName || 'VietinBank',
        branchLabel: 'Chi nhánh',
        bankBranch: payment?.bankBranch || 'CN DONG HAI PHONG - PGD DO SON',
        accountLabel: 'Số tài khoản',
        bankAccount: payment?.bankAccount || '105879669225',
        accountName: payment?.accountName || 'PHAM VAN KHAI',
        amount: payment?.amount,
        transferContent:
          payment?.transferContent || (orderId ? `MOBILESTORE${orderId}` : 'MOBILESTORE'),
        staticQrImageUrl: payment?.staticQrImageUrl || '/images/vietqr-bank.jpg',
        accentCls: 'text-cyan-400',
        borderCls: 'border-cyan-500/30',
      };

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Background glow effect */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          isSuccess
            ? 'bg-[radial-gradient(ellipse_at_center,_rgba(34,197,94,0.07)_0%,_transparent_70%)]'
            : isFailed
            ? 'bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.07)_0%,_transparent_70%)]'
            : 'bg-[radial-gradient(ellipse_at_center,_rgba(234,179,8,0.07)_0%,_transparent_70%)]'
        }`}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 sm:p-8 text-center shadow-2xl">
          {/* SUCCESS */}
          {isSuccess && (
            <>
              <div className="flex justify-center mb-5">
                <CheckCircle2 size={72} className="text-green-400 animate-bounce" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Đặt hàng thành công!</h1>
              <p className="text-gray-400 mb-6">
                Cảm ơn bạn đã mua hàng tại{' '}
                <span className="text-cyan-400 font-semibold">MobileStore</span>
              </p>

              {orderId && (
                <div className="bg-[#0d1117] rounded-xl p-4 mb-6 border border-gray-700">
                  <p className="text-sm text-gray-500 mb-1">Mã đơn hàng</p>
                  <p className="text-lg font-bold text-cyan-400">
                    ORD-{String(orderId).padStart(4, '0')}
                  </p>
                </div>
              )}

              <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-3 mb-6 text-sm text-green-400">
                📦 Chúng tôi sẽ xử lý và giao hàng cho bạn sớm nhất có thể.
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  to="/my-orders"
                  className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl transition-all"
                >
                  <ShoppingBag size={18} />
                  Xem đơn hàng
                </Link>
                <Link
                  to="/"
                  className="flex items-center justify-center gap-2 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white font-medium py-3 rounded-xl transition-all"
                >
                  <Home size={18} />
                  Tiếp tục mua sắm
                </Link>
              </div>
            </>
          )}

          {/* FAILED */}
          {isFailed && (
            <>
              <div className="flex justify-center mb-5">
                <XCircle size={72} className="text-red-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Thanh toán thất bại</h1>
              <p className="text-gray-400 mb-6">
                Giao dịch không thành công. Vui lòng thử lại hoặc chọn phương thức khác.
              </p>

              {vnpCode && (
                <div className="bg-[#0d1117] rounded-xl p-3 mb-6 border border-red-500/20 text-sm text-gray-500">
                  Mã lỗi: <span className="text-red-400 font-mono">{vnpCode}</span>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Link
                  to="/checkout"
                  className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl transition-all"
                >
                  <ArrowRight size={18} />
                  Thử lại
                </Link>
                <Link
                  to="/"
                  className="flex items-center justify-center gap-2 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white font-medium py-3 rounded-xl transition-all"
                >
                  <Home size={18} />
                  Về trang chủ
                </Link>
              </div>
            </>
          )}

          {/* PENDING / CHUYỂN KHOẢN VIETQR */}
          {isPending && (
            <>
              <div className="flex justify-center mb-4">
                <Clock size={56} className="text-cyan-400 animate-pulse" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">
                Quét mã QR để chuyển khoản
              </h1>
              <p className="text-gray-400 text-sm mb-5">
                Đơn hàng đã được tạo. Vui lòng quét mã QR bên dưới để hoàn tất thanh toán.
              </p>

              {orderId && (
                <div className="bg-[#0d1117] rounded-xl p-3 mb-4 border border-gray-700 flex items-center justify-between">
                  <span className="text-xs text-gray-500">Mã đơn hàng</span>
                  <span className="text-base font-bold text-cyan-400 font-mono">
                    ORD-{String(orderId).padStart(4, '0')}
                  </span>
                </div>
              )}

              <div className={`bg-[#0d1117] rounded-xl p-4 mb-6 border ${qrInfo.borderCls} text-left`}>
                <p className={`text-sm font-semibold ${qrInfo.accentCls} mb-3 text-center`}>
                  {qrInfo.title}
                </p>

                <div className="bg-white rounded-xl p-1.5 w-60 mx-auto mb-4 shadow-lg overflow-hidden">
                  <img
                    src={qrInfo.staticQrImageUrl}
                    alt={`Mã QR ${qrInfo.bankName} - ${qrInfo.accountName}`}
                    className="w-full h-auto rounded-lg object-contain"
                  />
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">{qrInfo.bankLabel}</dt>
                    <dd className="text-white font-medium text-right">
                      {qrInfo.bankName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">{qrInfo.branchLabel}</dt>
                    <dd className="text-gray-300 text-xs text-right">
                      {qrInfo.bankBranch}
                    </dd>
                  </div>
                  <div className="flex justify-between items-center gap-3">
                    <dt className="text-gray-500">{qrInfo.accountLabel}</dt>
                    <dd className="flex items-center gap-2 text-white font-mono font-bold">
                      <span>{qrInfo.bankAccount}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('account', qrInfo.bankAccount)}
                        className="text-cyan-400 hover:text-cyan-300"
                        title="Sao chép"
                      >
                        {copiedField === 'account' ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Chủ tài khoản</dt>
                    <dd className="text-white font-semibold text-right">
                      {qrInfo.accountName}
                    </dd>
                  </div>
                  {qrInfo.amount && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Số tiền</dt>
                      <dd className="text-cyan-400 font-bold text-right">
                        {formatCurrency(Number(qrInfo.amount))}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between items-center gap-3 pt-1 border-t border-gray-800">
                    <dt className="text-gray-500">Nội dung CK</dt>
                    <dd className="flex items-center gap-2 text-yellow-300 font-mono font-bold">
                      <span>{qrInfo.transferContent}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('content', qrInfo.transferContent)}
                        className="text-cyan-400 hover:text-cyan-300"
                        title="Sao chép nội dung"
                      >
                        {copiedField === 'content' ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-yellow-400 mt-4 text-center">
                  ⚠️ Vui lòng nhập đúng nội dung chuyển khoản để hệ thống đối soát nhanh nhất.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  to="/my-orders"
                  className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl transition-all"
                >
                  <ShoppingBag size={18} />
                  Kiểm tra đơn hàng
                </Link>
                <Link
                  to="/"
                  className="flex items-center justify-center gap-2 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white font-medium py-3 rounded-xl transition-all"
                >
                  <Home size={18} />
                  Về trang chủ
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-600 mt-4">
          Cần hỗ trợ? Liên hệ{' '}
          <a href="tel:18006868" className="text-cyan-600 hover:underline">
            1800.6868
          </a>
        </p>
      </div>
    </div>
  );
}
