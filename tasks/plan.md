# Implementation Plan: Kiến trúc Component & Chia nhỏ tác vụ Trang Đề thi và Đáp án (`de-thi.html`)

## 1. Overview
Tái cấu trúc trang **Đề thi và đáp án** ([de-thi.html](../de-thi.html)) theo hướng module hóa component (colocated components, mỗi file ≤ 200 dòng), quản lý state rõ ràng theo 4 tầng (URL State, Page Store, Local UI State, Data Contract) và chia nhỏ thành các lát cắt dọc (vertical slices) có thể code, kiểm thử và nghiệm thu độc lập mà không làm gián đoạn website hiện tại.

---

## 2. Cấu trúc thư mục Component đề xuất (`frontend-ui-engineering`)

Tổ chức theo nguyên tắc **Colocation** (gắn mã JS và CSS ngay cạnh nhau theo từng component) và **tách biệt Data/Contract khỏi Presentation**:

```text
d:\baitap\
├── de-thi.html                                 # Entry shell (Header, Breadcrumb, Landmarks, Footer)
├── styles.css                                  # Design tokens toàn site + Header/Footer dùng chung
├── exams-api.js                                # Data & Contract layer (lọc, phân trang, tải đề .txt)
├── tasks/
│   ├── plan.md                                 # Tài liệu kiến trúc & kế hoạch triển khai
│   └── todo.md                                 # Danh sách task & checkpoint kiểm thử
└── src/
    └── exam-bank/
        ├── exam-bank.store.js                  # State container (URL sync + Pub/Sub store)
        ├── exam-bank.page.js                   # Page orchestrator nối Store ↔ ExamsAPI ↔ Components
        ├── exam-bank.layout.css                # Layout workspace 2 cột, breakpoints & reduced-motion
        └── components/
            ├── ExamFilterSidebar/
            │   ├── ExamFilterSidebar.js        # Lọc cấp học (tablist), phân loại đề, số đề/trang, Xóa lọc
            │   └── ExamFilterSidebar.css
            ├── ExamSearchToolbar/
            │   ├── ExamSearchToolbar.js        # Ô tìm kiếm có debounce + đếm kết quả + số trang
            │   └── ExamSearchToolbar.css
            ├── ExamList/
            │   ├── ExamList.js                 # Container danh sách dòng + EmptyState
            │   ├── ExamRowItem.js              # Presentation 1 dòng đề thi (icon, badge, meta, hành động)
            │   └── ExamList.css
            ├── ExamPagination/
            │   ├── ExamPagination.js           # Điều hướng Trước / số trang 1..N / Sau
            │   └── ExamPagination.css
            └── ExamDetailModal/
                ├── ExamDetailModal.js          # Xem đề, bật/tắt đáp án, tải file .txt, focus management
                └── ExamDetailModal.css
```

### Quy ước thiết kế component
- **Mỗi component 1 trách nhiệm duy nhất** (`ExamRowItem` chỉ render 1 dòng đề và phát callback `onView`/`onDownload`, không tự gọi API hay tự sửa URL).
- **Thành phần hóa (Composition over Configuration):** `ExamList` kết hợp `ExamRowItem` và khối `EmptyState`, không dồn mọi logic vào 1 hàm khổng lồ như khối 450 dòng hiện tại trong `script.js`.
- **Giữ dưới 200 dòng/file:** Đảm bảo dễ đọc, dễ sửa và dễ kiểm thử từng phần độc lập.

---

## 3. Chiến lược quản lý State (`frontend-ui-engineering`)

Chọn mô hình state đơn giản nhất nhưng chặt chẽ, phân tách 4 tầng rõ ràng:

| Tầng State | Vị trí lưu | Các trường dữ liệu | Vai trò & Quy tắc |
|---|---|---|---|
| **1. URL State** | `window.location.search` (`URLSearchParams`) | `cap`, `loai`, `q`, `page`, `size` | Nguồn chân lý (source of truth) khi mở từ `goc-hoc-tap.html?cap=tieu-hoc`, hỗ trợ reload & chia sẻ link. Đồng bộ 1 chiều qua `history.replaceState` có `try/catch` cho `file:///`. |
| **2. Page Store (Lifted State)** | `src/exam-bank/exam-bank.store.js` | `{ level, category, query, page, pageSize }` | Store Pub/Sub nhẹ (`getState`, `setFilter`, `setPage`, `reset`, `subscribe`). **Bất biến quan trọng:** gọi `setFilter` luôn tự động đặt `page = 1`. |
| **3. Derived Data State** | Tính trực tiếp từ `ExamsAPI.listExams(state)` | `items`, `pagination`, `levelCounts`, `hasActiveFilters` | **Không lưu trùng trong state** để tránh lệch dữ liệu giữa thanh đếm, danh sách và phân trang. |
| **4. Local UI State** | Riêng trong từng component | `ExamDetailModal`: `isOpen`, `activeExam`, `isAnswerOpen`, `lastTriggerEl`<br>`ExamSearchToolbar`: `debounceTimer` | Không đẩy lên Store chung để tránh re-render toàn danh sách khi chỉ mở/đóng đáp án hoặc gõ dở từ khóa. |

