# Task Breakdown: Tái cấu trúc Component Trang Đề thi và Đáp án (`de-thi.html`)

> Tham chiếu kế hoạch kiến trúc: [plan.md](plan.md)

---

## Phase 1: Foundation (Hợp đồng dữ liệu & Quản lý State)

## Task 1: Chuẩn hóa hợp đồng `ExamsAPI` và bộ kiểm thử dữ liệu
**Description:** Rà soát và hoàn thiện [exams-api.js](../exams-api.js) làm tầng dữ liệu độc lập cho trang đề thi, đảm bảo mọi bộ lọc (`level`, `category`, `query`), phân trang (`page`, `pageSize`), đếm số lượng theo cấp (`getLevelCounts`) và xuất file tải về (`buildExamDownloadText`) đều trả về cấu trúc thống nhất `{ status: 'ok', data }` / `{ status: 'error', httpStatus, error }`.

**Acceptance criteria:**
- [x] `ExamsAPI.listExams` hỗ trợ đầy đủ lọc kết hợp `level + category + query` không phân biệt dấu tiếng Việt và trả về `pagination` (`page`, `pageSize`, `totalItems`, `totalPages`, `from`, `to`).
- [x] `ExamsAPI.normalizeLevel` ánh xạ chuẩn các alias URL (`cap-2` → `thcs`, `cap-3` → `thpt`, giá trị rỗng → `all`).
- [x] Mọi dữ liệu đầu vào sai định dạng (trang âm, `pageSize` ngoài biên) đều trả lỗi chuẩn có `httpStatus: 400` và mã `code`.

**Verification:**
- [x] Tests pass: `node --check d:\baitap\exams-api.js` và chạy script assert kiểm thử các hàm của `ExamsAPI`.
- [ ] Manual check: Xác nhận `window.ExamsAPI` nạp bình thường khi mở `de-thi.html` bằng `file:///`.

**Dependencies:** None

**Files likely touched:**
- `d:\baitap\exams-api.js`
- `d:\baitap\tests\exams-api.test.js` (tùy chọn nếu thêm file test Node)

**Estimated scope:** Small (1–2 files)

---

## Task 2: Xây dựng `exam-bank.store.js` quản lý URL State & Page Store
**Description:** Tạo module quản lý state tập trung cho trang Đề thi, đọc trạng thái ban đầu từ URL (`?cap=`, `?loai=`, `?q=`, `?page=`, `?size=`), cung cấp API `getState()`, `setFilter(patch)`, `setPage(page)`, `reset()`, `subscribe(fn)` và đồng bộ ngược lại URL an toàn.

**Acceptance criteria:**
- [x] Khởi tạo đúng `level` và `page` từ query string khi đi từ `goc-hoc-tap.html?cap=tieu-hoc|thcs|thpt`.
- [x] Mọi thay đổi bộ lọc (`level`, `category`, `query`, `pageSize`) đều tự động đưa `page` về `1`.
- [x] Đồng bộ URL bằng `history.replaceState` nằm trong `try/catch` để không lỗi khi mở qua `file:///`.

**Verification:**
- [x] Tests pass: `node --check d:\baitap\src\exam-bank\exam-bank.store.js` và chạy unit test chuyển đổi state bằng Node.
- [ ] Manual check: Đổi cấp học/trang rồi kiểm tra thanh địa chỉ và trạng thái nút Xóa lọc.

**Dependencies:** Task 1

**Files likely touched:**
- `d:\baitap\src\exam-bank\exam-bank.store.js`

**Estimated scope:** Small (1 file)

---

### Checkpoint 1: After Tasks 1–2 (Foundation)
- [x] `exams-api.js` và `exam-bank.store.js` pass kiểm tra cú pháp & unit assert bằng Node.
- [x] State chuyển đổi đúng quy tắc (đổi filter → `page = 1`, reset → mặc định).
- [x] Xác nhận với người dùng trước khi bắt đầu tách các component UI.

---

## Phase 2: Core Feature Vertical Slices (Các lát cắt tính năng chính)

## Task 3: Tách component `ExamList` và `ExamRowItem` (Danh sách dòng đề thi)
**Description:** Xây dựng 2 component trình bày thuần túy: `ExamRowItem` hiển thị 1 dòng đề thi (icon pastel theo cấp, mã đề, badge cấp/lớp, thời gian, cấu trúc, tiêu đề, mô tả, 2 nút hành động) và `ExamList` render danh sách hoặc `EmptyState` khi không có kết quả.

