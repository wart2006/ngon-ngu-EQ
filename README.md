# Ngôn ngữ và EQ — Cánh Cam Books

Website giới thiệu chương trình học, đội ngũ giáo viên, luyện thi, lịch khai giảng, kho đề thi & đáp án và đăng ký tư vấn. Dự án chạy trực tiếp bằng HTML/CSS/JS thuần (mở trực tiếp bằng trình duyệt, không cần build).

## Cấu trúc thư mục

```text
d:\baitap\
├── index.html                    # Trang chủ
├── gioi-thieu.html               # Giới thiệu (Về chúng tôi)
├── doi-ngu-giao-vien.html        # Danh sách đội ngũ giáo viên
├── chi-tiet-giao-vien.html       # Hồ sơ chi tiết từng giáo viên (?id=1..9)
├── chuong-trinh-hoc.html         # Tổng quan chương trình học
├── tieu-hoc.html                 # Chương trình Tiểu học
├── thcs.html                     # Chương trình THCS
├── thpt.html                     # Chương trình THPT
├── luyen-thi.html                # Luyện thi
├── lich-khai-giang.html          # Lịch khai giảng
├── goc-hoc-tap.html              # Góc học tập
├── de-thi.html                   # Kho đề thi & đáp án (lọc theo cấp, loại đề, từ khóa)
├── lien-he.html                  # Liên hệ & Đăng ký nhận tư vấn
│
├── assets/                       # Tài nguyên code dùng chung toàn website
│   ├── css/
│   │   ├── styles.css            # Entrypoint nạp 6 module CSS bên dưới
│   │   └── modules/              # 01-base-layout → 06-enhancements (tách gọn theo miền)
│   └── js/
│       ├── main.js               # Menu mobile, tìm kiếm, bộ lọc khóa học, carousel, modal video, form liên hệ
│       ├── cms-apply.js          # Áp dụng nội dung CMS an toàn (khóa bố cục)
│       └── site-enhancements.js  # Prefill khóa học, popup bài viết (?bai=), thanh liên hệ nhanh, FAQ, lộ trình 3 bước
│
├── partials/                     # Nguồn chung duy nhất cho Header & Footer
│   ├── header.html
│   └── footer.html
│
├── scripts/                      # Công cụ đồng bộ tĩnh (không cần build bundler)
│   ├── sync-layout.js            # Đồng bộ Header/Footer ra 14 trang HTML (--check để kiểm tra lệch)
│   └── sync-seo.js               # Đồng bộ canonical, og:url, og:image tuyệt đối, JSON-LD, sitemap.xml, robots.txt
│
├── src/                          # Mã nguồn chia theo từng tính năng lớn
│   ├── admin/                    # Trang quản trị tách module (auth, store, leads-panel, exams-panel, modals)
│   ├── teacher-detail/           # Module trang Chi tiết giáo viên
│   │   ├── teachers-api.js       # Dữ liệu 9 giáo viên & API tư vấn
│   │   └── teacher-detail.page.js# Render hồ sơ, tabs, form tư vấn & danh sách giáo viên khác
│   └── exam-bank/                # Module trang Đề thi và đáp án
│       ├── exams-api.js          # Dữ liệu 18 đề thi, API lọc & tạo file tải về (.txt)
│       ├── exam-bank.store.js    # Quản lý state lọc & đồng bộ URL (?cap=, ?loai=, ?q=)
│       ├── exam-bank.page.js     # Điều phối trang Đề thi
│       ├── exam-bank.layout.css  # Bố cục 2 cột của trang Đề thi
│       └── components/
│           ├── ExamFilterSidebar/# Cột lọc cấp học, phân loại đề & nút Xóa lọc
│           ├── ExamSearchToolbar/# Ô tìm kiếm (debounce) & tổng số đề hiển thị
│           ├── ExamList/         # Danh sách dòng đề thi (ExamRowItem) & EmptyState
│           └── ExamDetailModal/  # Hộp thoại xem đề, bật/tắt đáp án & tải đề (.txt)
│
├── cv/                           # Kho hình ảnh & favicon
├── tests/                        # Kiểm thử tự động cho API & Store (chạy bằng Node)
│   ├── exams-api.test.js
│   ├── exam-bank-store.test.js
│   └── teachers-api.test.js
└── tasks/                        # Tài liệu kế hoạch & checklist triển khai
```

## Kiểm thử & Đồng bộ nhanh bằng Node

```powershell
# Chạy toàn bộ bộ kiểm thử (API, Store, Admin, SEO, Layout, UI Contracts)
Get-ChildItem tests\*.test.js | ForEach-Object { node $_.FullName }

# Đồng bộ Header/Footer sau khi sửa partials/header.html hoặc partials/footer.html
node scripts\sync-layout.js

# Cập nhật domain thật cho SEO (canonical, og:image, sitemap.xml, robots.txt, JSON-LD)
$env:SITE_BASE_URL="https://domain-cua-ban.vn"; node scripts\sync-seo.js
```
