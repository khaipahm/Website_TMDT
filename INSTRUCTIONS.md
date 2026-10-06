# INSTRUCTIONS.md — Hướng dẫn Phát triển

## 1. Tổng quan dự án (Project Overview)

- **Tên dự án:** MobileStore — Nền tảng Thương mại điện tử Bán điện thoại
- **Mục tiêu:** Xây dựng một website bán điện thoại và phụ kiện hoàn chỉnh, mang lại trải nghiệm mượt mà như một ứng dụng (Single Page Application) nhờ Vite & React. Hệ thống bao gồm trang khách hàng (Storefront) và trang Quản trị (Admin Dashboard).
- **Thời gian thực hiện:** 12 Tuần (3 Tháng)

---

## 2. Đánh giá & Cảnh báo Quan trọng

### 🖥️ Tài nguyên Server
- **Vấn đề:** Nếu deploy lên VPS cấu hình thấp (RAM 1GB–2GB) chạy Docker và PostgreSQL, server rất dễ bị treo do thiếu RAM.
- **Giải pháp bắt buộc:** Tạo thêm SWAP Memory (2GB–4GB) cho VPS. Khuyến khích dùng Database bên ngoài (Supabase, Neon) để giảm tải cho server chính.

### 🖼️ Lưu trữ Hình ảnh
- **Hạn chế:** KHÔNG lưu ảnh sản phẩm trực tiếp trong thư mục backend để tránh phình to dung lượng.
- **Giải pháp:** Sử dụng API của Cloudinary hoặc AWS S3 để lưu trữ và tối ưu hóa hình ảnh.

### 💳 Hệ thống Thanh toán
- **Giải pháp:** Tích hợp môi trường Sandbox của VNPay, MoMo hoặc dùng SePay.
- **Luồng xử lý:** Khách hàng thanh toán → Webhook gọi về Backend → Tự động xác nhận đơn hàng và trừ tồn kho.

### 🔐 Bảo mật Token (Quan trọng)
- Sử dụng mô hình **Access Token + Refresh Token**:
  - **Access Token:** Thời hạn ngắn (15 phút), dùng để xác thực mỗi request.
  - **Refresh Token:** Thời hạn dài (7–30 ngày), lưu trong HTTP-only Cookie để lấy Access Token mới mà không cần đăng nhập lại.
- Tuyệt đối không lưu Access Token trong `localStorage` nếu lo ngại XSS.

### 🛡️ Giới hạn Request (Rate Limiting)
- Dùng `express-rate-limit` để bảo vệ các route nhạy cảm:
  - `/api/auth/login` — tối đa 10 lần/phút/IP
  - `/api/auth/register` — tối đa 5 lần/phút/IP
- Ngăn chặn tấn công brute-force và spam API.

---

## 3. Tech Stack (Công nghệ sử dụng)

### Frontend (React.js + Vite)
| Package | Mục đích |
|---|---|
| `vite` | Công cụ build siêu tốc (Client-Side Rendering) |
| `react` & `react-router-dom` | Thư viện lõi và quản lý điều hướng trang |
| `zustand` | Quản lý State toàn cục (Giỏ hàng, User Auth) |
| `axios` | Gọi API, cấu hình interceptor tự động refresh token |
| `tailwindcss` | CSS framework để dựng giao diện |
| `shadcn/ui` hoặc `antd` | Component UI có sẵn cho Admin Dashboard |
| `recharts` hoặc `chart.js` | Vẽ biểu đồ thống kê |
| `react-hook-form` + `zod` | Validate form phía Client |

### Backend (Node.js + Express)
| Package | Mục đích |
|---|---|
| `express` | Framework RESTful API |
| `prisma` | ORM hiện đại, type-safe giao tiếp với PostgreSQL |
| `jsonwebtoken` & `bcryptjs` | Xác thực và mã hóa mật khẩu |
| `zod` hoặc `joi` | Validate dữ liệu đầu vào |
| `multer` | Xử lý upload file trước khi đẩy lên Cloudinary |
| `express-rate-limit` | Giới hạn số request chống brute-force |
| `helmet` | Thiết lập HTTP security headers |
| `cors` | Cấu hình Cross-Origin Resource Sharing |
| `morgan` | HTTP request logger (chỉ dùng ở development) |

