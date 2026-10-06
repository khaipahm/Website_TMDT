# MobileStore — E-Commerce Smartphone Platform

> Website thương mại điện tử chuyên cung cấp điện thoại và phụ kiện công nghệ, được xây dựng theo kiến trúc Single Page Application (SPA) với **React.js (Vite)**, **Express.js** và **PostgreSQL**. Dự án bao gồm trang mua sắm mượt mà cho khách hàng và hệ thống quản trị chuyên sâu dành cho Admin.

---

## 💡 Động lực & Mục đích Dự án

### Giá trị thực tiễn
- **Chuyển đổi số:** Tự động hóa quy trình quản lý tồn kho, tính toán giá theo từng phiên bản (RAM/ROM) và quản lý đơn hàng cho các cửa hàng điện thoại.
- **Tối ưu trải nghiệm:** Ứng dụng SPA giúp thao tác thêm vào giỏ hàng, chuyển trang diễn ra chớp nhoáng mà không cần tải lại trang.

### Giá trị học thuật
- **Kiến trúc hệ thống:** Ứng dụng thực tế các Design Pattern (Strategy Pattern cho hệ thống thanh toán nhiều cổng, Repository Pattern cho tầng dữ liệu).
- **Công nghệ hiện đại:** Làm chủ quản lý State toàn cục trong React, thiết kế Database quan hệ có độ phức tạp cao (Quản lý biến thể sản phẩm) bằng Prisma ORM.
- **Bảo mật:** Triển khai mô hình Access Token + Refresh Token, Rate Limiting chống brute-force.

---

## 📐 Kiến trúc & Sơ đồ hệ thống

| Sơ đồ | Mô tả |
|---|---|
| [ERD (Cơ sở dữ liệu)](./docs/ERD.png) | Quan hệ giữa 15 bảng trong hệ thống |
| [Kiến trúc hệ thống](./docs/system-architecture.png) | Luồng dữ liệu giữa Client, Server, DB, Cloudinary, Payment |

![ERD MobileStore](./docs/ERD.png)

### Sơ đồ kiến trúc tổng quan
```
┌─────────────────────────────────────────────────────────┐
│                        CLIENT                           │
│          React (Vite) + Zustand + Axios                 │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP / HTTPS
┌────────────────────────▼────────────────────────────────┐
│                   NGINX (Reverse Proxy)                 │
│   /           → serve dist/ (Vite build)                │
│   /api/*      → proxy to Express:3000                   │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│                  BACKEND (Express.js)                   │
│  Routes → Controllers → Services → Prisma ORM           │
│  Middlewares: JWT Auth, Role Check, Rate Limit, Helmet  │
└──────┬─────────────────┬──────────────────┬─────────────┘
       │                 │                  │
┌──────▼──────┐  ┌───────▼──────┐  ┌───────▼──────┐
│ PostgreSQL  │  │  Cloudinary  │  │  VNPay/MoMo  │
│  (Database) │  │  (Images)    │  │  (Payment)   │
└─────────────┘  └──────────────┘  └──────────────┘
```

---

## 🚀 Tính năng Cốt lõi

### Trang Khách hàng (User Storefront)
| Tính năng | Mô tả |
|---|---|
| Điều hướng SPA | Chuyển trang mượt mà, không reload nhờ React Router |
| Quản lý Biến thể | Tự động cập nhật giá và tồn kho khi chọn Màu sắc / RAM / ROM |
| Tìm kiếm & Lọc | Lọc đa chiều theo Hãng, Mức giá, Cấu hình, Keyword |
| Giỏ hàng | Đồng bộ với Database, realtime cập nhật |
| Thanh toán | Tích hợp VNPay / MoMo / SePay qua mã QR |
| Lịch sử mua hàng | Theo dõi trạng thái đơn (Đang xử lý, Đang giao, Hoàn thành) |
| Đánh giá sản phẩm | Viết review sau khi mua thành công |
| Tự động refresh token | Axios interceptor tự gia hạn phiên đăng nhập |

### Trang Quản trị (Admin Dashboard)
| Tính năng | Mô tả |
|---|---|
| Quản lý Sản phẩm | Thêm / sửa sản phẩm cùng nhiều biến thể (màu × RAM × ROM) |
| Quản lý Hình ảnh | Upload & tối ưu hóa ảnh qua Cloudinary |
| Quản lý Đơn hàng | Xem chi tiết, cập nhật trạng thái vận chuyển |
| Quản lý Review | Duyệt / ẩn bình luận người dùng |
| Thống kê | Biểu đồ doanh thu theo tháng, top sản phẩm bán chạy |

---

## 🛠 Tech Stack

