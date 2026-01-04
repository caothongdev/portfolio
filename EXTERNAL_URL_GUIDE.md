# Hướng Dẫn Sử Dụng Tính Năng Sách với External URL

## Tổng Quan
Tính năng sách đã được cập nhật để hỗ trợ liên kết đến các trang web riêng biệt cho từng cuốn sách. Điều này giúp bạn:
- Tách biệt nội dung sách ra các trang web độc lập
- Giảm tải cho website chính
- Linh hoạt trong việc quản lý và phát triển nhiều trang web sách

## Cách Thức Hoạt Động

### 1. Thêm Sách Mới
Khi thêm sách mới trong trang Admin (/admin/books/new):
- **Điền thông tin cơ bản**: Tên sách, tác giả, ảnh bìa, v.v.
- **Trường "Liên kết đến trang web sách riêng"**: Đây là trường mới quan trọng
  - Nếu **để trống**: Sách sẽ hiển thị chi tiết trên website này (trang /books/[slug])
  - Nếu **điền URL**: Người đọc sẽ được chuyển đến trang web riêng khi click vào sách

### 2. Hiển Thị Trên Website

#### Trang Chủ (Books Section)
- Hiển thị 3 cuốn sách mới nhất
- Nút "Xem chi tiết" nếu có external URL, hoặc "Read summary" nếu không có
- Click vào sẽ mở trang web riêng trong tab mới (nếu có external URL)

#### Trang /books
- Hiển thị tất cả sách đã xuất bản
- Card sách có thể filter theo category
- Click vào card sẽ:
  - Mở external URL trong tab mới (nếu có)
  - Hoặc mở trang chi tiết nội bộ (nếu không có external URL)

#### Trang Admin
- Nút "View" (icon mắt) sẽ mở external URL nếu có
- Nút "Edit" để chỉnh sửa thông tin sách kể cả external URL

## Cập Nhật Database

Để áp dụng tính năng này vào database Supabase, chạy migration:

```sql
-- File: supabase/migrations/004_add_external_url_to_books.sql
ALTER TABLE books ADD COLUMN IF NOT EXISTS external_url TEXT;
CREATE INDEX IF NOT EXISTS idx_books_external_url ON books(external_url) WHERE external_url IS NOT NULL;
COMMENT ON COLUMN books.external_url IS 'URL to external website with detailed book review/summary';
```

### Cách Chạy Migration
1. Đăng nhập vào Supabase Dashboard
2. Vào SQL Editor
3. Copy nội dung file `supabase/migrations/004_add_external_url_to_books.sql`
4. Chạy query

## Ví Dụ Sử Dụng

### Trường Hợp 1: Sách với External URL
```
Tên sách: Atomic Habits
Tác giả: James Clear
External URL: https://sachatomichabits.com
→ Khi click vào sách, sẽ mở https://sachatomichabits.com trong tab mới
```

### Trường Hợp 2: Sách Không Có External URL
```
Tên sách: Deep Work
Tác giả: Cal Newport
External URL: (để trống)
→ Khi click vào sách, sẽ mở trang /books/deep-work trên website này
```

## Lợi Ích

### 1. Tối Ưu Performance
- Website chính nhẹ hơn do không phải load nhiều nội dung sách
- Mỗi website sách riêng có thể tối ưu riêng

### 2. SEO Tốt Hơn
- Mỗi cuốn sách có domain/subdomain riêng
- Dễ dàng optimize SEO cho từng cuốn sách

### 3. Quản Lý Linh Hoạt
- Có thể update/maintain từng website sách độc lập
- Dễ dàng scale khi có nhiều sách

### 4. Trải Nghiệm Người Dùng
- Mỗi sách có thể có thiết kế và tính năng riêng
- Tạo giá trị cao hơn cho người đọc

## Files Đã Được Cập Nhật

1. **src/types/book.ts** - Thêm trường `external_url` vào interface
2. **src/components/sections/books.tsx** - Cập nhật link để sử dụng external URL
3. **src/app/books/page.tsx** - Cập nhật trang danh sách sách
4. **src/app/admin/books/new/page.tsx** - Thêm input field cho external URL
5. **src/app/admin/books/edit/[slug]/page.tsx** - Trang edit sách (mới tạo)
6. **src/app/admin/books/page.tsx** - Cập nhật nút View
7. **supabase/migrations/004_add_external_url_to_books.sql** - Migration SQL

## Gợi Ý Phát Triển

### Tạo Website Sách Riêng
Bạn có thể tạo các website riêng cho từng cuốn sách với:
- **Domain**: sachatomichabits.com, sachdeepwork.com, etc.
- **Subdomain**: atomichabits.yoursite.com, deepwork.yoursite.com
- **Framework**: Next.js, WordPress, hoặc bất kỳ platform nào
- **Host**: Vercel, Netlify, hoặc bất kỳ hosting nào

### Template Website Sách
Mỗi website sách nên có:
- Trang chủ với tổng quan sách
- Chi tiết tóm tắt
- Key takeaways
- Quotes nổi bật
- Form đăng ký newsletter (nếu muốn)
- Link mua sách (affiliate)

## Câu Hỏi Thường Gặp

**Q: Tôi có nên điền external URL cho tất cả sách không?**
A: Không nhất thiết. Chỉ điền cho những cuốn sách bạn đã tạo trang web riêng. Những sách khác có thể để trống và sử dụng trang chi tiết nội bộ.

**Q: External URL có thể là gì?**
A: Bất kỳ URL nào - có thể là domain riêng, subdomain, hoặc thậm chí link đến Medium, Notion, v.v.

**Q: Làm sao để chuyển từ internal sang external URL?**
A: Vào trang Admin → Books → Edit sách đó → Điền external URL → Lưu. Ngay lập tức người dùng sẽ được chuyển đến external URL khi click.

## Liên Hệ
Nếu có thắc mắc hoặc cần hỗ trợ, vui lòng liên hệ qua trang Contact.