### Cơ sở dữ liệu
- **PostgreSQL** — Quản lý schema bằng Prisma Migrate.

### DevOps
- **Docker & Docker Compose** — Đóng gói và chạy môi trường nhất quán.
- **Nginx** — Reverse proxy và phục vụ file tĩnh Vite.

---

## 4. Thiết kế Cơ sở dữ liệu (15 Bảng)

### Danh sách đầy đủ các bảng

| STT | Tên bảng | Mô tả |
|---|---|---|
| 1 | `User` | Thông tin tài khoản người dùng (role: customer/admin) |
| 2 | `RefreshToken` | Lưu Refresh Token của từng user (hỗ trợ đăng xuất) |
| 3 | `Address` | Địa chỉ giao hàng của người dùng (1 user nhiều địa chỉ) |
| 4 | `Brand` | Hãng điện thoại (Apple, Samsung, Xiaomi...) |
| 5 | `Category` | Danh mục sản phẩm (Điện thoại, Phụ kiện, Tablet...) |
| 6 | `Product` | Thông tin sản phẩm chính (tên, mô tả, brand, category) |
| 7 | `ProductImage` | Ảnh của sản phẩm (URL Cloudinary, thứ tự hiển thị) |
| 8 | `ProductVariant` | Biến thể sản phẩm (màu, RAM, ROM, giá, tồn kho riêng) |
| 9 | `Cart` | Giỏ hàng của người dùng (1 user → 1 cart active) |
| 10 | `CartItem` | Từng sản phẩm trong giỏ hàng (variant + số lượng) |
| 11 | `Order` | Đơn hàng (trạng thái, tổng tiền, địa chỉ giao) |
| 12 | `OrderItem` | Chi tiết từng sản phẩm trong đơn hàng (snapshot giá) |
| 13 | `Payment` | Thông tin thanh toán (cổng, mã giao dịch, trạng thái) |
| 14 | `Review` | Đánh giá sản phẩm (sao, bình luận, user, product) |
| 15 | `Notification` | Thông báo hệ thống (đơn hàng mới, giao thành công...) |

### Quan hệ chính yếu (ERD tóm tắt)
```
User ──< Address
User ──< RefreshToken
User ──< Cart ──< CartItem >── ProductVariant
User ──< Order ──< OrderItem >── ProductVariant
Order ──< Payment
Product >── Brand
Product >── Category
Product ──< ProductImage
Product ──< ProductVariant
Product ──< Review >── User
```

---

## 5. Lộ trình Phát triển chi tiết (12 Tuần)

### Phase 1: Khởi tạo & Hạ tầng (Tuần 1)
- [ ] Khởi tạo GitHub repo với cấu trúc `frontend/` và `backend/` riêng biệt.
- [ ] Setup project Vite (React) và Express server.
- [ ] Cấu hình biến môi trường (`.env` dựa theo `.env.example`).
- [ ] Tạo `docker-compose.yml` để chạy PostgreSQL dưới local.
- [ ] Cài đặt `helmet`, `cors`, `morgan` cho Express ngay từ đầu.

### Phase 2: Thiết kế Database & ORM (Tuần 2–3)
- [ ] Viết đầy đủ Prisma Schema cho 15 bảng.
- [ ] Chạy `prisma migrate dev` để tạo bảng.
- [ ] Viết Seed script: tạo Admin mặc định, brand, category, 10 sản phẩm mẫu với variants.
- [ ] Viết ERD và chèn vào README.

