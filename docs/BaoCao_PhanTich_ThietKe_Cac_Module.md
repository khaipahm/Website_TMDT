# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ CÁC MODULE HỆ THỐNG
## DỰ ÁN: WEBSITE THƯƠNG MẠI ĐIỆN TỬ BÁN ĐIỆN THOẠI DI ĐỘNG (MOBILESTORE)

---

## MỤC LỤC TỔNG QUAN

1. [TỔNG QUAN KIẾN TRÚC PHÂN RÃ HỆ THỐNG](#1-tổng-quan-kiến-trúc-phân-rã-hệ-thống)
2. [MODULE 1: XÁC THỰC VÀ PHÂN QUYỀN (AUTHENTICATION & AUTHORIZATION)](#2-module-1-xác-thực-và-phân-quyền-authentication--authorization)
3. [MODULE 2: QUẢN LÝ DANH MỤC, THƯƠNG HIỆU & SẢN PHẨM BIẾN THỂ (CATALOG & PRODUCT)](#3-module-2-quản-lý-danh-mục-thương-hiệu--sản-phẩm-biến-thể-catalog--product)
4. [MODULE 3: QUẢN LÝ GIỎ HÀNG (SHOPPING CART)](#4-module-3-quản-lý-giỏ-hàng-shopping-cart)
5. [MODULE 4: QUẢN LÝ ĐẶT HÀNG & THANH TOÁN ĐA CỔNG (ORDER & MULTI-GATEWAY PAYMENT)](#5-module-4-quản-lý-đặt-hàng--thanh-toán-đa-cổng-order--multi-gateway-payment)
6. [MODULE 5: ĐÁNH GIÁ & BÌNH LUẬN SẢN PHẨM (PRODUCT REVIEW)](#6-module-5-đánh-giá--bình-luận-sản-phẩm-product-review)
7. [MODULE 6: QUẢN TRỊ & THỐNG KÊ DOANH THU (ADMIN DASHBOARD & ANALYTICS)](#7-module-6-quản-trị--thống-kê-doanh-thu-admin-dashboard--analytics)

---

# 1. TỔNG QUAN KIẾN TRÚC PHÂN RÃ HỆ THỐNG

Hệ thống **MobileStore** được xây dựng theo mô hình phân tầng hướng dịch vụ (Multi-tier Architecture / Client-Server), áp dụng chuẩn **Single Page Application (SPA)** với **React.js (Vite)** ở tầng Client và **Express.js (Node.js)** ở tầng Application Server, lưu trữ trên hệ quản trị cơ sở dữ liệu quan hệ **PostgreSQL** thông qua **Prisma ORM**.

Toàn bộ hệ thống được chia thành 6 module nghiệp vụ độc lập nhưng có mối liên kết chặt chẽ:

```mermaid
graph TD
    Client["Client (React.js SPA)"]
    API["API Gateway / Express App"]

    subgraph "Core Business Modules"
        M1["Module 1: Xác thực & Phân quyền"]
        M2["Module 2: Quản lý Sản phẩm & Biến thể"]
        M3["Module 3: Quản lý Giỏ hàng"]
        M4["Module 4: Đặt hàng & Thanh toán"]
        M5["Module 5: Đánh giá & Nhận xét"]
        M6["Module 6: Thống kê & Quản trị"]
    end

    subgraph "Data & External Providers"
        DB[("PostgreSQL Database")]
        Cloudinary["Cloudinary (Media CDN)"]
        PaymentGW["Cổng Thanh toán (VNPay / MoMo / SePay)"]
    end

    Client --> API
    API --> M1 & M2 & M3 & M4 & M5 & M6
    M1 & M2 & M3 & M4 & M5 & M6 --> DB
    M2 --> Cloudinary
    M4 --> PaymentGW
```

---

# 2. MODULE 1: XÁC THỰC VÀ PHÂN QUYỀN (AUTHENTICATION & AUTHORIZATION)

### 2.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Cung cấp giải pháp nhận dạng người dùng an toàn, bảo vệ dữ liệu khách hàng và kiểm soát quyền truy cập hệ thống theo vai trò (RBAC: `CUSTOMER`, `ADMIN`).
- **Tác nhân (Actors):** Khách vãng lai (Guest), Khách hàng (Customer), Quản trị viên (Admin).
- **Phạm vi chức năng:**
  - Đăng ký tài khoản mới kèm mã hóa mật khẩu bcrypt (10 salt rounds).
  - Đăng nhập xác thực cấp cặp thẻ **Access Token** (15 phút) và **Refresh Token** (7 ngày).
  - Tự động cấp mới Access Token qua cơ chế Silent Refresh khi hết hạn.
  - Quản lý sổ địa chỉ giao hàng của người dùng (`Address`).
  - Đăng xuất an toàn (vô hiệu hóa Refresh Token trong Database).

### 2.2. Phân tích Ca sử dụng (Use Case Analysis)
- **Danh sách Use Case:**
  - `UC-AUTH-01`: Đăng ký tài khoản (Register)
  - `UC-AUTH-02`: Đăng nhập (Login)
  - `UC-AUTH-03`: Làm mới phiên làm việc (Refresh Token)
  - `UC-AUTH-04`: Đăng xuất (Logout)
  - `UC-AUTH-05`: Quản lý sổ địa chỉ (Thêm/Sửa/Xóa địa chỉ nhận hàng)

#### Đặc tả ca sử dụng chi tiết: `UC-AUTH-02: Đăng nhập`
- **Tiền điều kiện:** Người dùng có tài khoản đã đăng ký trên hệ thống.
- **Hậu điều kiện:** Người dùng được cấp Access Token trong bộ nhớ client và Refresh Token được lưu trong DB/Cookie.
- **Luồng sự kiện chính (Basic Flow):**
  1. Người dùng nhập Email và Mật khẩu trên form đăng nhập.
  2. Client validate định dạng dữ liệu (Email hợp lệ, mật khẩu tối thiểu 6 ký tự).
  3. Client gửi request `POST /api/auth/login`.
  4. Hệ thống kiểm tra Rate Limit (tối đa 10 lần/phút/IP).
  5. Hệ thống tìm kiếm User theo Email trong database.
  6. Hệ thống so sánh mật khẩu nhập vào với `password_hash` bằng `bcrypt.compare()`.
  7. Nếu khớp, hệ thống tạo `accessToken` (thời hạn 15 phút) và `refreshToken` (thời hạn 7 ngày).
  8. Lưu bản ghi `refreshToken` vào bảng `refresh_tokens`.
  9. Hệ thống phản hồi mã `200 OK` kèm thông tin User, Access Token và Refresh Token.
  10. Client lưu thông tin người dùng vào Global State (Zustand) và chuyển hướng về trang trước đó.
- **Luồng ngoại lệ (Exception Flows):**
  - *E1: Email không tồn tại hoặc sai mật khẩu:* Hệ thống trả về `401 Unauthorized` ("Email hoặc mật khẩu không chính xác").
  - *E2: Quá số lần đăng nhập cho phép:* Middleware Rate Limiter chặn và trả về `429 Too Many Requests`.

### 2.3. Thiết kế Dữ liệu (Database Schema)

| Tên bảng | Cột | Kiểu dữ liệu | Khóa / Ràng buộc | Mô tả |
|---|---|---|---|---|
| **users** | `id` | `Int` | PK, Auto Increment | Mã định danh người dùng |
| | `name` | `String` | NOT NULL | Tên hiển thị |
| | `email` | `String` | UNIQUE, NOT NULL | Email đăng nhập |
| | `password_hash`| `String` | NOT NULL | Mật khẩu băm Bcrypt |
| | `role` | `Enum(Role)`| DEFAULT `CUSTOMER`| Phân quyền: `CUSTOMER` / `ADMIN` |
| | `phone` | `String` | NULLABLE | Số điện thoại liên hệ |
| | `created_at` | `DateTime` | DEFAULT `now()` | Thời gian tạo tài khoản |
| **refresh_tokens** | `id` | `Int` | PK, Auto Increment | Mã token |
| | `token` | `String` | UNIQUE, NOT NULL | Chuỗi UUID / JWT Refresh Token |
| | `user_id` | `Int` | FK $\rightarrow$ `users(id)` (Cascade) | Chủ sở hữu token |
| | `expires_at` | `DateTime` | NOT NULL | Thời điểm hết hạn |
| **addresses** | `id` | `Int` | PK, Auto Increment | Mã địa chỉ |
| | `user_id` | `Int` | FK $\rightarrow$ `users(id)` (Cascade) | Mã người dùng |
| | `full_name` | `String` | NOT NULL | Tên người nhận hàng |
| | `phone` | `String` | NOT NULL | Số điện thoại nhận hàng |
| | `street` | `String` | NOT NULL | Số nhà, tên đường |
| | `district` | `String` | NOT NULL | Quận / Huyện |
| | `city` | `String` | NOT NULL | Tỉnh / Thành phố |
| | `is_default` | `Boolean` | DEFAULT `false` | Địa chỉ mặc định hay không |

### 2.4. Thiết kế Động (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant FE as React Frontend (Zustand)
    participant Rate as RateLimiter Middleware
    participant Ctrl as Auth Controller
    participant Svc as Auth Service
    participant DB as PostgreSQL (Prisma)

    User->>FE: Nhập Email & Password, nhấn Đăng nhập
    FE->>Rate: POST /api/auth/login
    Rate->>Rate: Kiểm tra số lần gọi từ IP
    Rate->>Ctrl: Cho phép tiếp tục
    Ctrl->>Svc: login(email, password)
    Svc->>DB: prisma.user.findUnique({ email })
    DB-->>Svc: Trả về User record kèm password_hash
    Svc->>Svc: bcrypt.compare(password, password_hash)
    alt Mật khẩu không trùng khớp
        Svc-->>Ctrl: Throw AppError(401, "Sai thông tin")
        Ctrl-->>FE: Response 401 Unauthorized
        FE-->>User: Hiển thị thông báo lỗi
    else Xác thực thành công
        Svc->>Svc: Tạo accessToken (15m) & refreshToken (7d)
        Svc->>DB: prisma.refreshToken.create(...)
        DB-->>Svc: Lưu thành công
        Svc-->>Ctrl: Trả về { user, accessToken, refreshToken }
        Ctrl-->>FE: Response 200 OK + Payload
        FE->>FE: Lưu accessToken vào memory, state Zustand
        FE-->>User: Đăng nhập thành công, chuyển hướng trang chủ
    end
```

### 2.5. Thiết kế API Endpoints
- `POST /api/auth/register` (Public): Đăng ký tài khoản.
- `POST /api/auth/login` (Public, Rate limit: 10/min): Đăng nhập lấy token.
- `POST /api/auth/refresh-token` (Public): Cấp lại access token từ refresh token.
- `POST /api/auth/logout` (Public/Private): Hủy refresh token trong DB.
- `GET /api/auth/me` (Yêu cầu JWT Bearer): Lấy thông tin tài khoản hiện tại.

---

# 3. MODULE 2: QUẢN LÝ DANH MỤC, THƯƠNG HIỆU & SẢN PHẨM BIẾN THỂ (CATALOG & PRODUCT)

### 3.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Quản lý cơ sở dữ liệu hàng hóa điện thoại thông minh với mô hình đa biến thể (Màu sắc $\times$ Dung lượng RAM $\times$ Bộ nhớ ROM).
- **Tác nhân:** Khách hàng (Xem, tìm kiếm, lọc), Admin (Thêm, sửa, xóa, quản lý tồn kho từng biến thể, cập nhật hình ảnh Cloudinary).
- **Phạm vi chức năng:**
  - Quản lý Hãng sản xuất (`Brand`): Apple, Samsung, Xiaomi,...
  - Quản lý Danh mục (`Category`): Smartphone, Phụ kiện, Tablet,...
  - Quản lý Thông tin chung sản phẩm (`Product`): Tên, Slug, Mô tả chi tiết.
  - Quản lý Ảnh sản phẩm (`ProductImage`): URL ảnh Cloudinary, thứ tự hiển thị.
  - Quản lý Biến thể (`ProductVariant`): Mỗi biến thể có SKU, Màu sắc, RAM, ROM, Giá niêm yết, Số lượng tồn kho riêng.
  - Bộ lọc đa chiều (Faceted Search) và phân trang tối ưu.

### 3.2. Phân tích Ca sử dụng (Use Case Analysis)
- `UC-PROD-01`: Xem danh sách sản phẩm có phân trang và bộ lọc (Filter & Pagination)
- `UC-PROD-02`: Tìm kiếm sản phẩm theo từ khóa (Keyword Search)
- `UC-PROD-03`: Xem chi tiết sản phẩm và chuyển đổi cấu hình biến thể tương tác
- `UC-PROD-04`: Thêm mới sản phẩm và cấu hình biến thể (Admin)
- `UC-PROD-05`: Cập nhật thông tin và điều chỉnh tồn kho sản phẩm (Admin)
- `UC-PROD-06`: Xóa / ngừng kinh doanh sản phẩm (Admin)

#### Luồng nghiệp vụ chọn biến thể trên giao diện:
1. Người dùng vào trang chi tiết sản phẩm `GET /api/products/:slug`.
2. Hệ thống tải toàn bộ danh sách biến thể (`variants`) và hình ảnh.
3. Người dùng chọn Phiên bản ROM (ví dụ: `256GB`) và Màu sắc (ví dụ: `Titan Sa Mạc`).
4. Giao diện tự động tính toán và đối sánh:
   - Hiển thị giá tương ứng của biến thể.
   - Cập nhật số lượng tồn kho còn lại (`stock`).
   - Cập nhật trạng thái nút bấm: Nếu `stock == 0` $\rightarrow$ Chuyển nút sang "Hết hàng" (Disabled).

### 3.3. Thiết kế Dữ liệu (Database Schema)

| Tên bảng | Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|---|
| **brands** | `id` | `Int` | PK, Auto | ID thương hiệu |
| | `name` | `String` | UNIQUE, NOT NULL | Tên hãng (Apple, Samsung) |
| | `slug` | `String` | UNIQUE, NOT NULL | Đường dẫn thân thiện SEO |
| | `logo_url` | `String` | NULLABLE | Đường dẫn logo hãng |
| **categories** | `id` | `Int` | PK, Auto | ID danh mục |
| | `name` | `String` | UNIQUE, NOT NULL | Tên danh mục |
| | `slug` | `String` | UNIQUE, NOT NULL | Đường dẫn SEO |
| **products** | `id` | `Int` | PK, Auto | ID sản phẩm |
| | `name` | `String` | NOT NULL | Tên sản phẩm chính |
| | `slug` | `String` | UNIQUE, NOT NULL | Slug sản phẩm |
| | `description` | `String` | NULLABLE | Mô tả chi tiết thông số |
| | `brand_id` | `Int` | FK $\rightarrow$ `brands(id)` | Hãng sản xuất |
| | `category_id` | `Int` | FK $\rightarrow$ `categories(id)` | Danh mục |
| **product_variants** | `id` | `Int` | PK, Auto | ID biến thể |
| | `product_id` | `Int` | FK $\rightarrow$ `products(id)` (Cascade) | Thuộc sản phẩm |
| | `color` | `String` | NOT NULL | Tên màu (Titan đen, Titan tự nhiên) |
| | `ram` | `String` | NOT NULL | Dung lượng RAM (8GB, 12GB) |
| | `rom` | `String` | NOT NULL | Bộ nhớ trong (128GB, 256GB, 512GB) |
| | `price` | `Decimal(12,0)`| NOT NULL | Giá bán của phiên bản này (VNĐ) |
| | `stock` | `Int` | DEFAULT 0 | Số lượng tồn kho thực tế |
| | `sku` | `String` | UNIQUE, NOT NULL | Mã định danh quản lý kho hàng |
| **product_images** | `id` | `Int` | PK, Auto | ID hình ảnh |
| | `product_id` | `Int` | FK $\rightarrow$ `products(id)` (Cascade) | Ảnh của sản phẩm nào |
| | `url` | `String` | NOT NULL | Link CDN ảnh Cloudinary |
| | `display_order`| `Int` | DEFAULT 0 | Thứ tự hiển thị trong album |

### 3.4. Thiết kế Động (Sequence Diagram - Luồng lọc và xem sản phẩm)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant UI as Trang danh sách sản phẩm
    participant API as Product Controller
    participant Service as Product Service
    participant DB as PostgreSQL

    User->>UI: Chọn bộ lọc (Hãng: Apple, RAM: 8GB, Giá: 20-30tr)
    UI->>API: GET /api/products?brand=apple&ram=8GB&minPrice=20000000&maxPrice=30000000&page=1
    API->>Service: getProducts({ filters, pagination })
    Service->>DB: prisma.product.findMany({ where: { ... }, include: { variants, images, brand } })
    DB-->>Service: Trả về danh sách Product + minPrice, maxPrice
    Service-->>API: Định dạng danh sách + metadata phân trang (total, page, totalPages)
    API-->>UI: Response 200 OK (JSON)
    UI-->>User: Render lưới sản phẩm kèm mức giá dao động và nhãn hãng
```

### 3.5. Thiết kế API Endpoints
- `GET /api/products` (Public): Danh sách sản phẩm (hỗ trợ query: `keyword`, `brandId`, `categoryId`, `minPrice`, `maxPrice`, `page`, `limit`).
- `GET /api/products/:idOrSlug` (Public): Xem chi tiết sản phẩm kèm danh sách `variants` và `images`.
- `POST /api/products` (Admin): Thêm sản phẩm mới.
- `PUT /api/products/:id` (Admin): Cập nhật thông tin chung sản phẩm.
- `DELETE /api/products/:id` (Admin): Xóa sản phẩm và toàn bộ biến thể con.
- `POST /api/products/:id/variants` (Admin): Tạo thêm biến thể cấu hình mới.
- `PUT /api/products/:id/variants/:variantId` (Admin): Cập nhật giá và tồn kho biến thể.
- `DELETE /api/products/:id/variants/:variantId` (Admin): Xóa biến thể.

---

# 4. MODULE 3: QUẢN LÝ GIỎ HÀNG (SHOPPING CART)

### 4.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Cung cấp nơi lưu trữ tạm thời các sản phẩm biến thể người dùng đã chọn trước khi tiến hành thanh toán, đồng bộ dữ liệu xuyên suốt các thiết bị đăng nhập.
- **Tác nhân:** Khách hàng (Đã đăng nhập tài khoản).
- **Phạm vi chức năng:**
  - Tự động khởi tạo giỏ hàng cho mỗi User khi có thao tác mua hàng đầu tiên.
  - Thêm sản phẩm theo chính xác `variant_id` (màu sắc, cấu hình RAM/ROM).
  - Tăng / Giảm số lượng sản phẩm trực tiếp trên giỏ hàng kèm ràng buộc không vượt quá tồn kho (`variant.stock`).
  - Xóa từng mặt hàng hoặc làm trống toàn bộ giỏ hàng (`clearCart`).
  - Tự động tính toán tổng số lượng và tổng tiền tạm tính.

### 4.2. Phân tích Ca sử dụng (Use Case Analysis)
- `UC-CART-01`: Thêm sản phẩm biến thể vào giỏ hàng (Add to Cart).
- `UC-CART-02`: Xem chi tiết giỏ hàng (View Cart).
- `UC-CART-03`: Thay đổi số lượng mua của một mặt hàng (Update Item Quantity).
- `UC-CART-04`: Xóa mặt hàng khỏi giỏ hàng (Remove Item).
- `UC-CART-05`: Xóa sạch toàn bộ giỏ hàng (Clear Cart).

#### Đặc tả ca sử dụng: `UC-CART-01: Thêm vào giỏ hàng`
- **Tiền điều kiện:** Người dùng đã đăng nhập hệ thống, chọn được biến thể hợp lệ còn hàng (`stock > 0`).
- **Luồng chính:**
  1. Khách hàng bấm "Thêm vào giỏ hàng" tại trang chi tiết sản phẩm.
  2. Client gửi request `POST /api/cart/items` kèm `{ variantId, quantity }` cùng JWT Header.
  3. Server xác thực JWT và trích xuất `userId`.
  4. Server truy vấn kiểm tra xem User đã có bản ghi trong bảng `carts` chưa; nếu chưa, tự động tạo mới `Cart`.
  5. Server kiểm tra tồn kho của `variantId`:
     - Nếu tồn kho nhỏ hơn số lượng yêu cầu $\rightarrow$ Báo lỗi `400 Bad Request` ("Số lượng trong kho không đủ").
  6. Server kiểm tra mặt hàng `variantId` đã có trong giỏ chưa:
     - *Đã có:* Cộng dồn số lượng mới vào số lượng cũ (`currentQuantity + quantity`).
     - *Chưa có:* Tạo mới bản ghi trong bảng `cart_items`.
  7. Server trả về toàn bộ dữ liệu giỏ hàng mới nhất.
  8. Client cập nhật huy hiệu số lượng trên icon Giỏ hàng (Navbar Header).

### 4.3. Thiết kế Dữ liệu (Database Schema)

| Tên bảng | Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|---|
| **carts** | `id` | `Int` | PK, Auto | ID giỏ hàng |
| | `user_id` | `Int` | UNIQUE, FK $\rightarrow$ `users(id)` (Cascade) | Mỗi khách hàng có duy nhất 1 giỏ hàng hoạt động |
| | `created_at` | `DateTime` | DEFAULT `now()` | Thời gian tạo giỏ |
| **cart_items** | `id` | `Int` | PK, Auto | ID chi tiết giỏ |
| | `cart_id` | `Int` | FK $\rightarrow$ `carts(id)` (Cascade) | Thuộc giỏ hàng nào |
| | `variant_id`| `Int` | FK $\rightarrow$ `product_variants(id)` | Mã biến thể chọn mua |
| | `quantity` | `Int` | DEFAULT 1, CHECK (`quantity > 0`)| Số lượng mua |
| | *INDEX* | `UNIQUE([cart_id, variant_id])` | Đảm bảo 1 biến thể không bị trùng lặp nhiều dòng |

### 4.4. Thiết kế Động (Sequence Diagram - Thêm vào giỏ)

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách hàng
    participant UI as Giao diện Chi tiết
    participant CartCtrl as Cart Controller
    participant CartSvc as Cart Service
    participant DB as PostgreSQL

    Customer->>UI: Bấm nút "Thêm vào giỏ hàng" (Variant ID: 15, Qty: 1)
    UI->>CartCtrl: POST /api/cart/items { variantId: 15, quantity: 1 } (Bearer Token)
    CartCtrl->>CartSvc: addItem(userId, variantId, quantity)
    CartSvc->>DB: Kiểm tra tồn kho variant(id: 15)
    alt Tồn kho không đủ
        DB-->>CartSvc: stock = 0
        CartSvc-->>CartCtrl: Throw AppError(400, "Sản phẩm tạm thời hết hàng")
        CartCtrl-->>UI: 400 Bad Request
        UI-->>Customer: Cảnh báo hết hàng
    else Tồn kho hợp lệ
        CartSvc->>DB: prisma.cart.upsert(find cart by userId)
        CartSvc->>DB: prisma.cartItem.upsert(cartId, variantId)
        DB-->>CartSvc: Cập nhật thành công
        CartSvc->>DB: Lấy giỏ hàng chi tiết kèm giá và tên sản phẩm
        DB-->>CartSvc: Trả về Full Cart Data
        CartSvc-->>CartCtrl: Trả về đối tượng giỏ hàng hoàn chỉnh
        CartCtrl-->>UI: Response 200 OK + Cart Items
        UI->>UI: Cập nhật Badge giỏ hàng trên Header
        UI-->>Customer: Hiển thị thông báo "Đã thêm vào giỏ hàng"
    end
```

### 4.5. Thiết kế API Endpoints
- `GET /api/cart` (Private): Lấy chi tiết toàn bộ giỏ hàng của người dùng hiện tại.
- `POST /api/cart/items` (Private): Thêm một biến thể sản phẩm vào giỏ `{ variantId, quantity }`.
- `PUT /api/cart/items/:itemId` (Private): Sửa số lượng của một mặt hàng trong giỏ `{ quantity }`.
- `DELETE /api/cart/items/:itemId` (Private): Xóa hẳn một mặt hàng khỏi giỏ.
- `DELETE /api/cart` (Private): Xóa toàn bộ giỏ hàng (Clear Cart).

---

# 5. MODULE 4: QUẢN LÝ ĐẶT HÀNG & THANH TOÁN ĐA CỔNG (ORDER & MULTI-GATEWAY PAYMENT)

### 5.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Xử lý quy trình chốt đơn hàng, bảo toàn tính đúng đắn dữ liệu giá (Snapshot Price), điều chỉnh tồn kho theo thời gian thực và kết nối cổng thanh toán trực tuyến.
- **Tác nhân:** Khách hàng, Quản trị viên, Cổng thanh toán (VNPay Sandbox, MoMo Sandbox, SePay Webhook).
- **Phạm vi chức năng:**
  - Đặt hàng từ giỏ hàng hiện tại với địa chỉ nhận hàng đã chọn.
  - Lưu bản ghi lịch sử giá tại thời điểm mua (`priceSnapshot`) để tránh biến động giá trong tương lai làm sai lệch số liệu doanh thu.
  - Trừ trực tiếp số lượng tồn kho (`stock`) của từng biến thể theo cơ chế Transaction an toàn.
  - Tích hợp Strategy Pattern hỗ trợ linh hoạt 4 phương thức thanh toán:
    1. **COD:** Trả tiền mặt khi nhận hàng.
    2. **VNPay:** Cổng thanh toán qua thẻ ATM / Visa / QR VNPay.
    3. **MoMo:** Ví điện tử MoMo (App-to-App hoặc mã QR).
    4. **SePay:** Chuyển khoản ngân hàng tự động quét mã QR nhận diện giao dịch qua Webhook.
  - Tiếp nhận và xác thực Webhook/IPN bất đồng bộ, tự động chuyển trạng thái đơn hàng sang `PAID`.
  - Quản trị viên quản lý vòng đời đơn hàng: `PENDING` $\rightarrow$ `PAID` $\rightarrow$ `PROCESSING` $\rightarrow$ `SHIPPING` $\rightarrow$ `DELIVERED` / `CANCELLED`.

### 5.2. Phân tích Ca sử dụng (Use Case Analysis)
- `UC-ORD-01`: Đặt hàng và lựa chọn phương thức thanh toán (Checkout).
- `UC-ORD-02`: Thanh toán trực tuyến qua cổng thanh toán (Payment Redirect / QR Display).
- `UC-ORD-03`: Tiếp nhận Webhook xác nhận giao dịch tự động (Process Webhook).
- `UC-ORD-04`: Khách hàng tra cứu lịch sử và tiến độ đơn hàng (View My Orders).
- `UC-ORD-05`: Quản trị viên xem danh sách toàn bộ đơn hàng và lọc theo trạng thái (Admin Orders).
- `UC-ORD-06`: Quản trị viên cập nhật trạng thái vận chuyển của đơn hàng (Update Order Status).

#### Biểu đồ trạng thái đơn hàng (Order State Machine):

```mermaid
stateDiagram-v2
    [*] --> PENDING: Khách tạo đơn hàng
    PENDING --> PAID: Thanh toán thành công (Webhook / IPN)
    PENDING --> PROCESSING: Đơn hàng COD được xác nhận
    PENDING --> CANCELLED: Khách hủy đơn / Quá hạn thanh toán
    PAID --> PROCESSING: Admin đóng gói sản phẩm
    PROCESSING --> SHIPPING: Bàn giao đơn vị vận chuyển
    SHIPPING --> DELIVERED: Giao hàng thành công
    SHIPPING --> CANCELLED: Giao thất bại / Hoàn trả
    DELIVERED --> [*]
    CANCELLED --> REFUNDED: Admin hoàn tiền (đối với đơn đã thanh toán)
    REFUNDED --> [*]
```

### 5.3. Thiết kế Dữ liệu (Database Schema)

| Tên bảng | Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|---|
| **orders** | `id` | `Int` | PK, Auto | Mã đơn hàng |
| | `user_id` | `Int` | FK $\rightarrow$ `users(id)` | Người đặt hàng |
| | `address_id` | `Int` | FK $\rightarrow$ `addresses(id)` | Địa chỉ nhận hàng đã chọn |
| | `status` | `Enum(OrderStatus)`| DEFAULT `PENDING` | Trạng thái: PENDING, PAID, PROCESSING, SHIPPING, DELIVERED, CANCELLED |
| | `total_amount` | `Decimal(12,0)` | NOT NULL | Tổng tiền đơn hàng |
| | `payment_method`| `String` | NOT NULL | "COD", "VNPAY", "MOMO", "SEPAY" |
| | `note` | `String` | NULLABLE | Ghi chú giao hàng |
| | `created_at` | `DateTime` | DEFAULT `now()` | Ngày tạo đơn |
| **order_items** | `id` | `Int` | PK, Auto | ID dòng đơn |
| | `order_id` | `Int` | FK $\rightarrow$ `orders(id)` (Cascade) | Thuộc đơn hàng nào |
| | `variant_id` | `Int` | FK $\rightarrow$ `product_variants(id)` | Mã biến thể đã mua |
| | `quantity` | `Int` | NOT NULL | Số lượng mua |
| | `price_snapshot`| `Decimal(12,0)`| NOT NULL | Giá bán tại khoảnh khắc đặt hàng |
| **payments** | `id` | `Int` | PK, Auto | ID bản ghi thanh toán |
| | `order_id` | `Int` | UNIQUE, FK $\rightarrow$ `orders(id)` | Đơn hàng tương ứng |
| | `gateway` | `String` | NOT NULL | "vnpay", "momo", "sepay" |
| | `transaction_id`| `String` | NULLABLE | Mã giao dịch từ đối tác cổng |
| | `amount` | `Decimal(12,0)` | NOT NULL | Số tiền thực thu |
| | `status` | `Enum(PaymentStatus)`| DEFAULT `PENDING` | PENDING, SUCCESS, FAILED, REFUNDED |

### 5.4. Thiết kế Động (Sequence Diagram - Luồng đặt hàng & Thanh toán VNPay / SePay)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách hàng
    participant Client as Web Frontend (Checkout)
    participant OrderCtrl as Order Controller
    participant OrderSvc as Order Service
    participant Gateway as Payment Gateway Service
    participant DB as PostgreSQL
    participant VNPay as Cổng VNPay / SePay API

    User->>Client: Bấm "Đặt hàng" (Chọn VNPay, Địa chỉ ID: 3)
    Client->>OrderCtrl: POST /api/orders { addressId: 3, paymentMethod: "VNPAY" }
    OrderCtrl->>OrderSvc: createOrder(userId, data)
    OrderSvc->>DB: prisma.$transaction([Trừ tồn kho stock, Tạo Order, Tạo OrderItems, Xóa Cart])
    DB-->>OrderSvc: Transaction thành công (OrderId: 1024)
    OrderSvc->>Gateway: createPaymentUrl(order, "vnpay")
    Gateway->>VNPay: Ký mã checksum bảo mật HMAC-SHA512
    VNPay-->>Gateway: Trả về URL thanh toán VNPay
    Gateway-->>OrderSvc: return { order, paymentUrl }
    OrderSvc-->>OrderCtrl: return payload
    OrderCtrl-->>Client: Response 201 Created { paymentUrl }
    Client-->>User: Điều hướng khách hàng sang cổng VNPay
    User->>VNPay: Nhập OTP / Quét mã QR thanh toán
    VNPay-->>OrderCtrl: Gửi Webhook / IPN bất đồng bộ (orderId: 1024, code: 00)
    OrderCtrl->>OrderSvc: verifyAndProcessWebhook(data)
    OrderSvc->>DB: Cập nhật Payment status = SUCCESS, Order status = PAID
    DB-->>OrderSvc: OK
    OrderCtrl-->>VNPay: Response { RspCode: "00", Message: "Confirm Success" }
```

### 5.5. Thiết kế API Endpoints
- `POST /api/orders` (Private): Tạo đơn hàng mới từ giỏ hàng.
- `GET /api/orders/my` (Private): Danh sách đơn hàng của tôi.
- `GET /api/orders/:id` (Private): Xem chi tiết một đơn hàng kèm thông tin vận chuyển và thanh toán.
- `GET /api/orders` (Admin only): Lấy danh sách toàn bộ đơn hàng trong hệ thống kèm bộ lọc trạng thái.
- `PATCH /api/orders/:id/status` (Admin only): Cập nhật trạng thái đơn hàng (`status: "SHIPPING"`).
- `POST /api/orders/webhook/vnpay` (Public - IPN Endpoint): Tiếp nhận kết quả thanh toán từ VNPay.
- `POST /api/orders/webhook/momo` (Public - IPN Endpoint): Tiếp nhận kết quả thanh toán từ MoMo.
- `POST /api/orders/webhook/sepay` (Public - Webhook Endpoint): Tiếp nhận biến động số dư tài khoản ngân hàng từ SePay.

---

# 6. MODULE 5: ĐÁNH GIÁ & BÌNH LUẬN SẢN PHẨM (PRODUCT REVIEW)

### 6.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Thu thập trải nghiệm thực tế từ người dùng đã mua sản phẩm để tăng tính tin cậy, thúc đẩy quyết định mua sắm của các khách hàng khác.
- **Tác nhân:** Khách hàng (Đã đăng nhập), Khách vãng lai (Chỉ xem đánh giá), Admin (Quản duyệt bình luận).
- **Phạm vi chức năng:**
  - Khách hàng viết bình luận và chấm điểm đánh giá từ 1 đến 5 sao cho sản phẩm.
  - Ràng buộc: Mỗi người dùng chỉ được gửi 1 đánh giá cho mỗi sản phẩm (`UNIQUE(userId, productId)`).
  - Tự động tính điểm đánh giá trung bình và tổng số lượng đánh giá của sản phẩm để hiển thị lên trang danh sách và trang chi tiết.
  - Phân quyền Quản trị: Admin có quyền ẩn (`is_visible = false`) hoặc xóa các đánh giá có nội dung thô tục, spam hoặc vi phạm tiêu chuẩn cộng đồng.

### 6.2. Phân tích Ca sử dụng (Use Case Analysis)
- `UC-REV-01`: Xem danh sách đánh giá của sản phẩm (Public).
- `UC-REV-02`: Viết đánh giá và chấm điểm sao cho sản phẩm (Customer).
- `UC-REV-03`: Quản lý hiển thị / Ẩn đánh giá vi phạm (Admin).

### 6.3. Thiết kế Dữ liệu (Database Schema)

| Tên bảng | Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|---|
| **reviews** | `id` | `Int` | PK, Auto | ID đánh giá |
| | `user_id` | `Int` | FK $\rightarrow$ `users(id)` | Người gửi đánh giá |
| | `product_id`| `Int` | FK $\rightarrow$ `products(id)` (Cascade)| Sản phẩm được đánh giá |
| | `rating` | `Int` | CHECK (`rating >= 1 AND rating <= 5`)| Điểm số 1 - 5 sao |
| | `comment` | `String` | NULLABLE | Nội dung nhận xét |
| | `is_visible`| `Boolean` | DEFAULT `true` | Cờ ẩn/hiện kiểm duyệt của Admin |
| | `created_at`| `DateTime` | DEFAULT `now()` | Thời gian đánh giá |
| | *INDEX* | `UNIQUE([user_id, product_id])` | Mỗi user chỉ đánh giá 1 lần / sản phẩm |

### 6.4. Thiết kế Động (Sequence Diagram - Gửi đánh giá)

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách hàng
    participant UI as Trang chi tiết sản phẩm
    participant RevCtrl as Review Controller
    participant RevSvc as Review Service
    participant DB as PostgreSQL

    Customer->>UI: Chọn 5 sao, nhập "Máy chạy rất mượt, pin trâu", nhấn Gửi
    UI->>RevCtrl: POST /api/products/10/reviews { rating: 5, comment: "..." } (Bearer Token)
    RevCtrl->>RevSvc: createReview(userId, productId: 10, { rating: 5, comment })
    RevSvc->>DB: prisma.review.findUnique({ userId_productId })
    alt Đã từng đánh giá sản phẩm này
        DB-->>RevSvc: Trả về bản ghi đã tồn tại
        RevSvc-->>RevCtrl: Throw AppError(400, "Bạn đã đánh giá sản phẩm này rồi")
        RevCtrl-->>UI: 400 Bad Request
        UI-->>Customer: Cảnh báo "Bạn đã đánh giá sản phẩm này"
    else Chưa đánh giá
        RevSvc->>DB: prisma.review.create({ userId, productId, rating: 5, comment })
        DB-->>RevSvc: Tạo thành công
        RevSvc-->>RevCtrl: Return new review
        RevCtrl-->>UI: Response 201 Created
        UI-->>Customer: Thêm đánh giá vào danh sách hiển thị và cập nhật điểm sao TB
    end
```

### 6.5. Thiết kế API Endpoints
- `GET /api/products/:productId/reviews` (Public): Lấy danh sách đánh giá của sản phẩm (chỉ lấy các đánh giá có `is_visible = true`).
- `POST /api/products/:productId/reviews` (Private): Tạo đánh giá mới `{ rating, comment }`.
- `PATCH /api/reviews/:reviewId/visibility` (Admin only): Ẩn hoặc hiện một đánh giá `{ isVisible: boolean }`.

---

# 7. MODULE 6: QUẢN TRỊ & THỐNG KÊ DOANH THU (ADMIN DASHBOARD & ANALYTICS)

### 7.1. Giới thiệu & Phạm vi
- **Mục tiêu:** Cung cấp bức tranh toàn cảnh về hoạt động kinh doanh, báo cáo dòng tiền và tình trạng bán hàng giúp người quản lý đưa ra quyết định nhập hàng, tiếp thị kịp thời.
- **Tác nhân:** Quản trị viên hệ thống (Admin).
- **Phạm vi chức năng:**
  - Thống kê các chỉ số kinh doanh quan trọng (KPI cards): Tổng doanh thu lũy kế, Tổng số đơn hàng thành công, Tổng số khách hàng đăng ký, Số lượng sản phẩm đang kinh doanh.
  - Báo cáo biến động doanh thu theo từng tháng trong năm (Biểu đồ cột / đường Recharts).
  - Thống kê cơ cấu trạng thái đơn hàng (Pie Chart: Tỷ lệ Chờ xử lý, Đang giao, Thành công, Đã hủy).
  - Bảng xếp hạng Top sản phẩm bán chạy nhất (Top-selling products theo số lượng và doanh số).

### 7.2. Phân tích Ca sử dụng (Use Case Analysis)
- `UC-ADM-01`: Xem báo cáo Dashboard tổng quan (Summary Dashboard).
- `UC-ADM-02`: Xem biểu đồ doanh thu theo năm/tháng (Revenue Analytics).
- `UC-ADM-03`: Xem báo cáo tỷ lệ trạng thái đơn hàng (Order Status Distribution).
- `UC-ADM-04`: Xem danh sách Top 10 sản phẩm bán chạy nhất (Top Best Sellers).

### 7.3. Thiết kế Kỹ thuật Xử lý Dữ liệu Thống kê (Data Aggregation Design)
Hệ thống sử dụng các hàm gom nhóm tổng hợp (Aggregation & Group By) của SQL / Prisma để tối ưu tốc độ truy vấn:

1. **Doanh thu chỉ tính trên các đơn hàng thành công:**
   ```sql
   SELECT SUM(total_amount) 
   FROM orders 
   WHERE status IN ('PAID', 'DELIVERED');
   ```

2. **Doanh thu theo từng tháng trong năm:**
   ```sql
   SELECT 
     EXTRACT(MONTH FROM created_at) AS month, 
     SUM(total_amount) AS revenue,
     COUNT(id) AS order_count
   FROM orders
   WHERE EXTRACT(YEAR FROM created_at) = :year 
     AND status IN ('PAID', 'DELIVERED')
   GROUP BY EXTRACT(MONTH FROM created_at)
   ORDER BY month ASC;
   ```

3. **Top sản phẩm bán chạy nhất:**
   ```sql
   SELECT 
     pv.product_id, 
     p.name, 
     SUM(oi.quantity) AS total_sold,
     SUM(oi.quantity * oi.price_snapshot) AS total_revenue
   FROM order_items oi
   JOIN product_variants pv ON oi.variant_id = pv.id
   JOIN products p ON pv.product_id = p.id
   JOIN orders o ON oi.order_id = o.id
   WHERE o.status IN ('PAID', 'DELIVERED')
   GROUP BY pv.product_id, p.name
   ORDER BY total_sold DESC
   LIMIT 10;
   ```

### 7.4. Thiết kế Động (Sequence Diagram - Tải Dashboard Admin)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Quản trị viên
    participant UI as Admin Dashboard Page
    participant AdminCtrl as Admin Controller
    participant AdminSvc as Admin Service
    participant DB as PostgreSQL

    Admin->>UI: Truy cập đường dẫn /admin/dashboard
    UI->>AdminCtrl: GET /api/admin/dashboard (Header: Bearer Token)
    AdminCtrl->>AdminCtrl: Middleware verify ADMIN role
    AdminCtrl->>AdminSvc: getDashboardSummary()
    AdminSvc->>DB: Thực hiện Promise.all([Đếm User, Đếm Sản phẩm, Tính Tổng Doanh thu, Đếm Đơn PENDING])
    DB-->>AdminSvc: Trả về kết quả tổng hợp
    AdminSvc-->>AdminCtrl: Return summary data
    AdminCtrl-->>UI: Response 200 OK (JSON)
    UI->>AdminCtrl: GET /api/admin/revenue?year=2026 & GET /api/admin/top-products
    AdminCtrl->>AdminSvc: Lấy dữ liệu biểu đồ và Top sản phẩm
    AdminSvc->>DB: Query Aggregations
    DB-->>AdminSvc: Trả về dữ liệu 12 tháng và Top 10 sản phẩm
    AdminSvc-->>AdminCtrl: Return chart datasets
    AdminCtrl-->>UI: Response 200 OK
    UI-->>Admin: Render biểu đồ doanh thu Recharts và bảng KPI Cards
```

### 7.5. Thiết kế API Endpoints
- `GET /api/admin/dashboard` (Admin only): Lấy các chỉ số tổng quan (Tổng doanh thu, đơn hàng, khách hàng, sản phẩm).
- `GET /api/admin/revenue?year=2026` (Admin only): Doanh thu và số lượng đơn hàng chia theo 12 tháng của năm.
- `GET /api/admin/top-products?limit=10` (Admin only): Danh sách sản phẩm bán chạy nhất.
- `GET /api/admin/order-stats` (Admin only): Số lượng đơn phân bố theo từng trạng thái.

---

# 8. TỔNG KẾT & MA TRẬN TRUY VẾT YÊU CẦU (TRACEABILITY MATRIX)

Ma trận dưới đây thể hiện sự tương ứng chặt chẽ giữa các Module, Ca sử dụng, Bảng CSDL và API phụ trách:

| Module | Use Case chính | Bảng CSDL liên quan | API Endpoints đại diện |
|---|---|---|---|
| **1. Xác thực & Phân quyền** | Đăng ký, Đăng nhập, Silent Refresh, Quản lý địa chỉ | `users`, `refresh_tokens`, `addresses` | `POST /api/auth/register`<br>`POST /api/auth/login`<br>`POST /api/auth/refresh-token` |
| **2. Sản phẩm & Biến thể** | Lọc đa biến thể (RAM/ROM/Màu), Quản lý hàng hóa, Upload ảnh CDN | `brands`, `categories`, `products`, `product_variants`, `product_images` | `GET /api/products`<br>`GET /api/products/:slug`<br>`POST /api/products/:id/variants` |
| **3. Giỏ hàng** | Thêm biến thể, Kiểm tra tồn kho, Tăng/giảm số lượng | `carts`, `cart_items` | `GET /api/cart`<br>`POST /api/cart/items`<br>`PUT /api/cart/items/:id` |
| **4. Đặt hàng & Thanh toán** | Snapshot giá, Trừ tồn kho, Tích hợp VNPay / MoMo / SePay, Webhook | `orders`, `order_items`, `payments` | `POST /api/orders`<br>`GET /api/orders/my`<br>`POST /api/orders/webhook/vnpay` |
| **5. Đánh giá sản phẩm** | Chấm điểm sao (1-5), Bình luận, Kiểm duyệt ẩn/hiện | `reviews` | `GET /api/products/:id/reviews`<br>`POST /api/products/:id/reviews` |
| **6. Thống kê & Quản trị** | Biểu đồ doanh thu 12 tháng, Top bán chạy, Phân bố trạng thái | `orders`, `order_items`, `products`, `users` | `GET /api/admin/dashboard`<br>`GET /api/admin/revenue`<br>`GET /api/admin/top-products` |

---
*Tài liệu được tổng hợp và chuẩn hóa dựa trên mã nguồn thực tế và cơ sở dữ liệu của dự án MobileStore.*
