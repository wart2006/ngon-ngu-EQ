/* ==========================================================================
   CMS SCHEMA — Whitelist các vùng Chữ & Ảnh được phép chỉnh sửa
   - Khóa cứng bố cục, màu sắc, CSS: chỉ khai báo khóa văn bản và hình ảnh.
   - Tương thích cả trình duyệt (file:///) lẫn Node (unit test).
   ========================================================================== */
(function (root, factory) {
  var teacherApi =
    typeof module === 'object' && module.exports
      ? require('../teacher-detail/teachers-api.js')
      : root.TeacherAPI;
  var api = factory(teacherApi);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.Schema = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (TeacherAPI) {
  'use strict';

  var PAGES = [
    {
      id: 'global',
      label: 'Thông tin chung',
      file: 'index.html',
      description: 'Logo đầu trang, nút CTA Header và thông tin liên hệ chân trang dùng chung trên toàn website.'
    },
    {
      id: 'index',
      label: 'Trang chủ',
      file: 'index.html',
      description: 'Banner chính, lịch khai giảng, chương trình học, kỳ thi, hoạt động, giáo viên nổi bật và form tư vấn.'
    },
    {
      id: 'gioi-thieu',
      label: 'Giới thiệu',
      file: 'gioi-thieu.html',
      description: 'Banner triết lý giáo dục, 3 giá trị cốt lõi, trích dẫn Chủ nhiệm CLB và khối giới thiệu đội ngũ.'
    },
    {
      id: 'doi-ngu-giao-vien',
      label: 'Đội ngũ giáo viên',
      file: 'doi-ngu-giao-vien.html',
      description: 'Tiêu đề đầu trang và ảnh cuối trang danh sách giáo viên. Để đổi ảnh, tên và thông tin chi tiết từng giáo viên, chọn mục "Chi tiết giáo viên (1–9)".'
    },
    {
      id: 'chi-tiet-giao-vien',
      label: 'Chi tiết giáo viên (1–9)',
      file: 'chi-tiet-giao-vien.html?id=1',
      description: 'Đổi ảnh chân dung, họ tên, chức danh, tiểu sử, quá trình đào tạo, thành tích và khóa học của từng giảng viên. Thay đổi tự động đồng bộ lên Trang chủ, Giới thiệu, Đội ngũ giáo viên và trang Chi tiết giáo viên.'
    },
    {
      id: 'chuong-trinh-hoc',
      label: 'Chương trình học',
      file: 'chuong-trinh-hoc.html',
      description: 'Mô tả và ảnh đại diện các khối Tiểu học, THCS và THPT trên trang tổng quan chương trình.'
    },
    {
      id: 'tieu-hoc',
      label: 'Cấp Tiểu học',
      file: 'tieu-hoc.html',
      description: 'Tiêu đề, mô tả và 6 khóa học cố định của trang chương trình Tiểu học.'
    },
    {
      id: 'thcs',
      label: 'Cấp THCS',
      file: 'thcs.html',
      description: 'Tiêu đề, mô tả và 6 khóa học cố định của trang chương trình THCS.'
    },
    {
      id: 'thpt',
      label: 'Cấp THPT',
      file: 'thpt.html',
      description: 'Tiêu đề, mô tả và 6 khóa học cố định của trang chương trình THPT.'
    },
    {
      id: 'luyen-thi',
      label: 'Luyện thi',
      file: 'luyen-thi.html',
      description: 'Tiêu đề Chinh phục mọi kỳ thi, 3 thẻ ôn thi các cấp và khối Vì sao chọn Cánh Cam.'
    },
    {
      id: 'lich-khai-giang',
      label: 'Lịch khai giảng',
      file: 'lich-khai-giang.html',
      description: 'Tiêu đề trang, 3 thẻ lịch khai giảng các cấp và ảnh minh họa cuối trang.'
    },
    {
      id: 'goc-hoc-tap',
      label: 'Góc học tập',
      file: 'goc-hoc-tap.html',
      description: 'Chia sẻ kiến thức, tài liệu, đề thi, bài viết hữu ích, hoạt động nổi bật và banner Góc cha mẹ.'
    },
    {
      id: 'de-thi',
      label: 'Đề thi & Đáp án',
      file: 'de-thi.html',
      description: 'Tiêu đề, mô tả đầu trang kho đề thi và hộp đăng ký tư vấn ở thanh lọc.'
    },
    {
      id: 'lien-he',
      label: 'Liên hệ & Tư vấn',
      file: 'lien-he.html',
      description: 'Tiêu đề form tư vấn, hotline, email, địa chỉ liên hệ và tên địa điểm trên bản đồ.'
    }
  ];

  var GALLERY_IMAGES = [
    { path: 'cv/b230368378b4f208b06db3b760604583f6f085f3.png', label: 'Logo Ngôn ngữ và EQ' },
    { path: 'cv/40888373a74189a3c03f11caf06b06617c1c5b0a.png', label: 'Banner chính Trang chủ' },
    { path: 'cv/eb6ed5c24b1cb02222f7dfb7ecd0909172ca4f22.png', label: 'Banner Lịch khai giảng' },
    { path: 'cv/7f1325906af4493b60f3f36af7b4d71a631df53f.png', label: 'Banner Triết lý giáo dục' },
    { path: 'cv/ca62ef5180d50b555295e9881bc2a3016d8bc679.png', label: 'Banner Kiến tạo tương lai' },
    { path: 'cv/goc-cha-me.png', label: 'Banner Góc cha mẹ' },
    { path: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png', label: 'Lớp học Tiểu học' },
    { path: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png', label: 'Lớp học THCS' },
    { path: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png', label: 'Lớp học THPT' },
    { path: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png', label: 'Hoạt động giao tiếp & Video' },
    { path: 'cv/dbd8a3a084e9378698543941cdca96a182c7ff91.png', label: 'Hoạt động tư duy sáng tạo' },
    { path: 'cv/ec79bff07aca12470cd4ae1c0919dbf0a5929f69.png', label: 'Hoạt động thực hành EQ' },
    { path: 'cv/a6b997d616fadedf6149dfdce77347a0d5fa5965.png', label: 'Thảo luận nhóm ngoài trời' },
    { path: 'cv/4a022237323f11826230093e76af571b2a766df9.png', label: 'Ngày hội học sinh' },
    { path: 'cv/f7a7949ea1e073f9328e07dc51b18150248a55aa.png', label: 'Minh họa Kiến thức hành trang' },
    { path: 'cv/a068d83deb5ff63b2e9b4c42a5fc25fc08d18fd5.png', label: 'Minh họa học sinh cuối trang' },
    { path: 'cv/5ec3040462824654f7a4ee4b77b710c1e301b7bf.png', label: 'Chân dung GV (Cô Minh Anh)' },
    { path: 'cv/55d3b703d40b1a816eb87db47faf2c064fcde7fb.png', label: 'Chân dung GV (Cô Thu Hà)' },
    { path: 'cv/75e2a39460101986f460e5b0f5d18eba77b5cf62.png', label: 'Chân dung GV (Thầy Quốc Bảo)' },
    { path: 'cv/83461e6848fa2bd6e2725bd5901506b347a2ea15.png', label: 'Chân dung GV (PGS Lê Hoàng Nam)' },
    { path: 'cv/f3c9011f34aa9e8de24679c69da31e53e8c7baf9.png', label: 'Chân dung GV (TS Diệu Lan Phương)' }
  ];

  var SLOTS = [
    /* ===================== 1. THÔNG TIN CHUNG ===================== */
    {
      key: 'global.logo',
      page: 'global',
      section: 'Header toàn trang',
      label: 'Logo thương hiệu (Header)',
      type: 'image',
      defaultValue: 'cv/b230368378b4f208b06db3b760604583f6f085f3.png',
      hint: 'Khuyên dùng ảnh PNG nền trong suốt tỉ lệ ngang/vuông.'
    },
    {
      key: 'global.header_cta',
      page: 'global',
      section: 'Header toàn trang',
      label: 'Chữ nút hành động góc phải',
      type: 'text',
      defaultValue: 'Đăng ký tư vấn',
      maxLength: 32,
      hint: 'Hiển thị trên thanh điều hướng của tất cả 13 trang.'
    },
    {
      key: 'global.footer_address',
      page: 'global',
      section: 'Chân trang (Footer)',
      label: 'Địa chỉ trụ sở',
      type: 'textarea',
      defaultValue: 'Lô 2, số 35 Lê Văn Thiêm, Phường Thanh Xuân, Thành phố Hà Nội.',
      maxLength: 220
    },
    {
      key: 'global.footer_phone',
      page: 'global',
      section: 'Chân trang (Footer)',
      label: 'Số Hotline chân trang',
      type: 'text',
      defaultValue: '0812 034 714',
      maxLength: 40
    },
    {
      key: 'global.footer_email',
      page: 'global',
      section: 'Chân trang (Footer)',
      label: 'Email liên hệ chân trang',
      type: 'text',
      defaultValue: 'canhcambooks.com@gmail.com',
      maxLength: 100
    },
    {
      key: 'global.link_facebook',
      page: 'global',
      section: 'Liên kết Mạng xã hội & Video',
      label: 'Link Fanpage Facebook',
      type: 'url',
      defaultValue: 'https://www.facebook.com/',
      hint: 'Đường dẫn https:// tới Fanpage chính thức (áp dụng trên toàn bộ chân trang).'
    },
    {
      key: 'global.link_youtube',
      page: 'global',
      section: 'Liên kết Mạng xã hội & Video',
      label: 'Link kênh YouTube',
      type: 'url',
      defaultValue: 'https://www.youtube.com/',
      hint: 'Đường dẫn https:// tới kênh YouTube của trung tâm.'
    },
    {
      key: 'global.link_messenger',
      page: 'global',
      section: 'Liên kết Mạng xã hội & Video',
      label: 'Link chat Messenger',
      type: 'url',
      defaultValue: 'https://m.me/',
      hint: 'Ví dụ: https://m.me/canhcambooks'
    },
    {
      key: 'global.link_zalo',
      page: 'global',
      section: 'Liên kết Mạng xã hội & Video',
      label: 'Link chat Zalo',
      type: 'url',
      defaultValue: 'https://zalo.me/',
      hint: 'Ví dụ: https://zalo.me/0812034714'
    },
    {
      key: 'global.intro_video_url',
      page: 'global',
      section: 'Liên kết Mạng xã hội & Video',
      label: 'Link Video YouTube giới thiệu (tùy chọn)',
      type: 'url',
      optional: true,
      defaultValue: '',
      hint: 'Dán link YouTube (youtube.com/watch?v=... hoặc youtu.be/...) để phát trực tiếp trong khung Video.'
    },

    /* ===================== 2. TRANG CHỦ ===================== */
    {
      key: 'home.hero_img',
      page: 'index',
      section: 'Banner đầu trang',
      label: 'Ảnh Banner chính Trang chủ',
      type: 'image',
      defaultValue: 'cv/40888373a74189a3c03f11caf06b06617c1c5b0a.png',
      hint: 'Ảnh rộng ngang (khuyên dùng tỉ lệ 16:7 hoặc 16:8).'
    },
    {
      key: 'home.schedule_img',
      page: 'index',
      section: 'Banner Lịch khai giảng',
      label: 'Ảnh nền khối Lịch khai giảng',
      type: 'image',
      defaultValue: 'cv/eb6ed5c24b1cb02222f7dfb7ecd0909172ca4f22.png'
    },
    {
      key: 'home.schedule_title',
      page: 'index',
      section: 'Banner Lịch khai giảng',
      label: 'Tiêu đề Lịch khai giảng',
      type: 'text',
      defaultValue: 'Lịch khai giảng khóa học mới',
      maxLength: 90
    },
    {
      key: 'home.programs_title',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Tiêu đề mục Chương trình học',
      type: 'text',
      defaultValue: 'CHƯƠNG TRÌNH HỌC',
      maxLength: 80
    },
    {
      key: 'home.programs_subtitle',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Mô tả mục Chương trình học',
      type: 'textarea',
      defaultValue: 'Chương trình học đa dạng, giúp bạn dễ dàng tiếp cận và nâng cao khả năng ngôn ngữ theo từng độ tuổi và phong cách học tập cá nhân.',
      maxLength: 260
    },
    {
      key: 'home.prog_1_img',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Ảnh thẻ Tiểu học',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'home.prog_1_title',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Tiêu đề thẻ Tiểu học',
      type: 'text',
      defaultValue: 'Nền tảng Ngôn ngữ & Đọc hiểu Tiểu học',
      maxLength: 100
    },
    {
      key: 'home.prog_2_img',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Ảnh thẻ THCS',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'home.prog_2_title',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Tiêu đề thẻ THCS',
      type: 'text',
      defaultValue: 'Ngữ văn Tư duy & Nghị luận THCS',
      maxLength: 100
    },
    {
      key: 'home.prog_3_img',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Ảnh thẻ THPT',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'home.prog_3_title',
      page: 'index',
      section: 'Khối Chương trình học',
      label: 'Tiêu đề thẻ THPT',
      type: 'text',
      defaultValue: 'Ngữ văn Học thuật & Tư duy phản biện THPT',
      maxLength: 100
    },
    {
      key: 'home.exam_title',
      page: 'index',
      section: 'Khối Chinh phục mọi kỳ thi',
      label: 'Tiêu đề mục Luyện thi',
      type: 'text',
      defaultValue: 'CHINH PHỤC MỌI KỲ THI',
      maxLength: 80
    },
    {
      key: 'home.exam_subtitle',
      page: 'index',
      section: 'Khối Chinh phục mọi kỳ thi',
      label: 'Mô tả mục Luyện thi',
      type: 'textarea',
      defaultValue: 'Chương trình học đa dạng, giúp bạn dễ dàng tiếp cận và nâng cao khả năng ngôn ngữ theo từng độ tuổi và phong cách học tập cá nhân.',
      maxLength: 260
    },
    {
      key: 'home.exam_1_img',
      page: 'index',
      section: 'Khối Chinh phục mọi kỳ thi',
      label: 'Ảnh thẻ Luyện thi Tiểu học',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'home.exam_2_img',
      page: 'index',
      section: 'Khối Chinh phục mọi kỳ thi',
      label: 'Ảnh thẻ Luyện thi THCS',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'home.exam_3_img',
      page: 'index',
      section: 'Khối Chinh phục mọi kỳ thi',
      label: 'Ảnh thẻ Luyện thi THPT',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'home.study_title',
      page: 'index',
      section: 'Khối Góc học tập',
      label: 'Tiêu đề Góc học tập',
      type: 'text',
      defaultValue: 'GÓC HỌC TẬP',
      maxLength: 80
    },
    {
      key: 'home.study_subtitle',
      page: 'index',
      section: 'Khối Góc học tập',
      label: 'Mô tả Góc học tập',
      type: 'text',
      defaultValue: 'Minh chứng giáo dục - Hành trình trưởng thành của con',
      maxLength: 180
    },
    {
      key: 'home.study_video_img',
      page: 'index',
      section: 'Khối Góc học tập',
      label: 'Ảnh đại diện Video chia sẻ',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'home.activities_title',
      page: 'index',
      section: 'Khối Các hoạt động',
      label: 'Tiêu đề Các hoạt động',
      type: 'text',
      defaultValue: 'CÁC HOẠT ĐỘNG',
      maxLength: 80
    },
    {
      key: 'home.activities_subtitle',
      page: 'index',
      section: 'Khối Các hoạt động',
      label: 'Mô tả Các hoạt động',
      type: 'text',
      defaultValue: 'Minh chứng giáo dục - Nhìn hành trình trưởng thành của con',
      maxLength: 180
    },
    {
      key: 'home.act_1_img',
      page: 'index',
      section: 'Khối Các hoạt động',
      label: 'Ảnh thẻ Hoạt động 1',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'home.act_2_img',
      page: 'index',
      section: 'Khối Các hoạt động',
      label: 'Ảnh thẻ Hoạt động 2',
      type: 'image',
      defaultValue: 'cv/dbd8a3a084e9378698543941cdca96a182c7ff91.png'
    },
    {
      key: 'home.act_3_img',
      page: 'index',
      section: 'Khối Các hoạt động',
      label: 'Ảnh thẻ Hoạt động 3',
      type: 'image',
      defaultValue: 'cv/ec79bff07aca12470cd4ae1c0919dbf0a5929f69.png'
    },
    {
      key: 'home.teachers_title',
      page: 'index',
      section: 'Khối Đội ngũ giáo viên',
      label: 'Tiêu đề Đội ngũ giáo viên',
      type: 'text',
      defaultValue: 'ĐỘI NGŨ GIÁO VIÊN',
      maxLength: 80
    },
    {
      key: 'home.teachers_subtitle',
      page: 'index',
      section: 'Khối Đội ngũ giáo viên',
      label: 'Mô tả Đội ngũ giáo viên',
      type: 'text',
      defaultValue: 'Những người truyền cảm hứng cho thế hệ sau',
      maxLength: 180
    },
    {
      key: 'home.consult_title',
      page: 'index',
      section: 'Form Đăng ký tư vấn',
      label: 'Tiêu đề Form Đăng ký tư vấn',
      type: 'text',
      defaultValue: 'ĐĂNG KÝ NHẬN TƯ VẤN',
      maxLength: 80
    },

    /* ===================== 3. GIỚI THIỆU ===================== */
    {
      key: 'about.hero_img',
      page: 'gioi-thieu',
      section: 'Banner đầu trang',
      label: 'Ảnh Banner Triết lý giáo dục',
      type: 'image',
      defaultValue: 'cv/7f1325906af4493b60f3f36af7b4d71a631df53f.png'
    },
    {
      key: 'about.identity_title',
      page: 'gioi-thieu',
      section: 'Bản sắc',
      label: 'Tiêu đề Bản sắc',
      type: 'text',
      defaultValue: 'BẢN SẮC CỦA NGÔN NGỮ VÀ EQ',
      maxLength: 100
    },
    {
      key: 'about.identity_subtitle',
      page: 'gioi-thieu',
      section: 'Bản sắc',
      label: 'Mô tả Bản sắc',
      type: 'textarea',
      defaultValue: 'Chúng tôi luôn kiên định với ba giá trị cốt lõi: Nhân văn - Thân thiện - Hiện đại. để mỗi học sinh được phát triển toàn diện về trí thức, cảm xúc và nhân cách',
      maxLength: 240
    },
    {
      key: 'about.pillar_1_title',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Tiêu đề cột 1',
      type: 'text',
      defaultValue: 'NHÂN VĂN',
      maxLength: 50
    },
    {
      key: 'about.pillar_1_desc',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Mô tả cột 1 (Nhân văn)',
      type: 'textarea',
      defaultValue: 'Lấy con người làm trung tâm, nuôi dưỡng tâm hồn, nhân cách và những giá trị tốt đẹp trong mỗi học sinh',
      maxLength: 260
    },
    {
      key: 'about.pillar_2_title',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Tiêu đề cột 2',
      type: 'text',
      defaultValue: 'THÂN THIỆN',
      maxLength: 50
    },
    {
      key: 'about.pillar_2_desc',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Mô tả cột 2 (Thân thiện)',
      type: 'textarea',
      defaultValue: 'Xây dựng môi trường học tập yêu thương, tôn trọng, lắng nghe và khuyến khích mỗi cá nhân tự tin phát triển.',
      maxLength: 260
    },
    {
      key: 'about.pillar_3_title',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Tiêu đề cột 3',
      type: 'text',
      defaultValue: 'HIỆN ĐẠI',
      maxLength: 50
    },
    {
      key: 'about.pillar_3_desc',
      page: 'gioi-thieu',
      section: '3 Giá trị cốt lõi',
      label: 'Mô tả cột 3 (Hiện đại)',
      type: 'textarea',
      defaultValue: 'Đổi mới tư duy, phương pháp và công nghệ giáo dục, khơi mở tiềm năng, phát triển năng lực để học sinh thích ứng với tương lai',
      maxLength: 260
    },
    {
      key: 'about.method_heading',
      page: 'gioi-thieu',
      section: 'Phương pháp giáo dục',
      label: 'Tiêu đề khối Phương pháp',
      type: 'text',
      defaultValue: 'Học để hiểu, trải nghiệm để trưởng thành',
      maxLength: 120
    },
    {
      key: 'about.mid_banner_img',
      page: 'gioi-thieu',
      section: 'Banner giữa trang',
      label: 'Ảnh Banner Kiến tạo tương lai',
      type: 'image',
      defaultValue: 'cv/ca62ef5180d50b555295e9881bc2a3016d8bc679.png'
    },
    {
      key: 'about.value_heading',
      page: 'gioi-thieu',
      section: 'Giá trị khác biệt',
      label: 'Tiêu đề khối Giá trị thật',
      type: 'text',
      defaultValue: 'Giá trị thật tạo nên sự khác biệt',
      maxLength: 120
    },
    {
      key: 'about.founder_img',
      page: 'gioi-thieu',
      section: 'Chủ nhiệm CLB',
      label: 'Ảnh chân dung Chủ nhiệm CLB',
      type: 'image',
      defaultValue: 'cv/f3c9011f34aa9e8de24679c69da31e53e8c7baf9.png'
    },
    {
      key: 'about.founder_name',
      page: 'gioi-thieu',
      section: 'Chủ nhiệm CLB',
      label: 'Họ tên Chủ nhiệm CLB',
      type: 'text',
      defaultValue: 'TS. Diệu Lan Phương',
      maxLength: 80
    },
    {
      key: 'about.founder_quote',
      page: 'gioi-thieu',
      section: 'Chủ nhiệm CLB',
      label: 'Trích dẫn của Chủ nhiệm CLB',
      type: 'textarea',
      defaultValue: '“Mỗi đứa trẻ đều có những tiềm năng riêng và nhiệm vụ của người thầy là giúp các em khám phá, nuôi dưỡng và tỏa sáng”',
      maxLength: 360
    },

    /* ===================== 4. ĐỘI NGŨ GIÁO VIÊN ===================== */
    {
      key: 'teachers.hero_title',
      page: 'doi-ngu-giao-vien',
      section: 'Đầu trang',
      label: 'Tiêu đề chính trang Giáo viên',
      type: 'text',
      defaultValue: 'Những người thắp sáng hành trình tri thức và cảm xúc',
      maxLength: 140
    },
    {
      key: 'teachers.hero_subtitle',
      page: 'doi-ngu-giao-vien',
      section: 'Đầu trang',
      label: 'Khẩu hiệu đội ngũ',
      type: 'text',
      defaultValue: 'Tận tâm – Chuyên nghiệp – Truyền cảm hứng',
      maxLength: 120
    },
    {
      key: 'teachers.bottom_img',
      page: 'doi-ngu-giao-vien',
      section: 'Cuối trang',
      label: 'Ảnh minh họa cuối trang',
      type: 'image',
      defaultValue: 'cv/a068d83deb5ff63b2e9b4c42a5fc25fc08d18fd5.png'
    },

    /* ===================== 4B. CHI TIẾT GIÁO VIÊN (KHUNG CHUNG) ===================== */
    {
      key: 'teacher_detail.consult_title',
      page: 'chi-tiet-giao-vien',
      teacherId: 'common',
      section: 'Form tư vấn trên trang chi tiết',
      label: 'Tiêu đề Form Đăng ký tư vấn',
      type: 'text',
      defaultValue: 'ĐĂNG KÝ NHẬN TƯ VẤN CHI TIẾT',
      maxLength: 90
    },
    {
      key: 'teacher_detail.consult_desc',
      page: 'chi-tiet-giao-vien',
      teacherId: 'common',
      section: 'Form tư vấn trên trang chi tiết',
      label: 'Mô tả Form Đăng ký tư vấn',
      type: 'textarea',
      defaultValue: 'Để lại thông tin để CLB Ngôn ngữ & EQ liên hệ giải đáp chi tiết về chương trình học, lộ trình và lịch khai giảng phù hợp cho con.',
      maxLength: 260
    },
    {
      key: 'teacher_detail.others_title',
      page: 'chi-tiet-giao-vien',
      teacherId: 'common',
      section: 'Khối Đội ngũ giáo viên khác',
      label: 'Tiêu đề khối Giáo viên khác',
      type: 'text',
      defaultValue: 'ĐỘI NGŨ GIÁO VIÊN KHÁC',
      maxLength: 90
    },
    {
      key: 'teacher_detail.others_subtitle',
      page: 'chi-tiet-giao-vien',
      teacherId: 'common',
      section: 'Khối Đội ngũ giáo viên khác',
      label: 'Mô tả khối Giáo viên khác',
      type: 'text',
      defaultValue: 'Khám phá thêm các thầy cô tâm huyết theo từng cấp học tại CLB Ngôn ngữ & EQ',
      maxLength: 200
    },

    /* ===================== 5. CHƯƠNG TRÌNH HỌC ===================== */
    {
      key: 'prog.th_sub',
      page: 'chuong-trinh-hoc',
      section: 'Khối Tiểu học',
      label: 'Mô tả khối Tiểu học',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh phát triển năng lực ngôn ngữ, tư duy và trí tuệ cảm xúc một cách tự nhiên và bền vững',
      maxLength: 260
    },
    {
      key: 'prog.th_img',
      page: 'chuong-trinh-hoc',
      section: 'Khối Tiểu học',
      label: 'Ảnh đại diện thẻ 1 Tiểu học',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'prog.thcs_sub',
      page: 'chuong-trinh-hoc',
      section: 'Khối THCS',
      label: 'Mô tả khối THCS',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh phát triển năng lực ngôn ngữ, tư duy và trí tuệ cảm xúc một cách tự nhiên và bền vững',
      maxLength: 260
    },
    {
      key: 'prog.thcs_img',
      page: 'chuong-trinh-hoc',
      section: 'Khối THCS',
      label: 'Ảnh đại diện thẻ 1 THCS',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'prog.thpt_sub',
      page: 'chuong-trinh-hoc',
      section: 'Khối THPT',
      label: 'Mô tả khối THPT',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh phát triển năng lực ngôn ngữ, tư duy và trí tuệ cảm xúc một cách tự nhiên và bền vững',
      maxLength: 260
    },
    {
      key: 'prog.thpt_img',
      page: 'chuong-trinh-hoc',
      section: 'Khối THPT',
      label: 'Ảnh đại diện thẻ 1 THPT',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },

    /* ===================== 6. TIỂU HỌC ===================== */
    {
      key: 'level_th.title',
      page: 'tieu-hoc',
      section: 'Đầu trang Tiểu học',
      label: 'Tiêu đề trang Tiểu học',
      type: 'text',
      defaultValue: 'TIỂU HỌC',
      maxLength: 80
    },
    {
      key: 'level_th.sub',
      page: 'tieu-hoc',
      section: 'Đầu trang Tiểu học',
      label: 'Mô tả chương trình Tiểu học',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh Tiểu học phát triển năng lực ngôn ngữ, tư duy và trí tuệ cảm xúc một cách tự nhiên và bền vững.',
      maxLength: 280
    },
    {
      key: 'level_th.c1_img',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 1',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'level_th.c1_title',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 1',
      type: 'text',
      defaultValue: 'Nền tảng ngôn ngữ & Đọc hiểu (Lớp 1 - 2)',
      maxLength: 120
    },
    {
      key: 'level_th.c2_img',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 2',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'level_th.c2_title',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 2',
      type: 'text',
      defaultValue: 'Tư duy viết văn sáng tạo (Lớp 3 - 4)',
      maxLength: 120
    },
    {
      key: 'level_th.c3_img',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 3',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'level_th.c3_title',
      page: 'tieu-hoc',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 3',
      type: 'text',
      defaultValue: 'Ôn thi chuyên cấp lớp 5 lên 6',
      maxLength: 120
    },

    /* ===================== 7. THCS ===================== */
    {
      key: 'level_thcs.title',
      page: 'thcs',
      section: 'Đầu trang THCS',
      label: 'Tiêu đề trang THCS',
      type: 'text',
      defaultValue: 'THCS',
      maxLength: 80
    },
    {
      key: 'level_thcs.sub',
      page: 'thcs',
      section: 'Đầu trang THCS',
      label: 'Mô tả chương trình THCS',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh THCS làm chủ tư duy phân tích, kỹ năng nghị luận và trí tuệ cảm xúc một cách bền vững.',
      maxLength: 280
    },
    {
      key: 'level_thcs.c1_img',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 1',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'level_thcs.c1_title',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 1',
      type: 'text',
      defaultValue: 'Ngữ văn nền tảng & Đọc hiểu (Lớp 6 - 7)',
      maxLength: 120
    },
    {
      key: 'level_thcs.c2_img',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 2',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'level_thcs.c2_title',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 2',
      type: 'text',
      defaultValue: 'Viết nghị luận & Tư duy phản biện (Lớp 8)',
      maxLength: 120
    },
    {
      key: 'level_thcs.c3_img',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 3',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'level_thcs.c3_title',
      page: 'thcs',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 3',
      type: 'text',
      defaultValue: 'Luyện thi vào lớp 10 Công lập (Lớp 9)',
      maxLength: 120
    },

    /* ===================== 8. THPT ===================== */
    {
      key: 'level_thpt.title',
      page: 'thpt',
      section: 'Đầu trang THPT',
      label: 'Tiêu đề trang THPT',
      type: 'text',
      defaultValue: 'THPT',
      maxLength: 80
    },
    {
      key: 'level_thpt.sub',
      page: 'thpt',
      section: 'Đầu trang THPT',
      label: 'Mô tả chương trình THPT',
      type: 'textarea',
      defaultValue: 'Chương trình được xây dựng dựa trên nghiên cứu chuyên sâu, kết hợp giữa lý thuyết và thực hành, giúp học sinh THPT bứt phá năng lực học thuật, tư duy phản biện và chinh phục kỳ thi Tốt nghiệp THPT Quốc gia.',
      maxLength: 280
    },
    {
      key: 'level_thpt.c1_img',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 1',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'level_thpt.c1_title',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 1',
      type: 'text',
      defaultValue: 'Ngữ văn chuyên sâu & Tư duy học thuật (Lớp 10 - 11)',
      maxLength: 120
    },
    {
      key: 'level_thpt.c2_img',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 2',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'level_thpt.c2_title',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 2',
      type: 'text',
      defaultValue: 'Luyện thi Tốt nghiệp THPT Quốc gia (Lớp 12)',
      maxLength: 120
    },
    {
      key: 'level_thpt.c3_img',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Ảnh khóa học 3',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'level_thpt.c3_title',
      page: 'thpt',
      section: 'Danh sách khóa học',
      label: 'Tên khóa học 3',
      type: 'text',
      defaultValue: 'Luyện thi Đánh giá năng lực (HSA & V-ACT)',
      maxLength: 120
    },

    /* ===================== 9. LUYỆN THI ===================== */
    {
      key: 'luyenthi.title',
      page: 'luyen-thi',
      section: 'Đầu trang Luyện thi',
      label: 'Tiêu đề chính Luyện thi',
      type: 'text',
      defaultValue: 'CHINH PHỤC MỌI KỲ THI',
      maxLength: 90
    },
    {
      key: 'luyenthi.subtitle',
      page: 'luyen-thi',
      section: 'Đầu trang Luyện thi',
      label: 'Mô tả trang Luyện thi',
      type: 'textarea',
      defaultValue: 'Chương trình học đa dạng, giúp bạn dễ dàng tiếp cận và nâng cao khả năng ngôn ngữ theo từng độ tuổi và phong cách học tập cá nhân.',
      maxLength: 260
    },
    {
      key: 'luyenthi.c1_img',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Ảnh thẻ Luyện thi Tiểu học',
      type: 'image',
      defaultValue: 'cv/0b837f99f8a025d17427dd727139b0db1395973b.png'
    },
    {
      key: 'luyenthi.c1_title',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Tiêu đề thẻ Tiểu học',
      type: 'text',
      defaultValue: 'Ôn thi chuyển cấp lớp 5 lên lớp 6',
      maxLength: 110
    },
    {
      key: 'luyenthi.c2_img',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Ảnh thẻ Luyện thi THCS',
      type: 'image',
      defaultValue: 'cv/6c58de66631a3053d8f46fe9e5e9be687ac9a6d7.png'
    },
    {
      key: 'luyenthi.c2_title',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Tiêu đề thẻ THCS',
      type: 'text',
      defaultValue: 'Luyện thi Ngữ văn vào lớp 10 (Công lập & Chuyên)',
      maxLength: 110
    },
    {
      key: 'luyenthi.c3_img',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Ảnh thẻ Luyện thi THPT',
      type: 'image',
      defaultValue: 'cv/8c38dbe13350417204f7ff71af59a18e82f4f6fe.png'
    },
    {
      key: 'luyenthi.c3_title',
      page: 'luyen-thi',
      section: '3 Thẻ khóa luyện thi',
      label: 'Tiêu đề thẻ THPT',
      type: 'text',
      defaultValue: 'Luyện thi Tốt nghiệp THPT Quốc gia & Đánh giá năng lực',
      maxLength: 110
    },
    {
      key: 'luyenthi.why_img',
      page: 'luyen-thi',
      section: 'Khối Vì sao chọn',
      label: 'Ảnh minh họa hành trang',
      type: 'image',
      defaultValue: 'cv/f7a7949ea1e073f9328e07dc51b18150248a55aa.png'
    },
    {
      key: 'luyenthi.why_title',
      page: 'luyen-thi',
      section: 'Khối Vì sao chọn',
      label: 'Tiêu đề khối Vì sao chọn',
      type: 'text',
      defaultValue: 'Vì sao nên chọn Luyện thi tại Ngôn ngữ và EQ?',
      maxLength: 140
    },

    /* ===================== 10. LỊCH KHAI GIẢNG ===================== */
    {
      key: 'schedule.title',
      page: 'lich-khai-giang',
      section: 'Đầu trang',
      label: 'Tiêu đề trang Lịch khai giảng',
      type: 'text',
      defaultValue: 'LỊCH KHAI GIẢNG',
      maxLength: 90
    },
    {
      key: 'schedule.c1_img',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch Tiểu học',
      label: 'Ảnh lịch khai giảng Tiểu học',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'schedule.c1_title',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch Tiểu học',
      label: 'Tiêu đề lịch Tiểu học',
      type: 'text',
      defaultValue: 'LỊCH KHAI GIẢNG T6 NĂM 2027',
      maxLength: 100
    },
    {
      key: 'schedule.c1_desc',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch Tiểu học',
      label: 'Mô tả lịch Tiểu học',
      type: 'textarea',
      defaultValue: 'Khai giảng các lớp nền tảng Ngôn ngữ & EQ lớp 1–4 và lớp tăng tốc ôn thi chuyển cấp Tiếng Việt vào lớp 6 chất lượng cao. Sĩ số giới hạn 12–15 học sinh/lớp.',
      maxLength: 240
    },
    {
      key: 'schedule.c2_img',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THCS',
      label: 'Ảnh lịch khai giảng THCS',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'schedule.c2_title',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THCS',
      label: 'Tiêu đề lịch THCS',
      type: 'text',
      defaultValue: 'LỊCH KHAI GIẢNG T6 NĂM 2027',
      maxLength: 100
    },
    {
      key: 'schedule.c2_desc',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THCS',
      label: 'Mô tả lịch THCS',
      type: 'textarea',
      defaultValue: 'Khai giảng các lớp Ngữ văn tư duy lớp 6–8 và lớp luyện thi chuyên sâu tuyển sinh vào lớp 10 công lập, trường chuyên. Tặng buổi kiểm tra năng lực đầu vào miễn phí.',
      maxLength: 240
    },
    {
      key: 'schedule.c3_img',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THPT',
      label: 'Ảnh lịch khai giảng THPT',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'schedule.c3_title',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THPT',
      label: 'Tiêu đề lịch THPT',
      type: 'text',
      defaultValue: 'LỊCH KHAI GIẢNG T6 NĂM 2027',
      maxLength: 100
    },
    {
      key: 'schedule.c3_desc',
      page: 'lich-khai-giang',
      section: 'Thẻ Lịch THPT',
      label: 'Mô tả lịch THPT',
      type: 'textarea',
      defaultValue: 'Khai giảng các lớp Ngữ văn học thuật lớp 10–11, luyện thi Tốt nghiệp THPT Quốc gia và Tư duy định tính Đánh giá năng lực (HSA & V-ACT) cùng đội ngũ chuyên gia.',
      maxLength: 240
    },
    {
      key: 'schedule.bottom_img',
      page: 'lich-khai-giang',
      section: 'Cuối trang',
      label: 'Ảnh minh họa cuối trang',
      type: 'image',
      defaultValue: 'cv/a068d83deb5ff63b2e9b4c42a5fc25fc08d18fd5.png'
    },

    /* ===================== 11. GÓC HỌC TẬP ===================== */
    {
      key: 'study.share_title',
      page: 'goc-hoc-tap',
      section: 'Chia sẻ kiến thức',
      label: 'Tiêu đề Chia sẻ kiến thức',
      type: 'text',
      defaultValue: 'CHIA SẺ KIẾN THỨC',
      maxLength: 80
    },
    {
      key: 'study.share_subtitle',
      page: 'goc-hoc-tap',
      section: 'Chia sẻ kiến thức',
      label: 'Mô tả Chia sẻ kiến thức',
      type: 'text',
      defaultValue: 'Minh chứng giáo dục - Hành trình trưởng thành của con',
      maxLength: 180
    },
    {
      key: 'study.video_1_img',
      page: 'goc-hoc-tap',
      section: 'Chia sẻ kiến thức',
      label: 'Ảnh Video bài giảng 1',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'study.video_2_img',
      page: 'goc-hoc-tap',
      section: 'Chia sẻ kiến thức',
      label: 'Ảnh Video bài giảng 2',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'study.docs_title',
      page: 'goc-hoc-tap',
      section: 'Tài liệu & Đề thi',
      label: 'Tiêu đề Tài liệu học tập',
      type: 'text',
      defaultValue: 'TÀI LIỆU HỌC TẬP',
      maxLength: 80
    },
    {
      key: 'study.exams_title',
      page: 'goc-hoc-tap',
      section: 'Tài liệu & Đề thi',
      label: 'Tiêu đề Đề thi và Đáp án',
      type: 'text',
      defaultValue: 'ĐỀ THI VÀ ĐÁP ÁN',
      maxLength: 80
    },
    {
      key: 'study.articles_title',
      page: 'goc-hoc-tap',
      section: 'Bài viết hữu ích',
      label: 'Tiêu đề Bài viết hữu ích',
      type: 'text',
      defaultValue: 'BÀI VIẾT HỮU ÍCH',
      maxLength: 80
    },
    {
      key: 'study.art_1_img',
      page: 'goc-hoc-tap',
      section: 'Bài viết hữu ích',
      label: 'Ảnh Bài viết 1',
      type: 'image',
      defaultValue: 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png'
    },
    {
      key: 'study.art_2_img',
      page: 'goc-hoc-tap',
      section: 'Bài viết hữu ích',
      label: 'Ảnh Bài viết 2',
      type: 'image',
      defaultValue: 'cv/dbd8a3a084e9378698543941cdca96a182c7ff91.png'
    },
    {
      key: 'study.art_3_img',
      page: 'goc-hoc-tap',
      section: 'Bài viết hữu ích',
      label: 'Ảnh Bài viết 3',
      type: 'image',
      defaultValue: 'cv/ec79bff07aca12470cd4ae1c0919dbf0a5929f69.png'
    },
    {
      key: 'study.highlights_title',
      page: 'goc-hoc-tap',
      section: 'Hoạt động nổi bật',
      label: 'Tiêu đề Hoạt động nổi bật',
      type: 'text',
      defaultValue: 'HOẠT ĐỘNG NỔI BẬT',
      maxLength: 80
    },
    {
      key: 'study.parents_banner_img',
      page: 'goc-hoc-tap',
      section: 'Banner Góc cha mẹ',
      label: 'Ảnh Banner Góc cha mẹ',
      type: 'image',
      defaultValue: 'cv/goc-cha-me.png'
    },

    /* ===================== 12. ĐỀ THI & ĐÁP ÁN ===================== */
    {
      key: 'exambank.title',
      page: 'de-thi',
      section: 'Đầu trang Đề thi',
      label: 'Tiêu đề kho Đề thi & Đáp án',
      type: 'text',
      defaultValue: 'ĐỀ THI VÀ ĐÁP ÁN',
      maxLength: 90
    },
    {
      key: 'exambank.subtitle',
      page: 'de-thi',
      section: 'Đầu trang Đề thi',
      label: 'Mô tả kho Đề thi & Đáp án',
      type: 'textarea',
      defaultValue: 'Hệ thống đề luyện tập, đề kiểm tra học kỳ và đề thi chuyển cấp chuẩn chương trình mới — kèm đáp án & hướng dẫn chấm chi tiết.',
      maxLength: 260
    },
    {
      key: 'exambank.cta_title',
      page: 'de-thi',
      section: 'Hộp tư vấn thanh lọc',
      label: 'Tiêu đề hộp tư vấn',
      type: 'text',
      defaultValue: 'Cần tư vấn lộ trình ôn thi?',
      maxLength: 90
    },
    {
      key: 'exambank.cta_desc',
      page: 'de-thi',
      section: 'Hộp tư vấn thanh lọc',
      label: 'Mô tả hộp tư vấn',
      type: 'textarea',
      defaultValue: 'CLB Ngôn ngữ & EQ hỗ trợ chọn bộ đề và tư vấn chi tiết theo trình độ hiện tại của con.',
      maxLength: 220
    },

    /* ===================== 13. LIÊN HỆ ===================== */
    {
      key: 'contact.form_title',
      page: 'lien-he',
      section: 'Form Đăng ký tư vấn',
      label: 'Tiêu đề Form Đăng ký',
      type: 'text',
      defaultValue: 'ĐĂNG KÝ NHẬN TƯ VẤN',
      maxLength: 80
    },
    {
      key: 'contact.eyebrow',
      page: 'lien-he',
      section: 'Thông tin tư vấn',
      label: 'Nhãn nhỏ đầu thẻ thông tin',
      type: 'text',
      defaultValue: 'THÔNG TIN TƯ VẤN',
      maxLength: 60
    },
    {
      key: 'contact.info_desc',
      page: 'lien-he',
      section: 'Thông tin tư vấn',
      label: 'Đoạn giới thiệu liên hệ',
      type: 'textarea',
      defaultValue: 'Đội ngũ tư vấn CLB Ngôn ngữ & EQ luôn sẵn sàng lắng nghe nhu cầu học tập, giải đáp chi tiết lộ trình và sắp xếp lịch đánh giá năng lực phù hợp cho con.',
      maxLength: 260
    },
    {
      key: 'contact.phone',
      page: 'lien-he',
      section: 'Thông tin tư vấn',
      label: 'Số Hotline trang Liên hệ',
      type: 'text',
      defaultValue: '0812 034 714',
      maxLength: 100
    },
    {
      key: 'contact.email',
      page: 'lien-he',
      section: 'Thông tin tư vấn',
      label: 'Email trang Liên hệ',
      type: 'text',
      defaultValue: 'canhcambooks.com@gmail.com',
      maxLength: 100
    },
    {
      key: 'contact.address',
      page: 'lien-he',
      section: 'Thông tin tư vấn',
      label: 'Địa chỉ trang Liên hệ',
      type: 'textarea',
      defaultValue: 'Lô 2, số 35 Lê Văn Thiêm, Phường Thanh Xuân, Thành phố Hà Nội',
      maxLength: 220
    },
    {
      key: 'contact.map_place',
      page: 'lien-he',
      section: 'Bản đồ',
      label: 'Tên địa điểm bản đồ',
      type: 'text',
      defaultValue: 'Tòa nhà Diamond Crown',
      maxLength: 100
    }
  ];

  /* Tự động sinh toàn bộ 17 trường chi tiết cho từng giảng viên (1–9) từ TeacherAPI */
  var TEACHERS_META = [];
  var defaultTeachers =
    TeacherAPI && typeof TeacherAPI.getDefaultTeachers === 'function'
      ? TeacherAPI.getDefaultTeachers()
      : [];

  for (var tIdx = 0; tIdx < defaultTeachers.length; tIdx++) {
    var t = defaultTeachers[tIdx];
    var tid = String(t.id);
    TEACHERS_META.push({
      id: tid,
      defaultName: t.name,
      levelShort: t.levelShort
    });

    var timelineDefault = (t.timeline || [])
      .map(function (item) {
        return item.year + ' | ' + item.title + ' | ' + item.desc;
      })
      .join('\n');

    var coursesDefault = (t.courses || [])
      .map(function (c) {
        return c.title + ' | ' + c.badge;
      })
      .join('\n');

    var teacherSlots = [
      {
        key: 'teacher.' + tid + '.photo',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Thông tin cơ bản & Ảnh đại diện',
        label: 'Ảnh chân dung giáo viên',
        type: 'image',
        defaultValue: t.photo,
        hint: 'Tự động cập nhật cả thẻ ở Trang chủ, Giới thiệu, Đội ngũ giáo viên và trang Chi tiết giáo viên.'
      },
      {
        key: 'teacher.' + tid + '.name',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Thông tin cơ bản & Ảnh đại diện',
        label: 'Họ và tên giáo viên',
        type: 'text',
        defaultValue: t.name,
        maxLength: 90,
        hint: 'Tự động đồng bộ trên tất cả các trang hiển thị giảng viên này.'
      },
      {
        key: 'teacher.' + tid + '.role',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Thông tin cơ bản & Ảnh đại diện',
        label: 'Chức danh / Vai trò giảng dạy',
        type: 'text',
        defaultValue: t.role,
        maxLength: 140
      },
      {
        key: 'teacher.' + tid + '.summary',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Thông tin cơ bản & Ảnh đại diện',
        label: 'Mô tả ngắn (hiển thị trên thẻ danh sách & đầu trang chi tiết)',
        type: 'textarea',
        defaultValue: t.summary,
        maxLength: 320
      },
      {
        key: 'teacher.' + tid + '.quote',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Thông tin cơ bản & Ảnh đại diện',
        label: 'Câu trích dẫn / Triết lý giảng dạy',
        type: 'textarea',
        defaultValue: t.quote,
        maxLength: 360
      },
      {
        key: 'teacher.' + tid + '.expYears',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Số năm kinh nghiệm',
        type: 'text',
        defaultValue: t.expYears,
        maxLength: 30
      },
      {
        key: 'teacher.' + tid + '.studentCount',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Số học sinh đã đồng hành',
        type: 'text',
        defaultValue: t.studentCount,
        maxLength: 30
      },
      {
        key: 'teacher.' + tid + '.levelShort',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Cấp học phụ trách (ngắn)',
        type: 'text',
        defaultValue: t.levelShort,
        maxLength: 40
      },
      {
        key: 'teacher.' + tid + '.degree',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Học vị / Bằng cấp',
        type: 'text',
        defaultValue: t.degree,
        maxLength: 160
      },
      {
        key: 'teacher.' + tid + '.specialtyMain',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Chuyên môn chính',
        type: 'text',
        defaultValue: t.specialtyMain,
        maxLength: 160
      },
      {
        key: 'teacher.' + tid + '.grades',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Khối lớp giảng dạy',
        type: 'text',
        defaultValue: t.grades,
        maxLength: 100
      },
      {
        key: 'teacher.' + tid + '.style',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Chỉ số & Hồ sơ chuyên môn',
        label: 'Phong cách giảng dạy',
        type: 'text',
        defaultValue: t.style,
        maxLength: 160
      },
      {
        key: 'teacher.' + tid + '.bioParagraphs',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Nội dung chi tiết hồ sơ',
        label: 'Tiểu sử & Giới thiệu chi tiết (mỗi đoạn 1 dòng)',
        type: 'textarea',
        defaultValue: (t.bioParagraphs || []).join('\n'),
        maxLength: 2400,
        hint: 'Xuống dòng (Enter) để tách thành từng đoạn văn riêng biệt.'
      },
      {
        key: 'teacher.' + tid + '.tags',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Nội dung chi tiết hồ sơ',
        label: 'Các thẻ lĩnh vực chuyên môn (cách nhau bởi dấu phẩy)',
        type: 'text',
        defaultValue: (t.tags || []).join(', '),
        maxLength: 280,
        hint: 'Ví dụ: Đọc hiểu Tiểu học, Viết sáng tạo, Giao tiếp EQ'
      },
      {
        key: 'teacher.' + tid + '.timeline',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Nội dung chi tiết hồ sơ',
        label: 'Quá trình đào tạo & Công tác (mỗi mốc 1 dòng: Năm | Chức vụ | Mô tả)',
        type: 'textarea',
        defaultValue: timelineDefault,
        maxLength: 2000,
        hint: 'Định dạng mỗi dòng: 2021 – Nay | Chức danh – Đơn vị | Mô tả ngắn'
      },
      {
        key: 'teacher.' + tid + '.achievements',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Nội dung chi tiết hồ sơ',
        label: 'Thành tích & Dấu ấn nổi bật (mỗi thành tích 1 dòng)',
        type: 'textarea',
        defaultValue: (t.achievements || []).join('\n'),
        maxLength: 1800,
        hint: 'Mỗi dòng sẽ tự động hiển thị thành 1 mục có dấu tích.'
      },
      {
        key: 'teacher.' + tid + '.courses',
        page: 'chi-tiet-giao-vien',
        teacherId: tid,
        section: 'Nội dung chi tiết hồ sơ',
        label: 'Khóa học đang phụ trách (mỗi khóa 1 dòng: Tên khóa | Nhãn cấp)',
        type: 'textarea',
        defaultValue: coursesDefault,
        maxLength: 600,
        hint: 'Ví dụ: Viết văn sáng tạo & Diễn đạt cảm xúc (Lớp 4–5) | Tiểu học'
      }
    ];

    for (var sIdx = 0; sIdx < teacherSlots.length; sIdx++) {
      SLOTS.push(teacherSlots[sIdx]);
    }
  }

  var SLOT_MAP = {};
  for (var i = 0; i < SLOTS.length; i++) {
    SLOT_MAP[SLOTS[i].key] = SLOTS[i];
  }

  function getPage(pageId) {
    for (var j = 0; j < PAGES.length; j++) {
      if (PAGES[j].id === pageId) return PAGES[j];
    }
    return null;
  }

  function getSlot(key) {
    return Object.prototype.hasOwnProperty.call(SLOT_MAP, key) ? SLOT_MAP[key] : null;
  }

  function getSlotsByPage(pageId) {
    var list = [];
    for (var k = 0; k < SLOTS.length; k++) {
      if (SLOTS[k].page === pageId) list.push(SLOTS[k]);
    }
    return list;
  }

  function getSlotsByTeacher(teacherId) {
    var list = [];
    var target = String(teacherId);
    for (var k = 0; k < SLOTS.length; k++) {
      if (SLOTS[k].page === 'chi-tiet-giao-vien' && SLOTS[k].teacherId === target) {
        list.push(SLOTS[k]);
      }
    }
    return list;
  }

  return {
    PAGES: PAGES,
    SLOTS: SLOTS,
    TEACHERS_META: TEACHERS_META,
    GALLERY_IMAGES: GALLERY_IMAGES,
    getPage: getPage,
    getSlot: getSlot,
    getSlotsByPage: getSlotsByPage,
    getSlotsByTeacher: getSlotsByTeacher
  };
});