### Phase 3: API Xác thực & Phân quyền (Tuần 4)
- [ ] API Đăng ký (`POST /api/auth/register`)
- [ ] API Đăng nhập (`POST /api/auth/login`) → trả Access Token + set Refresh Token vào HTTP-only Cookie
- [ ] API Refresh Token (`POST /api/auth/refresh-token`) → cấp lại Access Token
- [ ] API Đăng xuất (`POST /api/auth/logout`) → xóa Refresh Token khỏi DB và Cookie
- [ ] API Lấy thông tin tài khoản (`GET /api/auth/me`)
- [ ] Viết `authenticate` middleware (kiểm tra Access Token)
- [ ] Viết `authorize` middleware (kiểm tra role: admin)
- [ ] Áp dụng `express-rate-limit` cho các route auth
- [ ] Viết centralized **Error Handler** middleware

### Phase 4: API Cốt lõi & Kho hàng (Tuần 5–6)
- [ ] API CRUD cho Brand, Category (Admin only)
- [ ] API CRUD cho Product và ProductVariant (Admin only)
- [ ] API tìm kiếm & lọc sản phẩm (theo brand, category, khoảng giá, keyword)
  - Dùng PostgreSQL Full-Text Search (`tsvector`) hoặc `contains` trong Prisma
- [ ] API Giỏ hàng (Thêm, cập nhật số lượng, Xóa item, Xem giỏ)
- [ ] Logic kiểm tra và trừ tồn kho (Inventory Control) — trừ khi đặt hàng, hoàn lại khi hủy

### Phase 5: Tính năng Backend nâng cao (Tuần 7)
- [ ] Tích hợp Multer + Cloudinary: upload ảnh sản phẩm
- [ ] Tích hợp cổng thanh toán (VNPay/MoMo/SePay Sandbox)
- [ ] Viết Webhook handler: nhận callback → xác nhận đơn hàng → trừ kho
- [ ] API Thống kê Admin (doanh thu theo tháng, sản phẩm bán chạy, đơn hàng mới)
- [ ] API quản lý Review (thêm, ẩn/hiện — Admin)

### Phase 6: Frontend — Giao diện Khách hàng (Tuần 8–9)
- [ ] Layout chính: Navbar, Footer, responsive
- [ ] Trang Home: Banner, sản phẩm nổi bật, hãng điện thoại
- [ ] Trang Danh sách sản phẩm: bộ lọc động (hãng, giá, cấu hình), phân trang
- [ ] Trang Chi tiết sản phẩm: chọn variant → cập nhật giá/kho realtime, gallery ảnh, reviews
- [ ] Trang Giỏ hàng & Checkout (nhập địa chỉ, chọn thanh toán)
- [ ] Trang Lịch sử đơn hàng & Chi tiết đơn hàng
- [ ] Trang Profile / Đổi mật khẩu
- [ ] Cấu hình Axios interceptor tự động gọi `/refresh-token` khi Access Token hết hạn
- [ ] Responsive tối ưu cho màn hình di động

### Phase 7: Frontend — Admin Dashboard (Tuần 10)
- [ ] Layout Admin: Sidebar, Header
- [ ] Quản lý Sản phẩm: danh sách, thêm/sửa (form nhiều variants), xóa
- [ ] Quản lý Brand & Category
- [ ] Quản lý Đơn hàng: danh sách, cập nhật trạng thái
- [ ] Quản lý Review: duyệt/ẩn
- [ ] Trang Thống kê: biểu đồ doanh thu tháng, top sản phẩm bán chạy (Recharts)
- [ ] Bảo vệ route Admin (redirect nếu không phải admin)

### Phase 8: Testing (Tuần 11)
- [ ] Unit test với **Jest** cho các service/utility functions quan trọng
- [ ] Integration test API với **Supertest** (auth flow, order flow)
- [ ] Test thủ công toàn bộ luồng: Đăng ký → Mua hàng → Thanh toán → Admin xác nhận
- [ ] Test edge case: đặt hàng khi hết kho, token hết hạn, thanh toán thất bại
- [ ] Tạo Postman Collection export và commit vào repo (`/docs/postman_collection.json`)