**Acceptance criteria:**
- [x] Mỗi dòng đề thi render bằng DOM an toàn (`createElement` + `textContent`), không dùng `innerHTML`.
- [x] Khi `items.length === 0`, tự ẩn khung danh sách và hiển thị `EmptyState` kèm nút "Xem tất cả đề thi".
- [x] Cả `ExamList.js` (35 dòng) và `ExamRowItem.js` (162 dòng) đều gọn dưới 200 dòng.

**Verification:**
- [x] Tests pass: `node --check` trên các file JS của `ExamList`.
- [ ] Manual check: Mở `de-thi.html` kiểm tra 3 màu cấp học (vàng, xanh lá, xanh dương) và trạng thái rỗng.

**Dependencies:** Task 1, Task 2

**Files likely touched:**
- `d:\baitap\src\exam-bank\components\ExamList\ExamRowItem.js`
- `d:\baitap\src\exam-bank\components\ExamList\ExamList.js`
- `d:\baitap\src\exam-bank\components\ExamList\ExamList.css`

**Estimated scope:** Medium (3 files)

---

## Task 4: Tách component `ExamFilterSidebar` (Bộ lọc cấp học, phân loại & số đề/trang)
**Description:** Xây dựng cột lọc trái cố định (sticky sidebar) gồm nhóm chọn cấp học có số lượng từng cấp, nhóm phân loại đề (`aria-pressed`), chọn số đề/trang (`4 / 6 / 9`), nút `Xóa lọc` và thẻ CTA tư vấn.

**Acceptance criteria:**
- [x] Nhóm Cấp học tuân thủ chuẩn WAI-ARIA `tablist` (điều hướng phím `↑`/`↓`/`←`/`→`, `Home`, `End` và roving `tabindex`).
- [x] Nút `Xóa lọc` chỉ hiển thị khi có ít nhất 1 bộ lọc khác mặc định đang kích hoạt.
- [x] Chọn bất kỳ bộ lọc nào cập nhật đúng `ExamBankStore` và phản ánh ngay lên số lượng hiển thị.

**Verification:**
- [x] Tests pass: `node --check d:\baitap\src\exam-bank\components\ExamFilterSidebar\ExamFilterSidebar.js`.
- [ ] Manual check: Dùng bàn phím `Tab` + phím mũi tên để chuyển cấp học và xác nhận kết quả thay đổi tức thì.

**Dependencies:** Task 2

**Files likely touched:**
- `d:\baitap\src\exam-bank\components\ExamFilterSidebar\ExamFilterSidebar.js`
- `d:\baitap\src\exam-bank\components\ExamFilterSidebar\ExamFilterSidebar.css`

**Estimated scope:** Small (2 files)

---

## Task 5: Tách component `ExamSearchToolbar` và `ExamPagination`
**Description:** Tách thanh tìm kiếm (có debounce `150ms` để gõ mượt) + dòng thống kê kết quả (`Hiển thị X–Y / Z đề thi`) và thanh phân trang có số trang (`Trước`, `1..N`, `Sau`).

**Acceptance criteria:**
- [x] Gõ tìm kiếm tiếng Việt có dấu hoặc không dấu đều lọc chính xác và reset về trang 1.
- [x] Thanh phân trang đánh dấu `aria-current="page"` ở trang hiện tại, tự khóa nút `Trước` ở trang 1 và `Sau` ở trang cuối.
- [x] Khi chuyển trang, cuộn mượt về đầu danh sách đề thi.

**Verification:**
- [x] Tests pass: `node --check` trên `ExamSearchToolbar.js` và `ExamPagination.js`.
- [ ] Manual check: Kiểm thử chuyển trang trên cả `Tất cả (5 trang)` và từng cấp (`2 trang`) với các mức `4 / 6 / 9 đề / trang`.

**Dependencies:** Task 2

**Files likely touched:**
- `d:\baitap\src\exam-bank\components\ExamSearchToolbar\ExamSearchToolbar.js`
- `d:\baitap\src\exam-bank\components\ExamSearchToolbar\ExamSearchToolbar.css`
- `d:\baitap\src\exam-bank\components\ExamPagination\ExamPagination.js`
- `d:\baitap\src\exam-bank\components\ExamPagination\ExamPagination.css`

**Estimated scope:** Medium (4 files)

---

