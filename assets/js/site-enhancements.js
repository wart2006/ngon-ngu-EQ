/* ==========================================================================
   SITE ENHANCEMENTS — Tương tác nâng cao cho toàn website Ngôn ngữ & EQ
   Bao gồm:
   1. Tự điền sẵn thông tin khóa học / lộ trình khi mở lien-he.html?khoa=...
   2. Popup đọc chi tiết Bài viết hữu ích & Hoạt động nổi bật
   3. Cụm nút liên hệ nhanh nổi góc màn hình (Hotline / Zalo / Messenger)
   4. Bộ lọc bảng Lịch khai giảng chi tiết (lich-khai-giang.html)
   5. Khối Câu hỏi thường gặp FAQ Accordion (lien-he.html)
   6. Công cụ Gợi ý lộ trình học 3 bước (chuong-trinh-hoc.html)
   ========================================================================== */
(function () {
  'use strict';

  function getCmsOverride(key, fallback) {
    if (typeof window.getSiteCmsOverride === 'function') {
      var val = window.getSiteCmsOverride(key);
      if (val && typeof val === 'string' && val.trim()) return val.trim();
    }
    return fallback;
  }

  /* ========================================================================
     1. AUTO-PREFILL CONSULTATION FORM FROM CLEAN SLUG (?khoa=...)
     ======================================================================== */
  var COURSE_SLUG_MAP = {
    'tieu-hoc-lop-1-2': { label: 'Nền tảng ngôn ngữ & Đọc hiểu (Lớp 1 – 2)', grade: 'Tiểu học', subject: 'Ngữ văn & Đọc hiểu' },
    'tieu-hoc-lop-3-4': { label: 'Tư duy viết văn sáng tạo (Lớp 3 – 4)', grade: 'Tiểu học', subject: 'Ngữ văn & Đọc hiểu' },
    'on-thi-lop-5-len-6': { label: 'Ôn thi chuyển cấp lớp 5 lên lớp 6', grade: 'Tiểu học', subject: 'Luyện thi chuyển cấp' },
    'tieu-hoc-giao-tiep-eq': { label: 'Kỹ năng giao tiếp & Trí tuệ cảm xúc EQ (Tiểu học)', grade: 'Tiểu học', subject: 'Kỹ năng EQ' },
    'tieu-hoc-cam-thu-van-hoc': { label: 'Kể chuyện & Diễn đạt cảm xúc (Tiểu học)', grade: 'Tiểu học', subject: 'Kỹ năng EQ' },
    'tieu-hoc-doc-sach-tu-duy': { label: 'CLB Đọc sách & Tư duy phản biện nhí', grade: 'Tiểu học', subject: 'Ngữ văn & Đọc hiểu' },
    'thcs-lop-6-7': { label: 'Ngữ văn nền tảng & Đọc hiểu (Lớp 6 – 7)', grade: 'THCS', subject: 'Ngữ văn & Đọc hiểu' },
    'thcs-lop-8': { label: 'Viết nghị luận & Tư duy phản biện (Lớp 8)', grade: 'THCS', subject: 'Ngữ văn & Đọc hiểu' },
    'luyen-thi-vao-10': { label: 'Luyện thi Ngữ văn vào lớp 10 (Công lập & Chuyên)', grade: 'THCS', subject: 'Luyện thi chuyển cấp' },
    'thcs-chuyen-van': { label: 'Bồi dưỡng Học sinh giỏi & Thi Chuyên Văn (THCS)', grade: 'THCS', subject: 'Luyện thi chuyển cấp' },
    'thcs-hung-bien-eq': { label: 'Hùng biện & Cân bằng cảm xúc EQ (THCS)', grade: 'THCS', subject: 'Kỹ năng EQ' },
    'thcs-tong-on-de-moi': { label: 'Tổng ôn cấp tốc & Kỹ năng xử lý đề mới (THCS)', grade: 'THCS', subject: 'Luyện thi chuyển cấp' },
    'thpt-lop-10-11': { label: 'Ngữ văn chuyên sâu & Tư duy học thuật (Lớp 10 – 11)', grade: 'THPT', subject: 'Ngữ văn & Đọc hiểu' },
    'luyen-thi-thpt-quoc-gia': { label: 'Luyện thi Tốt nghiệp THPT Quốc gia (Lớp 12)', grade: 'THPT', subject: 'Luyện thi chuyển cấp' },
    'luyen-thi-dgnl': { label: 'Luyện thi Đánh giá năng lực (HSA & V-ACT)', grade: 'THPT', subject: 'Luyện thi chuyển cấp' },
    'thpt-nghi-luan-xa-hoi': { label: 'Nghị luận xã hội & Tư duy đa chiều (THPT)', grade: 'THPT', subject: 'Ngữ văn & Đọc hiểu' },
    'thpt-eq-dinh-huong': { label: 'Trí tuệ cảm xúc EQ & Định hướng bản thân (THPT)', grade: 'THPT', subject: 'Kỹ năng EQ' },
    'thpt-tong-on-9-cong': { label: 'Tổng ôn về đích & Luyện đề thực chiến 9+ (THPT)', grade: 'THPT', subject: 'Luyện thi chuyển cấp' },
    'lich-khai-giang-tieu-hoc': { label: 'Lịch khai giảng các lớp Tiểu học', grade: 'Tiểu học', subject: 'Ngữ văn & Đọc hiểu' },
    'lich-khai-giang-thcs': { label: 'Lịch khai giảng các lớp THCS', grade: 'THCS', subject: 'Ngữ văn & Đọc hiểu' },
    'lich-khai-giang-thpt': { label: 'Lịch khai giảng các lớp THPT', grade: 'THPT', subject: 'Ngữ văn & Đọc hiểu' },
    'lop-th-12a': { label: 'Lớp TH-12A — Nền tảng Ngôn ngữ & Đọc hiểu (Lớp 1–2)', grade: 'Tiểu học', subject: 'Ngữ văn & Đọc hiểu' },
    'lop-th-34b': { label: 'Lớp TH-34B — Tư duy Viết văn sáng tạo & EQ (Lớp 3–4)', grade: 'Tiểu học', subject: 'Kỹ năng EQ' },
    'lop-th-56c': { label: 'Lớp TH-56C — Ôn thi chuyển cấp lớp 5 lên 6 CLC', grade: 'Tiểu học', subject: 'Luyện thi chuyển cấp' },
    'lop-cs-67a': { label: 'Lớp CS-67A — Ngữ văn nền tảng & Đọc hiểu (Lớp 6–7)', grade: 'THCS', subject: 'Ngữ văn & Đọc hiểu' },
    'lop-cs-08b': { label: 'Lớp CS-08B — Viết Nghị luận & Phản biện (Lớp 8)', grade: 'THCS', subject: 'Ngữ văn & Đọc hiểu' },
    'lop-cs-10v': { label: 'Lớp CS-10V — Luyện thi Ngữ văn vào lớp 10', grade: 'THCS', subject: 'Luyện thi chuyển cấp' },
    'lop-pt-10a': { label: 'Lớp PT-10A — Ngữ văn chuyên sâu (Lớp 10–11)', grade: 'THPT', subject: 'Ngữ văn & Đọc hiểu' },
    'lop-pt-12q': { label: 'Lớp PT-12Q — Luyện thi Tốt nghiệp THPT Quốc gia 9+', grade: 'THPT', subject: 'Luyện thi chuyển cấp' },
    'lop-pt-dgnl': { label: 'Lớp PT-DGNL — Luyện thi Đánh giá năng lực HSA & V-ACT', grade: 'THPT', subject: 'Luyện thi chuyển cấp' }
  };

  function initConsultPrefill() {
    var consultForm = document.getElementById('consultForm');
    if (!consultForm) return;

    var params = new URLSearchParams(window.location.search);
    var rawKey = (params.get('khoa') || '').trim();
    if (!rawKey) return;

    var mapped = Object.prototype.hasOwnProperty.call(COURSE_SLUG_MAP, rawKey)
      ? COURSE_SLUG_MAP[rawKey]
      : { label: rawKey.slice(0, 180), grade: '', subject: '' };

    var noteEl = consultForm.querySelector('[name="message"], [name="note"]');
    var gradeEl = consultForm.querySelector('[name="grade"]');
    var subjectEl = consultForm.querySelector('[name="subject"]');

    if (noteEl && !noteEl.value.trim()) {
      noteEl.value = 'Quan tâm: ' + mapped.label;
    }
    if (gradeEl && mapped.grade) {
      gradeEl.value = mapped.grade;
    }
    if (subjectEl && mapped.subject) {
      subjectEl.value = mapped.subject;
    }

    if (!document.getElementById('consultPrefillBanner')) {
      var banner = document.createElement('div');
      banner.id = 'consultPrefillBanner';
      banner.className = 'consult-prefill-banner';
      banner.setAttribute('role', 'status');

      var txt = document.createElement('span');
      txt.textContent = 'Đang đăng ký tư vấn cho: ';
      var strong = document.createElement('strong');
      strong.textContent = mapped.label;
      txt.appendChild(strong);

      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'consult-prefill-clear';
      clearBtn.setAttribute('aria-label', 'Bỏ chọn khóa học này');
      clearBtn.textContent = '×';
      clearBtn.addEventListener('click', function () {
        banner.remove();
        if (noteEl && noteEl.value.indexOf('Quan tâm: ') === 0) {
          noteEl.value = '';
        }
      });

      banner.append(txt, clearBtn);
      consultForm.insertBefore(banner, consultForm.firstChild);
    }
  }

  /* ========================================================================
     2. ARTICLE & ACTIVITY READER MODAL (DEEP-LINK ?bai= + WCAG FOCUS TRAP)
     ======================================================================== */
  var FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

  var ARTICLE_BODY_LIBRARY = [
    {
      id: 'workshop-micro',
      match: 'micro',
      category: 'Hoạt động kỹ năng',
      highlights: [
        'Thực hành đứng sân khấu, điều chỉnh âm lượng, ánh mắt và ngôn ngữ cơ thể.',
        'Rèn cấu trúc kể chuyện 3 phần mạch lạc: Mở đầu thu hút – Diễn biến sinh động – Thông điệp đọng lại.',
        'Nhận phản hồi tích cực 1-1 từ giáo viên để xóa tan tâm lý ngại ngùng trước đám đông.'
      ],
      paragraphs: [
        'Workshop "Tự tin cầm micro" là hoạt động trải nghiệm định kỳ được phụ huynh và học sinh Tiểu học tại CLB Ngôn ngữ & EQ đặc biệt yêu thích. Thay vì các bài học lý thuyết khô khan, các em được hóa thân thành người dẫn chương trình nhí và người kể chuyện ngay trên sân khấu lớp học.',
        'Dưới sự dẫn dắt gần gũi của thầy cô, mỗi bạn nhỏ đều có cơ hội tự chọn chủ đề yêu thích, chuẩn bị dàn ý bằng sơ đồ hình ảnh và trình bày trước tập thể. Những bạn còn rụt rè được đồng hành từ bước nói theo nhóm đôi cho đến khi tự tin cầm micro một mình.',
        'Sau mỗi buổi workshop, phụ huynh nhận được video ghi hình khoảnh khắc tỏa sáng của con cùng nhận xét cụ thể về tiến bộ trong giọng nói, biểu cảm và sự tự tin giao tiếp.'
      ],
      ctaSlug: 'tieu-hoc-giao-tiep-eq'
    },
    {
      id: 'ngay-hoi-sang-tao',
      match: 'sáng tạo ngôn ngữ',
      category: 'Hoạt động học thuật',
      highlights: [
        'Khám phá vốn từ giàu hình ảnh thông qua trò chơi ghép từ và sáng tác truyện nhóm.',
        'Ứng dụng sơ đồ tư duy (Mindmap) giúp học sinh không còn lo "bí ý" khi viết văn.',
        'Rèn kỹ năng lắng nghe, phân công vai trò và thuyết trình sản phẩm nhóm.'
      ],
      paragraphs: [
        'Ngày hội Sáng tạo Ngôn ngữ biến môn Tiếng Việt và Ngữ văn thành một không gian khám phá đầy màu sắc. Các em học sinh được chia thành các đội nhỏ để cùng xây dựng cốt truyện, vẽ sơ đồ tư duy và thiết kế ấn phẩm báo tường sáng tạo.',
        'Phương pháp học qua dự án giúp học sinh hiểu rằng viết văn không phải là học thuộc lòng văn mẫu, mà là cách kể lại góc nhìn sinh động của chính mình bằng ngôn từ mạch lạc và giàu cảm xúc.',
        'Hoạt động tạo nên sự gắn kết tự nhiên giữa các thành viên, khơi dậy niềm yêu thích đọc – viết bền vững trong suốt năm học.'
      ],
      ctaSlug: 'tieu-hoc-lop-3-4'
    },
    {
      id: 'thuc-hanh-eq',
      match: 'cảm xúc',
      category: 'Trí tuệ cảm xúc (EQ)',
      highlights: [
        'Học cách gọi tên cảm xúc (vui, lo lắng, giận dữ, tự hào) thay vì kìm nén hoặc phản ứng vội vàng.',
        'Thực hành giao tiếp thấu cảm thông qua các tình huống ứng xử học đường và gia đình.',
        'Xây dựng sự tự tin nội tại và tinh thần hợp tác tích cực với bạn bè, thầy cô.'
      ],
      paragraphs: [
        'Tại CLB Ngôn ngữ & EQ, trí tuệ cảm xúc không phải khái niệm trừu tượng mà được lồng ghép tự nhiên vào từng giờ học đọc hiểu và giao tiếp. Thông qua bộ thẻ cảm xúc và các tình huống đóng vai gần gũi, học sinh học cách lắng nghe bản thân và đặt mình vào góc nhìn của người khác.',
        'Khi trẻ biết gọi tên cảm xúc và diễn đạt mong muốn một cách văn minh, khả năng lập luận, viết bài nghị luận xã hội cũng như sự gắn kết với cha mẹ đều tiến bộ rõ rệt.',
        'Đội ngũ giáo viên tâm lý luôn đồng hành sát sao, trao đổi thường xuyên với gia đình để tạo môi trường nuôi dưỡng cảm xúc tích cực cho con.'
      ],
      ctaSlug: 'tieu-hoc-giao-tiep-eq'
    },
    {
      id: 'doc-hieu-ngu-lieu-moi',
      match: 'đọc hiểu ngữ liệu mới',
      category: 'Phương pháp học tập',
      highlights: [
        'Bước 1: Đọc lướt nắm chủ đề, thể loại và giọng điệu chung của văn bản.',
        'Bước 2: Gạch chân từ khóa câu hỏi để trả lời trúng trọng tâm, không lan man.',
        'Bước 3: Gọi tên chính xác biện pháp tu từ kèm tác dụng cụ thể theo ngữ cảnh.',
        'Bước 4: Liên hệ thực tiễn bằng trải nghiệm chân thật, tránh sáo rỗng.'
      ],
      paragraphs: [
        'Theo chương trình Giáo dục phổ thông mới, đề thi Ngữ văn THCS và vào lớp 10 sử dụng hoàn toàn ngữ liệu ngoài sách giáo khoa. Điều này đòi hỏi học sinh phải nắm vững kỹ năng đọc hiểu độc lập thay vì học tủ tác phẩm.',
        'Trong bài viết chuyên môn này, đội ngũ giáo viên Ngữ văn THCS tại Cánh Cam Books hệ thống quy trình 4 bước xử lý nhanh mọi văn bản truyện, thơ và văn bản thông tin chỉ trong 15 phút đầu giờ thi.',
        'Phụ huynh có thể tải thêm bộ đề đọc hiểu có đáp án chi tiết trong mục Kho Đề thi & Đáp án để giúp con luyện tập đều đặn mỗi tuần.'
      ],
      ctaSlug: 'luyen-thi-vao-10'
    },
    {
      id: 'viet-doan-van-hinh-anh',
      match: 'viết đoạn văn giàu hình ảnh',
      category: 'Cẩm nang Tiểu học',
      highlights: [
        'Rèn thói quen quan sát bằng 5 giác quan trước khi đặt bút viết.',
        'Thay thế các từ ngữ chung chung bằng động từ, tính từ gợi tả sinh động.',
        'Đọc sách mỗi tối 15 phút và ghi lại 2–3 câu văn con thích vào sổ tay từ vựng.'
      ],
      paragraphs: [
        'Nhiều phụ huynh băn khoăn khi thấy con viết văn còn ngắn, khô khan hoặc phụ thuộc vào sách văn mẫu. Nguyên nhân cốt lõi thường không nằm ở việc con thiếu năng khiếu, mà vì con chưa được hướng dẫn cách quan sát và gọi tên chi tiết xung quanh mình.',
        'Bằng các câu hỏi gợi mở nhẹ nhàng (Con nhìn thấy màu sắc gì? Âm thanh nào làm con nhớ nhất? Lúc đó con cảm thấy ra sao?), cha mẹ có thể giúp con tự hình thành đoạn văn giàu hình ảnh và mang đậm dấu ấn cá nhân.',
        'Tại lớp Tiếng Việt Tiểu học của Ngôn ngữ & EQ, mỗi bài viết của con đều được thầy cô ghi nhận điểm sáng trước khi gợi ý chỉnh sửa, giúp con luôn hào hứng cầm bút.'
      ],
      ctaSlug: 'tieu-hoc-lop-3-4'
    },
    {
      id: 'quan-tri-cam-xuc-mua-thi',
      match: 'mùa thi',
      category: 'Đồng hành cùng con',
      highlights: [
        'Chia nhỏ mục tiêu ôn tập theo từng tuần để giảm cảm giác quá tải.',
        'Thực hành kỹ thuật hít thở sâu 4-4-4 trước khi vào phòng thi để giữ nhịp tim ổn định.',
        'Cha mẹ lắng nghe, ghi nhận nỗ lực thay vì chỉ hỏi điểm số sau mỗi bài kiểm tra.'
      ],
      paragraphs: [
        'Áp lực trước các kỳ thi chuyển cấp lớp 5 lên 6, vào lớp 10 hay Tốt nghiệp THPT thường khiến nhiều học sinh mất ngủ, lo âu và không thể hiện hết năng lực thật khi làm bài.',
        'Chuyên gia Tâm lý Giáo dục & EQ tại CLB chia sẻ lộ trình ôn tập cân bằng giữa học thuật và nghỉ ngơi, kết hợp rèn kỹ năng phân bổ thời gian làm bài để các em bước vào phòng thi với tâm thế chủ động và vững vàng nhất.',
        'Sự bình tĩnh, tin tưởng của cha mẹ chính là điểm tựa cảm xúc quan trọng nhất giúp con bứt phá trong chặng nước rút.'
      ],
      ctaSlug: 'luyen-thi-vao-10'
    }
  ];

  function resolveArticleContent(articleId, titleText, descText) {
    if (articleId) {
      for (var k = 0; k < ARTICLE_BODY_LIBRARY.length; k++) {
        if (ARTICLE_BODY_LIBRARY[k].id === articleId) {
          return ARTICLE_BODY_LIBRARY[k];
        }
      }
    }
    var lower = String(titleText || '').toLowerCase();
    for (var i = 0; i < ARTICLE_BODY_LIBRARY.length; i++) {
      if (lower.indexOf(ARTICLE_BODY_LIBRARY[i].match) !== -1) {
        return ARTICLE_BODY_LIBRARY[i];
      }
    }
    return {
      id: articleId || 'bai-viet',
      category: 'Chia sẻ từ Ngôn ngữ & EQ',
      highlights: [
        'Kết hợp phát triển năng lực đọc hiểu, viết sáng tạo và trí tuệ cảm xúc (EQ).',
        'Giáo viên đồng hành sát sao theo năng lực từng học sinh, sĩ số nhỏ.',
        'Phụ huynh nhận báo cáo tiến độ định kỳ sau từng chặng học tập.'
      ],
      paragraphs: [
        descText || 'Hoạt động chuyên đề tại CLB Ngôn ngữ & EQ giúp học sinh học qua trải nghiệm thực tế và phát triển toàn diện năng lực diễn đạt.',
        'Mỗi buổi học được thiết kế sinh động với sự dẫn dắt của đội ngũ thầy cô tâm huyết, tạo môi trường an toàn để các em tự tin chia sẻ quan điểm và trưởng thành từng ngày.'
      ],
      ctaCourse: titleText || 'Chương trình Ngôn ngữ & EQ'
    };
  }

  function syncArticleUrl(articleId) {
    try {
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      var url = new URL(window.location.href);
      if (articleId) {
        url.searchParams.set('bai', articleId);
      } else {
        url.searchParams.delete('bai');
      }
      window.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  function initArticleModal() {
    var cards = document.querySelectorAll('.activity-card');
    if (!cards.length) return;

    /* Create reusable accessible modal once */
    var modal = document.createElement('div');
    modal.id = 'articleReaderModal';
    modal.className = 'article-modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'articleModalTitle');
    modal.hidden = true;

    modal.innerHTML =
      '<div class="article-modal-box">' +
        '<button type="button" class="article-modal-close" id="articleModalClose" aria-label="Đóng bài viết">&times;</button>' +
        '<div class="article-modal-hero">' +
          '<img id="articleModalImg" src="" alt="" />' +
          '<div class="article-modal-badges">' +
            '<span class="article-modal-cat" id="articleModalCat"></span>' +
            '<span class="article-modal-date" id="articleModalDate"></span>' +
          '</div>' +
        '</div>' +
        '<div class="article-modal-content">' +
          '<h2 class="article-modal-title" id="articleModalTitle"></h2>' +
          '<div class="article-modal-body" id="articleModalBody"></div>' +
          '<div class="article-modal-box-hl">' +
            '<h3 class="article-modal-hl-title">Điểm nổi bật chính</h3>' +
            '<ul class="article-modal-hl-list" id="articleModalHighlights"></ul>' +
          '</div>' +
          '<div class="article-modal-footer">' +
            '<a href="lien-he.html" class="article-modal-cta" id="articleModalCta">Đăng ký tư vấn khóa học liên quan</a>' +
            '<button type="button" class="article-modal-btn-sec" id="articleModalCopyBtn">Sao chép liên kết</button>' +
            '<button type="button" class="article-modal-btn-sec" id="articleModalCloseBtn">Đóng</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    var closeX = document.getElementById('articleModalClose');
    var closeBtn = document.getElementById('articleModalCloseBtn');
    var copyBtn = document.getElementById('articleModalCopyBtn');
    var modalImg = document.getElementById('articleModalImg');
    var modalCat = document.getElementById('articleModalCat');
    var modalDate = document.getElementById('articleModalDate');
    var modalTitle = document.getElementById('articleModalTitle');
    var modalBody = document.getElementById('articleModalBody');
    var modalHl = document.getElementById('articleModalHighlights');
    var modalCta = document.getElementById('articleModalCta');
    var lastTrigger = null;
    var activeArticleId = '';

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
      document.body.classList.remove('has-open-modal');
      syncArticleUrl('');
      activeArticleId = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }

    function openModal(card, trigger) {
      lastTrigger = trigger || document.activeElement;
      var img = card.querySelector('.activity-thumb-wrap img');
      var dateSpan = card.querySelector('.activity-date-pill span');
      var titleEl = card.querySelector('.activity-title');
      var descEl = card.querySelector('.activity-desc');
      var articleId = (card.getAttribute('data-article-id') || '').trim();

      var titleText = titleEl ? titleEl.textContent.trim() : 'Hoạt động Ngôn ngữ & EQ';
      var descText = descEl ? descEl.textContent.trim() : '';
      var data = resolveArticleContent(articleId, titleText, descText);
      activeArticleId = articleId || data.id || '';

      modalImg.src = img ? img.getAttribute('src') : 'cv/04ab57e5cbae3298563b97255470e000a60fb748.png';
      modalImg.alt = titleText;
      modalCat.textContent = data.category;
      modalDate.textContent = dateSpan ? dateSpan.textContent.trim() : '2026';
      modalTitle.textContent = titleText;

      modalBody.textContent = '';
      data.paragraphs.forEach(function (para) {
        var p = document.createElement('p');
        p.textContent = para;
        modalBody.appendChild(p);
      });

      modalHl.textContent = '';
      data.highlights.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        modalHl.appendChild(li);
      });

      modalCta.href = 'lien-he.html?khoa=' + (data.ctaSlug || 'tieu-hoc-lop-1-2');

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      document.body.classList.add('has-open-modal');
      if (activeArticleId) syncArticleUrl(activeArticleId);
      closeX.focus();
    }

    cards.forEach(function (card) {
      var link = card.querySelector('.study-link-sky');
      if (!link) return;
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(card, link);
      });
    });

    copyBtn.addEventListener('click', function () {
      var shareUrl = window.location.href;
      var notify = function (msg) {
        if (typeof window.showSiteToast === 'function') window.showSiteToast(msg);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(shareUrl).then(
          function () { notify('Đã sao chép liên kết bài viết.'); },
          function () { notify('Liên kết: ' + shareUrl); }
        );
      } else {
        notify('Liên kết bài viết đã hiển thị trên thanh địa chỉ.');
      }
    });

    closeX.addEventListener('click', closeModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice
          .call(modal.querySelectorAll(FOCUSABLE_SELECTOR))
          .filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* Auto-open shared deep-link ?bai=<articleId> */
    var initParams = new URLSearchParams(window.location.search);
    var requestedId = (initParams.get('bai') || '').trim();
    if (requestedId) {
      var targetCard = document.querySelector('.activity-card[data-article-id="' + requestedId.replace(/"/g, '') + '"]');
      if (targetCard) {
        openModal(targetCard, targetCard.querySelector('.study-link-sky'));
      }
    }
  }

  /* ========================================================================
     4. SCHEDULE TABLE LEVEL FILTER (lich-khai-giang.html)
     ======================================================================== */
  function initScheduleFilter() {
    var filterBar = document.getElementById('scheduleLevelFilter');
    var rows = document.querySelectorAll('#scheduleTableBody tr[data-level]');
    if (!filterBar || !rows.length) return;

    var countEl = document.getElementById('scheduleVisibleCount');
    var buttons = filterBar.querySelectorAll('[data-sch-filter]');

    function applyFilter(level) {
      var visible = 0;
      rows.forEach(function (tr) {
        var match = level === 'all' || tr.getAttribute('data-level') === level;
        tr.hidden = !match;
        if (match) visible++;
      });
      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-sch-filter') === level;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (countEl) {
        countEl.textContent = 'Hiển thị ' + visible + ' lớp sắp khai giảng';
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-sch-filter') || 'all');
      });
    });

    applyFilter('all');
  }

  /* ========================================================================
     5. FAQ ACCORDION (lien-he.html)
     ======================================================================== */
  function initFaqAccordion() {
    var faqRoot = document.getElementById('faqAccordion');
    if (!faqRoot) return;

    var triggers = faqRoot.querySelectorAll('.faq-trigger');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        /* Close siblings for clean reading */
        triggers.forEach(function (other) {
          if (other !== btn) {
            other.setAttribute('aria-expanded', 'false');
            var otherPanel = document.getElementById(other.getAttribute('aria-controls') || '');
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ========================================================================
     6. 3-STEP LEARNING PATHWAY ADVISOR (chuong-trinh-hoc.html)
     ======================================================================== */
  var PATHWAY_MATRIX = {
    'tieu-hoc:nen-tang': {
      course: 'Nền tảng Ngôn ngữ & Đọc hiểu (Lớp 1 – 2) / Viết văn sáng tạo (Lớp 3 – 4)',
      slug: 'tieu-hoc-lop-1-2',
      summary: 'Giúp con mở rộng vốn từ, yêu thích đọc sách, viết câu mạch lạc tự nhiên và không phụ thuộc văn mẫu.',
      teacherId: '1',
      teacherName: 'ThS. Nguyễn Minh Anh',
      courseHref: 'tieu-hoc.html',
      duration: '2 buổi/tuần · Sĩ số 12–14 học sinh'
    },
    'tieu-hoc:eq': {
      course: 'Kỹ năng Giao tiếp, Thuyết trình & Trí tuệ cảm xúc EQ Tiểu học',
      slug: 'tieu-hoc-giao-tiep-eq',
      summary: 'Khơi mở sự tự tin cầm micro, gọi tên cảm xúc và biết cách lắng nghe, chia sẻ tích cực với thầy cô, bạn bè.',
      teacherId: '3',
      teacherName: 'ThS. Phạm Quốc Bảo',
      courseHref: 'tieu-hoc.html',
      duration: '1–2 buổi/tuần · Thực hành sân khấu & đóng vai'
    },
    'tieu-hoc:luyen-thi': {
      course: 'Ôn thi chuyển cấp Tiếng Việt lớp 5 lên lớp 6 Chất lượng cao',
      slug: 'on-thi-lop-5-len-6',
      summary: 'Hệ thống trọng tâm đọc hiểu, luyện từ và câu, cảm thụ văn học kèm luyện đề sát cấu trúc tuyển sinh lớp 6.',
      teacherId: '7',
      teacherName: 'ThS. Vũ Phương Thảo',
      courseHref: 'luyen-thi.html',
      duration: '2 buổi/tuần · Chấm chữa bài 1-1'
    },
    'thcs:nen-tang': {
      course: 'Ngữ văn nền tảng & Tư duy Nghị luận THCS (Lớp 6 – 8)',
      slug: 'thcs-lop-6-7',
      summary: 'Làm chủ kỹ năng đọc hiểu ngữ liệu mới theo chương trình GDPT 2018 và rèn tư duy phân tích sâu sắc.',
      teacherId: '2',
      teacherName: 'ThS. Trần Thu Hà',
      courseHref: 'thcs.html',
      duration: '2 buổi/tuần · Sơ đồ tư duy & luyện viết'
    },
    'thcs:eq': {
      course: 'Hùng biện, Tranh biện & Cân bằng cảm xúc EQ tuổi teen',
      slug: 'thcs-hung-bien-eq',
      summary: 'Xây dựng bản lĩnh tranh biện văn minh, thuyết trình thuyết phục và đồng hành tháo gỡ áp lực tâm lý tuổi dậy thì.',
      teacherId: '8',
      teacherName: 'Cô Bùi Ngọc Diệp',
      courseHref: 'thcs.html',
      duration: '1–2 buổi/tuần · Workshop trải nghiệm'
    },
    'thcs:luyen-thi': {
      course: 'Luyện thi Ngữ văn vào lớp 10 (Công lập top đầu & Trường Chuyên)',
      slug: 'luyen-thi-vao-10',
      summary: 'Tối ưu kỹ thuật viết Nghị luận xã hội & Nghị luận văn học, luyện đề thực chiến mục tiêu 8.5–9.25+.',
      teacherId: '2',
      teacherName: 'ThS. Trần Thu Hà',
      courseHref: 'luyen-thi.html',
      duration: '2–3 buổi/tuần · Thi thử định kỳ hàng tháng'
    },
    'thpt:nen-tang': {
      course: 'Ngữ văn chuyên sâu & Tư duy học thuật THPT (Lớp 10 – 11)',
      slug: 'thpt-lop-10-11',
      summary: 'Nâng cao chiều sâu lập luận, kỹ năng viết học thuật và tư duy phản biện đa chiều cho học sinh cấp 3.',
      teacherId: '4',
      teacherName: 'PGS.TS. Lê Hoàng Nam',
      courseHref: 'thpt.html',
      duration: '2 buổi/tuần · Chuyên đề nâng cao'
    },
    'thpt:eq': {
      course: 'Trí tuệ cảm xúc EQ, Quản trị áp lực & Định hướng bản thân',
      slug: 'thpt-eq-dinh-huong',
      summary: 'Giúp học sinh THPT kiểm soát lo âu thi cử, tự tin giao tiếp học thuật và xác định mục tiêu đại học rõ ràng.',
      teacherId: '5',
      teacherName: 'TS. Diệu Lan Phương',
      courseHref: 'thpt.html',
      duration: '1–2 buổi/tuần · Kèm cố vấn chuyên môn'
    },
    'thpt:luyen-thi': {
      course: 'Luyện thi Tốt nghiệp THPT Quốc gia & Đánh giá năng lực (HSA & V-ACT)',
      slug: 'luyen-thi-thpt-quoc-gia',
      summary: 'Tổng ôn trọn bộ chuyên đề trọng tâm, tối ưu tốc độ lập ý và chiến thuật phòng thi bứt phá điểm 9+.',
      teacherId: '4',
      teacherName: 'PGS.TS. Lê Hoàng Nam',
      courseHref: 'luyen-thi.html',
      duration: '2–3 buổi/tuần · Chấm chữa bài trực tiếp'
    }
  };

  function initPathwayAdvisor() {
    var root = document.getElementById('pathwayAdvisor');
    if (!root) return;

    var selectedLevel = 'tieu-hoc';
    var selectedGoal = 'nen-tang';

    var levelBtns = root.querySelectorAll('[data-pw-level]');
    var goalBtns = root.querySelectorAll('[data-pw-goal]');
    var courseEl = document.getElementById('pwResultCourse');
    var summaryEl = document.getElementById('pwResultSummary');
    var durationEl = document.getElementById('pwResultDuration');
    var teacherLink = document.getElementById('pwResultTeacher');
    var programLink = document.getElementById('pwResultProgramLink');
    var consultLink = document.getElementById('pwResultConsultLink');

    function renderResult() {
      var rec = PATHWAY_MATRIX[selectedLevel + ':' + selectedGoal] || PATHWAY_MATRIX['tieu-hoc:nen-tang'];
      var liveTeacherName = getCmsOverride('teacher.' + rec.teacherId + '.name', rec.teacherName);

      courseEl.textContent = rec.course;
      summaryEl.textContent = rec.summary;
      durationEl.textContent = rec.duration;
      teacherLink.textContent = liveTeacherName;
      teacherLink.href = 'chi-tiet-giao-vien.html?id=' + rec.teacherId;
      programLink.href = rec.courseHref;
      consultLink.href = 'lien-he.html?khoa=' + (rec.slug || 'tieu-hoc-lop-1-2');

      levelBtns.forEach(function (b) {
        var active = b.getAttribute('data-pw-level') === selectedLevel;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      goalBtns.forEach(function (b) {
        var active = b.getAttribute('data-pw-goal') === selectedGoal;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    levelBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        selectedLevel = b.getAttribute('data-pw-level') || 'tieu-hoc';
        renderResult();
      });
    });

    goalBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        selectedGoal = b.getAttribute('data-pw-goal') || 'nen-tang';
        renderResult();
      });
    });

    renderResult();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initConsultPrefill();
    initArticleModal();
    initScheduleFilter();
    initFaqAccordion();
    initPathwayAdvisor();
  });
})();