### Luồng dữ liệu một chiều (Unidirectional Data Flow)
```text
User Action (Click cấp / Gõ tìm / Đổi trang)
        │
        ▼
exam-bank.store.js  ──(sync)──►  URLSearchParams (?cap=...&page=...)
        │
   (notify subscribers)
        ▼
exam-bank.page.js  ──(query)──►  ExamsAPI.listExams(state)
        │
   (render pure props)
        ├──► ExamFilterSidebar (active level/category, counts, reset visibility)
        ├──► ExamSearchToolbar (result range, page summary)
        ├──► ExamList / ExamRowItem (items or EmptyState)
        └──► ExamPagination (page numbers, prev/next disabled state)
```

---

## 4. Architecture Decisions
1. **Tương thích mở trực tiếp bằng `file:///` (Zero-build Vanilla JS):**
   - Trình duyệt chặn ES Modules (`<script type="module">`) khi mở file cục bộ qua `file:///`. Vì vậy các file trong `src/exam-bank/` nên đăng ký qua namespace gọn `window.ExamBank = window.ExamBank || {}` (IIFE pattern giống `exams-api.js`) và nạp bằng `<script defer>` theo thứ tự phụ thuộc. Nếu sau này chuyển sang Vite/React, chỉ cần thay vỏ IIFE bằng `export/import` mà giữ nguyên cấu trúc thư mục và hợp đồng props.
2. **Render DOM an toàn (`createElement` + `textContent`):**
   - Không nối chuỗi `innerHTML` với dữ liệu động để tránh lỗi XSS và giữ hiệu năng ổn định.
3. **Chuẩn hóa khả năng truy cập WCAG 2.2 AA:**
   - `ExamFilterSidebar`: hỗ trợ WAI-ARIA `tablist` (`↑`/`↓`/`←`/`→`, `Home`/`End`, roving `tabindex`).
   - `ExamDetailModal`: quản lý focus khi mở/đóng, đóng bằng `Escape` và click backdrop, `aria-expanded` cho nút bật/tắt đáp án.
   - Độ tương phản ≥ 4.5:1, `:focus-visible` rõ ràng và `@media (prefers-reduced-motion: reduce)`.

---

## 5. Dependency Graph (Thứ tự xây dựng từ nền tảng lên UI)

```text
[Task 1] exams-api.js (Data + Contract + Node tests)
    │
    ├──► [Task 2] exam-bank.store.js (URL State + Pub/Sub Store)
    │        │
    │        ├──► [Task 3] ExamList + ExamRowItem + Layout Shell  ──┐
    │        ├──► [Task 4] ExamFilterSidebar (Cấp, Loại, Size)      ├──► [Task 7] Tích hợp, A11y,
    │        └──► [Task 5] ExamSearchToolbar + ExamPagination       │             Responsive & Dọn code cũ
    │                                                               │
    └──► [Task 6] ExamDetailModal (Xem đề, Đáp án, Tải .txt) ───────┘
```

### Cơ hội làm song song (Parallelization)
- **Bắt buộc tuần tự:** Task 1 → Task 2 (nền tảng hợp đồng & store).
- **Có thể làm song song sau Checkpoint 1:** Task 3, Task 4, Task 5, và Task 6 (vì đã chốt contract của `ExamsAPI` và `ExamBankStore`).
- **Tuần tự cuối cùng:** Task 7 (tích hợp dọn bỏ đoạn code trùng trong `script.js` và `styles.css`, kiểm tra A11y & responsive).

---

## 6. Risks and Mitigations

| Rủi ro | Mức độ | Cách giảm thiểu |
|---|---|---|
| Mở trực tiếp `file:///D:/baitap/de-thi.html` bị lỗi CORS nếu dùng `<script type="module">` | Cao | Dùng mẫu IIFE + namespace `window.ExamBank` và nạp bằng thẻ `<script>` tuần tự. |
| `history.replaceState` ném lỗi bảo mật trên một số trình duyệt khi chạy `file:///` | Trung bình | Bọc `syncUrlState()` trong `try/catch`; nếu không ghi URL được vẫn giữ state hoạt động bình thường trong bộ nhớ. |
| CSS bị chồng chéo giữa `styles.css` cũ và CSS tách theo component | Trung bình | Giữ tiền tố `.ex-*` nhất quán và chỉ xóa đoạn CSS cũ ở Task 7 sau khi đã xác minh giao diện mới chạy đủ. |
| Trình duyệt giữ cache file JS/CSS cũ khi reload | Thấp | Gắn tham số phiên bản `?v=...` cho thẻ `<link>` và `<script>` trong `de-thi.html`. |

---

## 7. Open Questions (Cần xác nhận trước khi bắt tay vào tách code)
1. Bạn muốn giữ dự án ở dạng **HTML/CSS/JS thuần mở trực tiếp bằng `file:///`** (dùng namespace `window.ExamBank`), hay muốn chuyển sang **Vite / React** để dùng ES Modules (`import`/`export`)?
2. Bạn có muốn bổ sung thêm **lọc theo lớp cụ thể** (Lớp 1–12) hoặc **lọc theo năm học** trong `ExamFilterSidebar` ngay ở đợt tách component này không?