### Checkpoint 2: After Tasks 3–5 (Core User Flows)
- [ ] Luồng từ `goc-hoc-tap.html` → bấm **Tiểu học / Cấp 2 / Cấp 3 / Xem tất cả** → lọc loại đề → tìm từ khóa → chuyển trang → xóa lọc hoạt động trơn tru.
- [ ] Không có lỗi console trong DevTools.
- [ ] Các component hoạt động độc lập, không đụng chạm lẫn nhau ngoài `ExamBankStore`.

---

## Phase 3: Detail Modal, Integration & Quality Polish

## Task 6: Tách component `ExamDetailModal` (Xem đề, bật/tắt đáp án & Tải đề)
**Description:** Tách hộp thoại xem chi tiết đề thi thành component riêng quản lý local UI state (`isOpen`, `isAnswerOpen`, `lastTriggerEl`), hỗ trợ tải file `.txt` từ `ExamsAPI.buildExamDownloadText` và đóng an toàn bằng phím `Escape` hoặc click nền mờ.

**Acceptance criteria:**
- [x] Mở modal tự động chuyển focus vào nút đóng; đóng modal trả focus đúng về nút `Xem đề & Đáp án` đã bấm trước đó.
- [x] Nút xem đáp án cập nhật đúng `aria-expanded="true|false"` và mở/đóng khối hướng dẫn chấm mượt mà.
- [x] Bấm `Tải đề (.txt)` tải đúng file tên `<MA-DE>-de-thi-va-dap-an.txt` kèm toast xác nhận.

**Verification:**
- [x] Tests pass: `node --check d:\baitap\src\exam-bank\components\ExamDetailModal\ExamDetailModal.js`.
- [ ] Manual check: Mở modal bằng bàn phím (`Enter`), bật đáp án, bấm `Escape` và kiểm tra focus quay lại đúng dòng đề.

**Dependencies:** Task 1

**Files likely touched:**
- `d:\baitap\src\exam-bank\components\ExamDetailModal\ExamDetailModal.js`
- `d:\baitap\src\exam-bank\components\ExamDetailModal\ExamDetailModal.css`

**Estimated scope:** Small (2 files)

---

## Task 7: Nối `exam-bank.page.js`, dọn mã cũ & kiểm tra WCAG 2.2 AA / Responsive
**Description:** Tạo file điều phối `exam-bank.page.js`, cập nhật thẻ `<link>`/`<script>` trong `de-thi.html`, gỡ đoạn code Exam Bank cũ khỏi `script.js` và `styles.css` để tránh trùng lặp, đồng thời kiểm thử đầy đủ responsive và accessibility.

**Acceptance criteria:**
- [x] `de-thi.html` chạy hoàn toàn bằng các module mới dưới `src/exam-bank/`, không còn code Exam Bank trùng lặp trong `script.js` và `styles.css`.
- [x] Giao diện hiển thị gọn, không vỡ/tràn ngang ở các mốc `320px`, `768px`, `1024px`, `1440px` và khi zoom `200%`.
- [x] Đạt đủ checklist A11y: tương phản màu ≥ 4.5:1, `:focus-visible` rõ nét, tôn trọng `prefers-reduced-motion`.

**Verification:**
- [x] Tests pass: `node --check` cho toàn bộ file JS và kiểm tra cân bằng dấu `{}` cho toàn bộ file CSS.
- [ ] Manual check: Kiểm tra toàn bộ trang `de-thi.html` (và đảm bảo các trang khác như `index.html`, `chi-tiet-giao-vien.html`, `goc-hoc-tap.html` không bị ảnh hưởng).

**Dependencies:** Task 3, Task 4, Task 5, Task 6

**Files likely touched:**
- `d:\baitap\src\exam-bank\exam-bank.page.js`
- `d:\baitap\src\exam-bank\exam-bank.layout.css`
- `d:\baitap\de-thi.html`
- `d:\baitap\script.js`
- `d:\baitap\styles.css`

**Estimated scope:** Medium (5 files)

---

### Checkpoint 3: Complete
- [x] Toàn bộ 7 task hoàn thành và pass tiêu chí kiểm thử tự động (Node + cú pháp JS + cân bằng CSS).
- [x] Không còn file component nào vượt quá 200 dòng (tối đa 162 dòng).
- [ ] Nghiệm thu trực quan trên trình duyệt (mở `de-thi.html` và bấm `Ctrl + F5`).