### Phase 9: Deployment (Tuần 12)
- [ ] Build Frontend: `npm run build` → lấy thư mục `dist`
- [ ] Viết `Dockerfile` cho Backend
- [ ] Viết `nginx.conf` phục vụ `dist` và proxy `/api` về Backend
- [ ] Cấu hình HTTPS với Let's Encrypt (Certbot)
- [ ] Cấu hình SWAP Memory 2GB trên VPS
- [ ] Test toàn bộ luồng thanh toán trên môi trường production

---

## 6. Kiến trúc API (Tóm tắt Endpoints)

```
Auth
  POST   /api/auth/register
  POST   /api/auth/login
  POST   /api/auth/logout
  POST   /api/auth/refresh-token
  GET    /api/auth/me

Products
  GET    /api/products              # Danh sách + filter + search
  GET    /api/products/:id          # Chi tiết sản phẩm
  POST   /api/products              # [Admin] Tạo mới
  PUT    /api/products/:id          # [Admin] Cập nhật
  DELETE /api/products/:id          # [Admin] Xóa

Variants
  POST   /api/products/:id/variants          # [Admin] Thêm variant
  PUT    /api/products/:id/variants/:varId   # [Admin] Cập nhật variant
  DELETE /api/products/:id/variants/:varId   # [Admin] Xóa variant

Brands & Categories
  GET/POST/PUT/DELETE /api/brands
  GET/POST/PUT/DELETE /api/categories

Cart
  GET    /api/cart
  POST   /api/cart/items            # Thêm item
  PUT    /api/cart/items/:id        # Cập nhật số lượng
  DELETE /api/cart/items/:id        # Xóa item

Orders
  POST   /api/orders                # Tạo đơn hàng + khởi tạo thanh toán
  GET    /api/orders                # Lịch sử đơn hàng (user)
  GET    /api/orders/:id            # Chi tiết đơn hàng
  PATCH  /api/orders/:id/status     # [Admin] Cập nhật trạng thái

Payment
  POST   /api/payment/webhook       # Webhook từ cổng thanh toán

Reviews
  GET    /api/products/:id/reviews
  POST   /api/products/:id/reviews  # Yêu cầu đăng nhập + đã mua hàng
  PATCH  /api/reviews/:id/visible   # [Admin] Ẩn/hiện review

Admin Stats
  GET    /api/admin/stats/revenue    # Doanh thu theo tháng
  GET    /api/admin/stats/top-products
  GET    /api/admin/stats/orders-summary
```

---

## 7. Biến Môi trường (Environment Variables)

### `backend/.env.example`
```env
# ===== DATABASE =====
DATABASE_URL="postgresql://user:password@localhost:5432/mobilestore"

# ===== JWT =====
JWT_ACCESS_SECRET="your-access-token-secret-key"
JWT_REFRESH_SECRET="your-refresh-token-secret-key"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# ===== SERVER =====
PORT=3000
NODE_ENV="development"
CLIENT_URL="http://localhost:5173"

# ===== CLOUDINARY =====
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# ===== PAYMENT (VNPay Sandbox) =====
VNPAY_TMN_CODE="your-tmn-code"
VNPAY_HASH_SECRET="your-hash-secret"
VNPAY_URL="https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
VNPAY_RETURN_URL="http://localhost:3000/api/payment/vnpay-return"
```

### `frontend/.env.example`
```env
VITE_API_BASE_URL="http://localhost:3000/api"
```

---

## 8. Tiêu chuẩn Code (Development Checklist)

### Git Workflow
- [ ] Luôn tạo nhánh mới (`feature/...`, `bugfix/...`) từ `main` trước khi code.
- [ ] Commit message rõ ràng theo format: `feat: add product filter API` / `fix: cart item quantity bug`
- [ ] Tạo Pull Request và review trước khi merge vào `main`.

### Bảo mật
- [ ] **TUYỆT ĐỐI KHÔNG** commit file `.env` lên GitHub — kiểm tra `.gitignore`.
- [ ] Validate toàn bộ input từ client bằng `zod` trước khi xử lý.
- [ ] Dùng `helmet()` middleware cho mọi response header.
- [ ] Sanitize dữ liệu đầu vào để tránh SQL Injection (Prisma đã xử lý phần lớn).