### Frontend
| Công nghệ | Phiên bản | Mục đích |
|---|---|---|
| React.js (Vite) | 18+ | UI Framework + Bundler siêu tốc |
| React Router | v6 | Client-side routing |
| Zustand | latest | Global State (Cart, Auth) |
| Tailwind CSS | v3 | Utility-first CSS |
| Axios | latest | HTTP Client + interceptor |
| Recharts | latest | Biểu đồ thống kê |
| shadcn/ui | latest | Component UI cho Admin |

### Backend
| Công nghệ | Phiên bản | Mục đích |
|---|---|---|
| Node.js | 18+ | Runtime |
| Express.js | v4 | RESTful API Framework |
| Prisma | latest | ORM type-safe |
| PostgreSQL | 15+ | Cơ sở dữ liệu quan hệ |
| JWT + bcryptjs | latest | Xác thực & Mã hóa |
| Zod | latest | Validate input |
| Multer | latest | Upload file |
| express-rate-limit | latest | Chống brute-force |
| Helmet | latest | HTTP Security Headers |

### DevOps
| Công nghệ | Mục đích |
|---|---|
| Docker & Docker Compose | Đóng gói và chạy môi trường nhất quán |
| Nginx | Reverse proxy + serve file tĩnh |
| Let's Encrypt (Certbot) | HTTPS miễn phí |

---

## 📁 Cấu trúc Dự án

```
MobileStore/
├── backend/                        # API Server (Express.js)
│   ├── prisma/
│   │   ├── schema.prisma           # Định nghĩa 15 bảng
│   │   ├── migrations/             # Lịch sử migration
│   │   └── seed.js                 # Script tạo dữ liệu mẫu
│   ├── src/
│   │   ├── config/                 # Cấu hình môi trường, Cloudinary
│   │   ├── controllers/            # Xử lý logic API
│   │   ├── routes/                 # Khai báo endpoint
│   │   ├── middlewares/            # JWT, Role, Validate, Rate Limit, Error Handler
│   │   ├── services/               # Business logic (auth, order, payment)
│   │   └── utils/                  # asyncHandler, AppError, generateToken
│   ├── app.js                      # Khởi tạo Express app
│   ├── server.js                   # Entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/                       # SPA Client (Vite + React)
│   ├── src/
│   │   ├── assets/                 # Hình ảnh, icons
│   │   ├── components/             # UI Components dùng chung
│   │   ├── pages/                  # Các trang (Home, Product, Cart, Admin)
│   │   ├── store/                  # Zustand stores (auth, cart)
│   │   ├── services/               # Axios instance + API calls
│   │   ├── hooks/                  # Custom hooks (useDebounce...)
│   │   └── utils/                  # Format tiền tệ, ngày tháng
│   ├── .env.example
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── docs/
│   ├── ERD.png                     # Sơ đồ cơ sở dữ liệu
│   ├── system-architecture.png     # Sơ đồ kiến trúc hệ thống
│   └── postman_collection.json     # Postman API Collection để test
│
├── docker-compose.yml              # Cấu hình chạy Database & App bằng Docker
├── README.md
└── INSTRUCTIONS.md                 # Hướng dẫn phát triển chi tiết
```

---

## ⚡ Hướng dẫn Cài đặt & Chạy dự án

### Yêu cầu hệ thống
- Node.js **18+**
- PostgreSQL đã cài đặt (hoặc dùng Docker)
- Git

### Cách 1: Chạy bằng Docker (Khuyên dùng)

```bash
# 1. Clone mã nguồn
git https://github.com/khaipahm/Website_TMDT
cd Website_TMDT

# 2. Tạo file .env từ file mẫu
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# → Điền các giá trị cần thiết vào file .env

# 3. Khởi động toàn bộ hệ thống
docker-compose up --build
```

Hệ thống sẽ chạy tại:
- **Frontend (Vite):** http://localhost:5173
- **Backend API:** http://localhost:3000

---

### Cách 2: Chạy thủ công dưới Local

