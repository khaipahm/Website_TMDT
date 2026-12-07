import { useSearchParams, Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2, XCircle, Clock, ShoppingBag, Home, ArrowRight
} from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const payment = location.state?.payment;
  const status = searchParams.get('status'); // 'success' | 'failed' | 'pending'
  const orderId = searchParams.get('orderId');
  const vnpCode = searchParams.get('vnp_ResponseCode'); // VNPay specific

  // Determine final status
  const isSuccess = status === 'success' || vnpCode === '00';
  const isFailed = status === 'failed' || (vnpCode && vnpCode !== '00');
  const isPending = !isSuccess && !isFailed;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex items-center justify-center px-4 relative overflow-hidden">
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
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-8 text-center shadow-2xl">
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
                  <p className="text-lg font-bold text-cyan-400">{orderId}</p>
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

          {/* PENDING */}
          {isPending && (
            <>
              <div className="flex justify-center mb-5">
                <Clock size={72} className="text-yellow-400 animate-pulse" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Đang xử lý thanh toán...</h1>
              <p className="text-gray-400 mb-6">
                Chúng tôi đang xác nhận thanh toán của bạn. Vui lòng không đóng trang.
              </p>

              <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3 mb-6 text-sm text-yellow-400">
                ⏳ Quá trình xác nhận có thể mất vài phút. Chúng tôi sẽ thông báo cho bạn sớm.
              </div>

              {orderId && (
                <div className="bg-[#0d1117] rounded-xl p-4 mb-6 border border-gray-700">
                  <p className="text-sm text-gray-500 mb-1">Mã đơn hàng</p>
                  <p className="text-lg font-bold text-cyan-400">{orderId}</p>
                </div>
              )}

              {payment?.type === 'qr' && (
                <div className="bg-[#0d1117] rounded-xl p-4 mb-6 border border-cyan-500/20 text-left">
                  <p className="text-sm font-semibold text-cyan-400 mb-3">Thông tin chuyển khoản</p>
                  {payment.qrImageUrl && (
                    <div className="bg-white rounded-lg p-2 w-48 h-48 mx-auto mb-4">
                      <img src={payment.qrImageUrl} alt="Mã QR thanh toán" className="w-full h-full object-contain" />
                    </div>
                  )}
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Ngân hàng</dt>
                      <dd className="text-white text-right">{payment.bankName}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Số tài khoản</dt>
                      <dd className="text-white text-right">{payment.bankAccount}</dd>
                    </div>
                    {payment.accountName && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-gray-500">Chủ tài khoản</dt>
                        <dd className="text-white text-right">{payment.accountName}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Số tiền</dt>
                      <dd className="text-cyan-400 font-semibold text-right">{formatCurrency(Number(payment.amount))}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Nội dung</dt>
                      <dd className="text-white font-mono text-right">{payment.transferContent}</dd>
                    </div>
                  </dl>
                  <p className="text-xs text-yellow-400 mt-4">
                    Vui lòng chuyển khoản đúng số tiền và nội dung để hệ thống tự xác nhận.
                  </p>
                </div>
              )}

              <Link
                to="/my-orders"
                className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl transition-all"
              >
                <ShoppingBag size={18} />
                Kiểm tra đơn hàng
              </Link>
            </>
          )}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-600 mt-4">
          Cần hỗ trợ? Liên hệ{' '}
          <a href="tel:1800xxxx" className="text-cyan-600 hover:underline">
            1800-MOBILE
          </a>
        </p>
      </div>
    </div>
  );
}