### Code Quality
- [ ] Đảm bảo test chạy mượt dưới local (đặc biệt lỗi CORS giữa Vite và Express).
- [ ] Xóa toàn bộ `console.log` trước khi build production.
- [ ] Mọi async/await phải có `try-catch` hoặc dùng wrapper `asyncHandler`.
- [ ] Không để logic xử lý trực tiếp trong route — tách ra `controller`.

### Error Handling
- [ ] Tạo class `AppError` custom kế thừa từ `Error` (có `statusCode`, `message`).
- [ ] Viết middleware `errorHandler` duy nhất ở cuối `app.js` bắt mọi lỗi.
- [ ] Trả về response lỗi nhất quán:
```json
{
  "success": false,
  "message": "Mô tả lỗi",
  "errors": []
}
```

---

## 9. Cấu trúc thư mục chi tiết

```
MobileStore/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma           # Định nghĩa 15 bảng
│   │   ├── migrations/             # Lịch sử migration
│   │   └── seed.js                 # Script tạo dữ liệu mẫu
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js               # Khởi tạo Prisma Client
│   │   │   └── cloudinary.js       # Cấu hình Cloudinary SDK
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── cart.controller.js
│   │   │   ├── order.controller.js
│   │   │   └── admin.controller.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── product.routes.js
│   │   │   ├── cart.routes.js
│   │   │   ├── order.routes.js
│   │   │   └── admin.routes.js
│   │   ├── middlewares/
│   │   │   ├── authenticate.js     # Kiểm tra Access Token
│   │   │   ├── authorize.js        # Kiểm tra role (admin)
│   │   │   ├── validate.js         # Validate schema với Zod
│   │   │   ├── rateLimiter.js      # express-rate-limit config
│   │   │   ├── upload.js           # Multer config
│   │   │   └── errorHandler.js     # Centralized error handler
│   │   ├── services/
│   │   │   ├── auth.service.js     # Logic đăng ký, đăng nhập, token
│   │   │   ├── product.service.js
│   │   │   ├── order.service.js    # Logic trừ kho, tạo đơn
│   │   │   └── payment.service.js  # Logic webhook thanh toán
│   │   ├── utils/
│   │   │   ├── asyncHandler.js     # Wrapper try-catch cho async route
│   │   │   ├── AppError.js         # Custom error class
│   │   │   └── generateToken.js    # Tạo JWT
│   │   └── app.js                  # Khởi tạo Express app
│   ├── server.js                   # Entry point (listen port)
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/                 # Hình ảnh, icons tĩnh
│   │   ├── components/
│   │   │   ├── ui/                 # Button, Input, Modal, Card...
│   │   │   ├── layout/             # Navbar, Footer, Sidebar
│   │   │   └── shared/             # ProductCard, Pagination, Rating...
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── ProductList.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── OrderHistory.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx
│   │   │       ├── Products.jsx
│   │   │       └── Orders.jsx
│   │   ├── store/
│   │   │   ├── useAuthStore.js     # Zustand: user, token
│   │   │   └── useCartStore.js     # Zustand: cart items
│   │   ├── services/
│   │   │   └── api.js              # Axios instance + interceptor refresh token
│   │   ├── utils/
│   │   │   ├── formatCurrency.js   # Format VNĐ
│   │   │   └── formatDate.js
│   │   ├── hooks/
│   │   │   └── useDebounce.js      # Hook debounce cho thanh tìm kiếm
│   │   └── main.jsx
│   ├── .env.example
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── docs/
│   ├── ERD.png                     # Sơ đồ cơ sở dữ liệu
│   ├── system-architecture.png     # Sơ đồ kiến trúc hệ thống
│   └── postman_collection.json     # Postman API Collection
│
├── docker-compose.yml
├── README.md
└── INSTRUCTIONS.md
```