```bash
# ── BƯỚC 1: Cài đặt thư viện ──────────────────────────────
cd backend && npm install
cd ../frontend && npm install

# ── BƯỚC 2: Cấu hình môi trường ───────────────────────────
# Tạo backend/.env và điền đầy đủ biến (xem bảng bên dưới)

# ── BƯỚC 3: Khởi tạo Database ─────────────────────────────
cd backend
npx prisma migrate dev --name init    # Tạo các bảng
npm run seed                          # Đổ dữ liệu mẫu (Admin, sản phẩm)

# ── BƯỚC 4: Khởi chạy ─────────────────────────────────────
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

---

## 🔐 Biến Môi trường

### `backend/.env`

| Biến | Mô tả | Bắt buộc |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `JWT_ACCESS_SECRET` | Secret key cho Access Token | ✅ |
| `JWT_REFRESH_SECRET` | Secret key cho Refresh Token | ✅ |
| `JWT_ACCESS_EXPIRES_IN` | Thời hạn Access Token (VD: `15m`) | ✅ |
| `JWT_REFRESH_EXPIRES_IN` | Thời hạn Refresh Token (VD: `7d`) | ✅ |
| `PORT` | Port chạy server (mặc định `3000`) | ✅ |
| `CLIENT_URL` | URL Frontend (để cấu hình CORS) | ✅ |
| `CLOUDINARY_CLOUD_NAME` | Tên Cloudinary account | ✅ |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | ✅ |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | ✅ |
| `VNPAY_TMN_CODE` | Mã merchant VNPay Sandbox | ⬜ |
| `VNPAY_HASH_SECRET` | Hash secret VNPay | ⬜ |

### `frontend/.env`

| Biến | Mô tả | Bắt buộc |
|---|---|---|
| `VITE_API_BASE_URL` | URL gốc của Backend API | ✅ |

---

## 🧪 Testing

### Chạy Unit Tests (Backend)
```bash
cd backend
npm test                    # Chạy toàn bộ test
npm test -- --watch         # Chạy test ở chế độ watch
npm run test:coverage       # Kiểm tra code coverage
```

### API Collection
Import file `docs/postman_collection.json` vào Postman để test toàn bộ API endpoints.

### Các luồng cần test thủ công
- [ ] Đăng ký → Đăng nhập → Refresh token → Đăng xuất
- [ ] Thêm sản phẩm vào giỏ → Checkout → Thanh toán (Sandbox)
- [ ] Admin cập nhật trạng thái đơn hàng
- [ ] Đặt hàng khi hết kho (phải báo lỗi)
- [ ] Token hết hạn → tự động làm mới (không cần đăng nhập lại)

---

## 🗃️ Thiết kế Cơ sở dữ liệu (ERD tóm tắt)

> Xem ảnh ERD đầy đủ tại [`docs/ERD.png`](./docs/ERD.png)

Hệ thống gồm **15 bảng** chính:

```
User ──< Address
User ──< RefreshToken
User ──< Cart ──< CartItem >── ProductVariant
User ──< Order ──< OrderItem >── ProductVariant
Order ──── Payment
User ──< Review >── Product
Product >── Brand
Product >── Category
Product ──< ProductImage
Product ──< ProductVariant
```

| Bảng | Mô tả |
|---|---|
| `User` | Tài khoản người dùng (role: customer / admin) |
| `RefreshToken` | Lưu Refresh Token (hỗ trợ đăng xuất trên nhiều thiết bị) |
| `Address` | Địa chỉ giao hàng (1 user — nhiều địa chỉ) |
| `Brand` | Hãng điện thoại (Apple, Samsung, Xiaomi...) |
| `Category` | Danh mục (Điện thoại, Phụ kiện, Tablet...) |
| `Product` | Thông tin sản phẩm chính |
| `ProductImage` | Ảnh sản phẩm (URL Cloudinary, thứ tự hiển thị) |
| `ProductVariant` | Biến thể (màu + RAM + ROM + giá + tồn kho riêng) |
| `Cart` | Giỏ hàng (1 user — 1 cart active) |
| `CartItem` | Từng item trong giỏ hàng |
| `Order` | Đơn hàng (trạng thái, tổng tiền, địa chỉ giao) |
| `OrderItem` | Chi tiết đơn hàng (snapshot giá tại thời điểm mua) |
| `Payment` | Thông tin thanh toán (cổng, mã giao dịch, trạng thái) |
| `Review` | Đánh giá sản phẩm (sao, bình luận) |
| `Notification` | Thông báo hệ thống (đơn hàng mới, giao thành công) |

---

## 🚢 Deployment

### Quy trình deploy lên VPS

```bash
# 1. Tạo SWAP Memory 2GB (bắt buộc cho VPS RAM thấp)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 2. Build và chạy bằng Docker
docker-compose -f docker-compose.prod.yml up -d --build

# 3. Cấu hình HTTPS với Certbot
sudo certbot --nginx -d yourdomain.com
```

### Checklist trước khi deploy
- [ ] Đã xóa toàn bộ `console.log`
- [ ] `NODE_ENV=production` đã được set
- [ ] HTTPS đã được cấu hình
- [ ] Đã test luồng thanh toán Sandbox
- [ ] Database đã có SWAP Memory hoặc dùng external DB (Supabase/Neon)

---

## 👥 Đóng góp (Contributing)

1. Fork repository
2. Tạo nhánh tính năng: `git checkout -b feature/ten-tinh-nang`
3. Commit thay đổi: `git commit -m 'feat: thêm tính năng X'`
4. Push lên nhánh: `git push origin feature/ten-tinh-nang`
5. Tạo Pull Request

---

## 📄 License

MIT License — Xem file [LICENSE](./LICENSE) để biết thêm chi tiết.