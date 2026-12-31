# 🎨 Portfolio - Hoàng Cao Thống

[🔗 Live Preview](https://caothong.is-a.dev/)

Portfolio cá nhân hiện đại với Next.js 15, TypeScript, và Tailwind CSS. Tích hợp admin panel để quản lý blog và nội dung.

## 👨‍💻 Về tôi

**Hoàng Cao Thống**, 17 tuổi - Lập trình viên trẻ với tham vọng xây dựng thương hiệu cá nhân và tự do tài chính.

- 🎯 **Mục tiêu**: Trở thành entrepreneur công nghệ
- 🚀 **Chuyên môn**: Full-Stack Web Development
- 📚 **Học tập**: System Design, Product Thinking, Business Logic
- 🌟 **Định hướng**: Kết hợp lập trình với tư duy kinh doanh

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **UI Components**: ShadCN UI
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion, GSAP
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Analytics**: Vercel Analytics, Speed Insights
- **Deployment**: Vercel

## ✨ Tính năng chính

### 🎨 Giao diện người dùng
- ✅ Responsive Design cho mọi thiết bị
- ✅ Dark/Light Mode với next-themes
- ✅ Smooth Animations (Framer Motion & GSAP)
- ✅ Custom Cursor với hiệu ứng đặc biệt
- ✅ Grid Pattern Background động
- ✅ Modern UI với ShadCN Components

### 🔐 Admin Panel
- ✅ Blog & Book Management lưu trong Neon Postgres (CRUD operations)
- ✅ Rich Text Editor cho nội dung
- ✅ Image Upload & Management
- ✅ Đăng nhập server-side với NextAuth + bcrypt
- ✅ Rate limiting cho đăng nhập (5 lần / 15 phút)
- ✅ API ghi dữ liệu yêu cầu admin session
- ✅ Confirmation Dialogs
- ✅ Toast Notifications

### 🚀 Performance & SEO
- ✅ SEO Optimized (Metadata, OpenGraph)
- ✅ Image Optimization (WebP/AVIF)
- ✅ PWA Ready (manifest.json)
- ✅ Security Headers (CSP, X-Frame-Options)
- ✅ Vercel Analytics tích hợp
- ✅ Speed Insights

### 📝 Blog System
- ✅ Dynamic Blog Detail Pages
- ✅ Category & Tags Support
- ✅ Draft/Published Status
- ✅ Lưu trong Neon Postgres (hiển thị với mọi khách truy cập)
- ✅ View Counter
- ✅ Search & Filter

## 📦 Cài đặt

```bash
# Clone repository
git clone https://github.com/caothongdev/portfolio.git
cd portfolio

# Cài đặt dependencies
bun install

# Tạo file environment
cp .env.example .env.local

# Chạy development server
bun run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem kết quả.

## 🔧 Environment Variables

Tạo file `.env.local`:

```env
# Neon Postgres
DATABASE_URL=postgresql://...@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://...@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require

# NextAuth
NEXTAUTH_SECRET=... # openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Email (optional)
CONTACT_EMAIL=caothongdev@gmail.com
```

Có thể tạo/link project Neon bằng CLI (`neon projects create`, `neon link`) để tự ghi các biến database vào `.env.local`. Sau đó chạy migration và tạo tài khoản admin bằng:

```bash
bun run db:migrate
```

Sau đó tạo tài khoản admin bằng:

```bash
ADMIN_EMAIL=you@example.com \
ADMIN_PASSWORD="a-long-random-password-123" \
bun run admin:create
```

Mật khẩu admin không được seed sẵn trong SQL và không bao giờ dùng biến `NEXT_PUBLIC_*`.
Xem `.env.example` để biết tất cả các biến môi trường có sẵn.

## 📁 Cấu trúc dự án

```
portfolio/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── admin/        # Admin panel
│   │   ├── api/          # API routes
│   │   ├── blogs/        # Blog pages
│   │   └── projects/     # Projects page
│   ├── components/       # React components
│   │   ├── sections/     # Page sections
│   │   ├── ui/           # UI components
│   │   └── navbar/       # Navigation
│   ├── lib/              # Utilities
│   ├── types/            # TypeScript types
│   ├── hooks/            # Custom hooks
│   └── assets/           # Static assets
├── public/               # Public files
│   ├── images/           # Images
│   ├── icons/            # Icons & favicons
│   └── manifest.json     # PWA manifest
├── proxy.ts              # Next.js 16 proxy (admin route protection)
└── scripts/              # Utility scripts (e.g. create-admin)
```

## 🛠️ Scripts

```bash
bun run dev          # Start development server
bun run build        # Build for production
bun run start        # Start production server
bun run lint         # Run ESLint
bun run format       # Format code with Prettier
bun run typecheck    # Check TypeScript types
bun run admin:create # Create or rotate the admin account
```

## 🔒 Admin Panel

Admin panel được ẩn khỏi thanh điều hướng công khai và không được index bởi
công cụ tìm kiếm. Truy cập trực tiếp tại `/admin` (sẽ chuyển tới `/admin/login`).

- Đăng nhập bằng email + mật khẩu admin đã tạo bằng `bun run admin:create`.
- Mật khẩu được hash bằng bcrypt phía server; session dùng NextAuth JWT (24 giờ).
- Tất cả API ghi dữ liệu (`/api/books`, `/api/blogs`, `/api/upload`,
  `/api/admin/password`) đều kiểm tra admin session.
- Mọi truy cập database đi qua server bằng `DATABASE_URL` (không có public key
  hay secret nào được bundle ra client); API tự lọc draft và kiểm tra session.
- Đổi mật khẩu trong `/admin/settings`.

### Tính năng Admin:
- ✅ Quản lý blogs (lưu Neon Postgres, publish hiển thị công khai)
- ✅ Tạo/sửa/xóa blog posts
- ✅ Quản lý sách
- ✅ Upload hình ảnh
- ✅ Rich text editor
- ✅ Draft/Publish workflow

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
bun add -g vercel

# Deploy
vercel
```

Hoặc kết nối GitHub repo với Vercel để tự động deploy.

### Environment Variables trong Production

Đảm bảo set các biến sau trong Vercel dashboard:
- `DATABASE_URL` (pooled), `DATABASE_URL_UNPOOLED` (dùng cho migration/admin script)
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
- `NEXT_PUBLIC_SITE_URL`
- Các biến email service (nếu dùng)

Tạo tài khoản admin bằng `bun run admin:create` với `ADMIN_EMAIL` và `ADMIN_PASSWORD`
(variables này chỉ cần khi chạy script, không cần đưa lên runtime).

## 📝 Sử dụng

### Thêm Blog mới

1. Truy cập `/admin` và đăng nhập bằng email/mật khẩu admin
2. Click "Create new blog"
3. Điền thông tin và nội dung
4. Chọn trạng thái "Published" để hiển thị công khai
5. Click "Create blog"

### Tùy chỉnh nội dung

Edit file `src/app/data.ts` để thay đổi:
- Thông tin cá nhân
- Kinh nghiệm làm việc
- Dự án
- Kỹ năng
- Liên kết mạng xã hội

## 🎨 Customization

### Màu sắc

Edit `tailwind.config.ts` để thay đổi theme:

```ts
theme: {
  extend: {
    colors: {
      primary: { ... },
      secondary: { ... },
    }
  }
}
```

### Fonts

Thay đổi font trong `src/app/layout.tsx`:

```ts
import { YourFont } from "next/font/google";
```

## 🐛 Troubleshooting

### Build lỗi

```bash
# Clear cache
rm -rf .next node_modules
bun install
bun run build
```

### TypeScript errors

```bash
bun run typecheck
```

### Linting issues

```bash
bun run lint:fix
```

## 📄 License

MIT License - Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 🤝 Contributing

Contributions, issues và feature requests được chào đón!

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

## 📞 Liên hệ

**Hoàng Cao Thống**

- Website: [caothong.is-a.dev](https://caothong.is-a.dev)
- Email: caothongdev@gmail.com
- GitHub: [@caothongdev](https://github.com/caothongdev)
- LinkedIn: [caothongdev](https://www.linkedin.com/in/caothongdev)
- YouTube: [@caothongdev](https://youtube.com/@caothongdev)

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [ShadCN UI](https://ui.shadcn.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)
- [Vercel](https://vercel.com/)

---

⭐ **Star repository này nếu bạn thấy hữu ích!**

Made with ❤️ by Hoàng Cao Thống
