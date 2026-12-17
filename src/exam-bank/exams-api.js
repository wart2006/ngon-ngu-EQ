/**
 * ExamsAPI — Contract-first interface module for Exam & Answer Key Bank.
 * Supports filtering by grade level (Tiểu học, THCS/Cấp 2, THPT/Cấp 3),
 * category/exam type, keyword search, and pagination.
 */
(function (globalScope) {
  'use strict';

  /**
   * @typedef {'tieu-hoc'|'thcs'|'thpt'} ExamLevel
   * @typedef {'chuyen-cap'|'hoc-ky'|'luyen-tap'} ExamCategory
   */

  /**
   * @typedef {Object} ExamItem
   * @property {string} id
   * @property {ExamLevel} level
   * @property {string} levelLabel
   * @property {'yellow'|'green'|'blue'} theme
   * @property {ExamCategory} category
   * @property {string} categoryLabel
   * @property {string} gradeTag
   * @property {string} title
   * @property {string} summary
   * @property {string} duration
   * @property {string} year
   * @property {string} structure
   * @property {string[]} sampleQuestions
   * @property {string[]} answerGuide
   */

  /** @type {ReadonlyArray<ExamItem>} */
  const EXAMS_STORE = Object.freeze([
    /* ===================== TIỂU HỌC (6 ĐỀ) ===================== */
    {
      id: 'TH-01',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'chuyen-cap',
      categoryLabel: 'Thi chuyển cấp',
      gradeTag: 'Lớp 5 lên 6',
      title: 'Đề ôn thi chuyển cấp lớp 5 lên 6 — Đọc hiểu & Cảm thụ Tiếng Việt (Đề số 01)',
      summary: 'Bám sát cấu trúc tuyển sinh vào lớp 6 các trường THCS chất lượng cao, rèn kỹ năng đọc hiểu văn bản truyện và viết đoạn cảm thụ.',
      duration: '45 phút',
      year: '2025 – 2026',
      structure: '2 phần (Đọc hiểu + Viết)',
      sampleQuestions: [
        'Phần I — Đọc hiểu (5,0 điểm): Đọc đoạn trích “Chiếc lá cuối cùng của mùa thu” và xác định biện pháp tu từ nhân hóa, nêu tác dụng gợi hình gợi cảm.',
        'Phần II — Cảm thụ & Viết đoạn (5,0 điểm): Viết đoạn văn ngắn (10–12 câu) kể lại một việc làm nhỏ mang lại niềm vui lớn cho người thân, trong đó sử dụng ít nhất một câu ghép.'
      ],
      answerGuide: [
        'Phần I: Chỉ đúng hình ảnh nhân hóa (“chiếc lá khẽ thì thầm cùng gió”), giải thích tác dụng giúp cảnh vật sinh động, gần gũi và giàu cảm xúc.',
        'Phần II: Đảm bảo đủ bố cục mở đoạn – thân đoạn – kết đoạn; diễn đạt tự nhiên, chân thật, gạch chân rõ câu ghép sử dụng trong bài.'
      ]
    },
    {
      id: 'TH-02',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'chuyen-cap',
      categoryLabel: 'Thi chuyển cấp',
      gradeTag: 'Lớp 5 lên 6',
      title: 'Đề luyện thi Tiếng Việt chất lượng cao vào lớp 6 — Từ loại & Câu (Đề số 02)',
      summary: 'Tập trung kiểm tra kiến thức từ đồng nghĩa, từ nhiều nghĩa, thành ngữ quen thuộc và kỹ năng viết đoạn văn miêu tả giàu hình ảnh.',
      duration: '45 phút',
      year: '2025 – 2026',
      structure: '10 câu trắc nghiệm + 2 tự luận',
      sampleQuestions: [
        'Câu 1–10 (5,0 điểm): Phân biệt nghĩa gốc và nghĩa chuyển của từ “đứng”, “chạy”; tìm cặp quan hệ từ thích hợp điền vào chỗ trống.',
        'Câu 11–12 (5,0 điểm): Viết đoạn văn miêu tả góc học tập hoặc khu vườn buổi sớm có sử dụng hình ảnh so sánh.'
      ],
      answerGuide: [
        'Trắc nghiệm: Chú ý ngữ cảnh câu để phân biệt nghĩa gốc/nghĩa chuyển (mỗi câu đúng 0,5 điểm).',
        'Tự luận: Miêu tả theo trình tự không gian hoặc thời gian rõ ràng, hình ảnh so sánh mới mẻ, không lặp từ.'
      ]
    },
    {
      id: 'TH-03',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 4',
      title: 'Đề kiểm tra cuối học kỳ II môn Tiếng Việt lớp 4 — Chương trình GDPT mới',
      summary: 'Hệ thống câu hỏi đánh giá năng lực đọc hiểu văn bản thông tin, luyện từ và câu cùng bài tập làm văn kể chuyện sáng tạo.',
      duration: '60 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu + Luyện từ & câu + Viết',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc văn bản thông tin về hành trình bảo vệ rừng xanh và trả lời 5 câu hỏi tìm chi tiết chính.',
        'Phần II (6,0 điểm): Tìm chủ ngữ, vị ngữ, trạng ngữ trong câu; viết bài văn kể lại một chuyến đi trải nghiệm đáng nhớ của em.'
      ],
      answerGuide: [
        'Đọc hiểu: Trả lời ngắn gọn, đúng trọng tâm dựa vào dẫn chứng trong văn bản.',
        'Tập làm văn: Mở bài trực tiếp hoặc gián tiếp hấp dẫn, thân bài kể rõ diễn biến và cảm xúc, kết bài nêu bài học rút ra.'
      ]
    },
    {
      id: 'TH-04',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 3',
      title: 'Phiếu luyện đọc hiểu & Mở rộng vốn từ cảm xúc — Tiếng Việt lớp 3',
      summary: 'Kết hợp phát triển ngôn ngữ và trí tuệ cảm xúc (EQ), giúp học sinh lớp 3 gọi tên cảm xúc và đặt câu mạch lạc.',
      duration: '40 phút',
      year: '2025 – 2026',
      structure: '6 bài tập thực hành',
      sampleQuestions: [
        'Bài 1–3 (5,0 điểm): Đọc truyện ngắn “Người bạn mới ở lớp 3A”, tìm các từ ngữ miêu tả tâm trạng nhân vật và đặt 3 câu có dấu chấm than.',
        'Bài 4–6 (5,0 điểm): Viết đoạn văn 7–9 câu chia sẻ về một người bạn mà em quý mến nhất.'
      ],
      answerGuide: [
        'Gợi ý từ ngữ cảm xúc: bỡ ngỡ, háo hức, ấm áp, tự hào, đồng cảm.',
        'Đoạn văn cần nêu rõ kỷ niệm chung giữa hai bạn và lý do em trân trọng tình bạn ấy.'
      ]
    },
    {
      id: 'TH-05',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 5',
      title: 'Đề thi học kỳ I môn Tiếng Việt lớp 5 — Đọc hiểu & Viết bài văn tả cảnh',
      summary: 'Đề kiểm tra định kỳ bám sát sách giáo khoa mới, kèm đáp án chi tiết và thang điểm chấm từng ý rõ ràng.',
      duration: '60 phút',
      year: '2025 – 2026',
      structure: '2 phần (Đọc 5đ + Viết 5đ)',
      sampleQuestions: [
        'Phần I (5,0 điểm): Đọc bài thơ về quê hương, xác định điệp ngữ và nêu cảm nhận về tình yêu thiên nhiên của tác giả.',
        'Phần II (5,0 điểm): Viết bài văn tả một cảnh đẹp thiên nhiên vào buổi bình minh hoặc hoàng hôn mà em từng quan sát.'
      ],
      answerGuide: [
        'Phần I: Xác định chính xác cụm từ lặp lại, nêu được nhịp điệu và sắc thái nhấn mạnh cảm xúc.',
        'Phần II: Kết hợp miêu tả bằng nhiều giác quan (thị giác, thính giác, khứu giác) và lồng ghép cảm xúc tự nhiên.'
      ]
    },
    {
      id: 'TH-06',
      level: 'tieu-hoc',
      levelLabel: 'Tiểu học',
      theme: 'yellow',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 2',
      title: 'Bộ đề rèn kỹ năng Đọc hiểu & Viết câu sáng tạo dành cho học sinh lớp 2',
      summary: 'Giúp học sinh lớp 2 làm quen với bài đọc ngắn sinh động, biết cách trả lời tròn câu và viết đoạn 4–5 câu đúng chính tả.',
      duration: '35 phút',
      year: '2025 – 2026',
      structure: '5 câu hỏi tương tác',
      sampleQuestions: [
        'Câu 1–3 (6,0 điểm): Đọc câu chuyện “Chú sóc biết sẻ chia”, nối nhân vật với hành động đúng và điền dấu chấm, dấu chấm hỏi thích hợp.',
        'Câu 4–5 (4,0 điểm): Viết 4–5 câu giới thiệu về một đồ vật thân quen trong gia đình em.'
      ],
      answerGuide: [
        'Chú ý viết hoa chữ cái đầu câu và tên riêng, đặt đúng dấu câu cuối câu kể và câu hỏi.',
        'Khuyến khích bé nêu đặc điểm nổi bật về màu sắc, công dụng và tình cảm với đồ vật.'
      ]
    },

    /* ===================== CẤP 2 / THCS (6 ĐỀ) ===================== */
    {
      id: 'THCS-01',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'chuyen-cap',
      categoryLabel: 'Thi chuyển cấp',
      gradeTag: 'Lớp 9 vào 10',
      title: 'Đề thi thử Ngữ văn tuyển sinh vào lớp 10 THPT công lập — Đề số 01',
      summary: 'Cấu trúc chuẩn mới với ngữ liệu đọc hiểu ngoài SGK, đoạn văn nghị luận văn học và bài nghị luận xã hội về bản lĩnh tuổi trẻ.',
      duration: '120 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu (4đ) + Viết (6đ)',
      sampleQuestions: [
        'Phần I — Đọc hiểu (4,0 điểm): Đọc đoạn trích truyện ngắn hiện đại và trả lời 5 câu hỏi về ngôi kể, biện pháp tu từ và thông điệp nhân sinh.',
        'Phần II — Viết (6,0 điểm): (1) Viết đoạn văn 200 chữ phân tích diễn biến tâm trạng nhân vật. (2) Viết bài văn nghị luận xã hội khoảng 400 chữ bàn về giá trị của sự lắng nghe trong gia đình.'
      ],
      answerGuide: [
        'Đọc hiểu: Trình bày rõ từng ý, trích dẫn ngắn gọn từ ngữ liệu để chứng minh nhận xét.',
        'Nghị luận xã hội: Giải thích rõ khái niệm “lắng nghe”, phân tích ý nghĩa đối với sự thấu hiểu, nêu dẫn chứng thực tế và bài học nhận thức, hành động.'
      ]
    },
    {
      id: 'THCS-02',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'chuyen-cap',
      categoryLabel: 'Thi chuyển cấp',
      gradeTag: 'Lớp 9 vào 10',
      title: 'Đề luyện thi chuyên Văn vào lớp 10 — Tư duy Lý luận & Cảm thụ sâu (Đề số 02)',
      summary: 'Dành cho học sinh mục tiêu thi vào lớp 10 chuyên Văn và bồi dưỡng học sinh giỏi cấp Thành phố, kèm hướng dẫn lập dàn ý sắc bén.',
      duration: '150 phút',
      year: '2025 – 2026',
      structure: '2 câu tự luận chuyên sâu',
      sampleQuestions: [
        'Câu 1 — Nghị luận xã hội (4,0 điểm): Bàn luận về nhận định “Trưởng thành không phải là khi ta biết nói những điều lớn lao, mà là khi ta hiểu được những điều giản dị”.',
        'Câu 2 — Nghị luận văn học (6,0 điểm): Từ một nhận định về sức sống của thơ ca, phân tích hai bài thơ tự chọn để làm sáng tỏ.'
      ],
      answerGuide: [
        'Câu 1: Mở rộng vấn đề theo chiều sâu phản biện, đối chiếu giữa hình thức hào nhoáng và giá trị cốt lõi bền vững.',
        'Câu 2: Giải thích tường minh nhận định lý luận văn học, chọn tác phẩm tiêu biểu có chiều sâu hình ảnh và phân tích nghệ thuật tinh tế.'
      ]
    },
    {
      id: 'THCS-03',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 8',
      title: 'Đề kiểm tra cuối học kỳ II môn Ngữ văn lớp 8 — Đọc hiểu thơ & Nghị luận',
      summary: 'Đánh giá toàn diện kỹ năng đọc hiểu thơ hiện đại, thực hành tiếng Việt (câu phủ định, trợ từ, thán từ) và viết bài phân tích tác phẩm.',
      duration: '90 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu (4đ) + Viết (6đ)',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc bài thơ lục bát ngoài chương trình, xác định thể thơ, vần nhịp và ý nghĩa hình ảnh ẩn dụ trung tâm.',
        'Phần II (6,0 điểm): Viết bài văn phân tích nội dung chủ đề và những nét đặc sắc về nghệ thuật của bài thơ trên.'
      ],
      answerGuide: [
        'Chỉ rõ đặc trưng vần lưng, vần chân của thơ lục bát và tác dụng tạo âm điệu mượt mà, sâu lắng.',
        'Bài phân tích cần bám sát bố cục bài thơ, tránh diễn xuôi, luôn gắn nội dung cảm xúc với tín hiệu nghệ thuật.'
      ]
    },
    {
      id: 'THCS-04',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 7',
      title: 'Đề kiểm tra giữa học kỳ II môn Ngữ văn lớp 7 — Văn bản nghị luận & Truyện ngụ ngôn',
      summary: 'Giúp học sinh lớp 7 rèn khả năng xác định luận điểm, lý lẽ, bằng chứng và viết bài văn nghị luận về một vấn đề trong đời sống.',
      duration: '90 phút',
      year: '2025 – 2026',
      structure: '2 phần có hướng dẫn chấm',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc văn bản bàn về thói quen đọc sách ở học sinh THCS, chỉ ra luận đề và hai bằng chứng tiêu biểu.',
        'Phần II (6,0 điểm): Viết bài văn trình bày suy nghĩ của em về vai trò của tinh thần tự giác trong học tập.'
      ],
      answerGuide: [
        'Đọc hiểu: Phân biệt rạch ròi giữa luận đề (vấn đề bao trùm) và luận điểm (các ý triển khai).',
        'Bài viết: Hệ thống 2–3 luận điểm rõ ràng, có lý lẽ thuyết phục và ví dụ gần gũi từ đời sống học đường.'
      ]
    },
    {
      id: 'THCS-05',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 6',
      title: 'Đề luyện tập Ngữ văn lớp 6 — Truyền thuyết, Cổ tích & Kể lại trải nghiệm',
      summary: 'Củng cố nền tảng chuyển cấp vào lớp 6 với hệ thống câu hỏi đọc hiểu văn bản văn học và hướng dẫn xây dựng dàn ý bài văn kể chuyện.',
      duration: '60 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu + Tiếng Việt + Viết',
      sampleQuestions: [
        'Phần I (5,0 điểm): Đọc đoạn trích truyện cổ tích, nêu chi tiết kỳ ảo và ý nghĩa thể hiện ước mơ công bằng của nhân dân.',
        'Phần II (5,0 điểm): Viết bài văn kể lại một trải nghiệm đáng nhớ của em cùng gia đình hoặc bạn bè bằng ngôi thứ nhất.'
      ],
      answerGuide: [
        'Tiếng Việt: Xác định chính xác cụm danh từ, từ láy và tác dụng gợi tả của chúng trong đoạn trích.',
        'Bài viết ngôi thứ nhất (“tôi” / “em”): Tập trung vào diễn biến sự việc chính và bài học cảm xúc đọng lại.'
      ]
    },
    {
      id: 'THCS-06',
      level: 'thcs',
      levelLabel: 'Cấp 2 (THCS)',
      theme: 'green',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 9',
      title: 'Chuyên đề luyện viết đoạn Nghị luận xã hội 200 chữ — Bộ 5 đề thực chiến lớp 9',
      summary: 'Tuyển chọn 5 chủ đề nóng về công nghệ, cảm xúc, kỷ luật cá nhân và lòng biết ơn kèm bài mẫu phân tích cấu trúc đạt điểm tối đa.',
      duration: '60 phút',
      year: '2025 – 2026',
      structure: '5 đề + Dàn ý & Rubric chấm',
      sampleQuestions: [
        'Đề luyện số 1: Viết đoạn văn khoảng 200 chữ bàn về cách làm chủ cảm xúc khi đối diện với áp lực điểm số.',
        'Đề luyện số 2: Viết đoạn văn khoảng 200 chữ về ý nghĩa của việc giữ gìn sự tử tế trên không gian mạng.'
      ],
      answerGuide: [
        'Đảm bảo đúng dung lượng đoạn văn (không xuống dòng ngắt đoạn), có câu chủ đề rõ ràng.',
        'Triển khai gọn theo mô hình: Giải thích ngắn gọn → Bàn luận 2 góc nhìn → Dẫn chứng tiêu biểu → Liên hệ bản thân.'
      ]
    },

    /* ===================== CẤP 3 / THPT (6 ĐỀ) ===================== */
    {
      id: 'THPT-01',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'chuyen-cap',
      categoryLabel: 'Thi THPT Quốc gia',
      gradeTag: 'Lớp 12',
      title: 'Đề thi thử Tốt nghiệp THPT môn Ngữ văn chuẩn cấu trúc 2026 — Đề số 01',
      summary: 'Đề thi thử hoàn toàn dùng ngữ liệu ngoài SGK theo định hướng đánh giá năng lực mới của Bộ GD&ĐT, kèm thang điểm chi tiết đến 0,25đ.',
      duration: '120 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu (4đ) + Viết (6đ)',
      sampleQuestions: [
        'Phần I — Đọc hiểu (4,0 điểm): Đọc văn bản thơ tự do hiện đại về khát vọng cống hiến và trả lời 5 câu hỏi từ mức độ nhận biết đến vận dụng.',
        'Phần II — Viết (6,0 điểm): (Câu 1 — 2,0đ) Viết đoạn văn nghị luận 200 chữ phân tích hình tượng trung tâm. (Câu 2 — 4,0đ) Viết bài văn 600 chữ bàn về năng lực tự học của người trẻ trong kỷ nguyên AI.'
      ],
      answerGuide: [
        'Phần I: Phân tách rõ câu trả lời từng ý, nêu cụ thể hiệu quả nghệ thuật của nhịp thơ tự do và điệp cấu trúc.',
        'Phần II: Bài nghị luận xã hội cần có góc nhìn đa chiều (cơ hội và thách thức của AI), lập luận chặt chẽ và giải pháp khả thi.'
      ]
    },
    {
      id: 'THPT-02',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'chuyen-cap',
      categoryLabel: 'Thi THPT Quốc gia',
      gradeTag: 'Lớp 12',
      title: 'Đề luyện thi THPT Quốc gia — Đọc hiểu Truyện ngắn & Nghị luận văn học (Đề số 02)',
      summary: 'Rèn kỹ năng phân tích tình huống truyện, điểm nhìn trần thuật và viết bài nghị luận văn học giàu chiều sâu học thuật mục tiêu 8.5 – 9.5+.',
      duration: '120 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu (4đ) + Viết (6đ)',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc đoạn trích truyện ngắn đương đại, xác định điểm nhìn trần thuật và ý nghĩa chi tiết kết truyện.',
        'Phần II (6,0 điểm): Viết bài văn khoảng 600 chữ phân tích nghệ thuật xây dựng nhân vật trong đoạn trích và liên hệ giá trị nhân đạo.'
      ],
      answerGuide: [
        'Chỉ rõ sự dịch chuyển điểm nhìn từ người kể chuyện toàn tri sang điểm nhìn bên trong nhân vật.',
        'Phân tích sâu cả ngoại hình, hành động, độc thoại nội tâm và giọng điệu trần thuật giàu trắc ẩn.'
      ]
    },
    {
      id: 'THPT-03',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 11',
      title: 'Đề kiểm tra cuối học kỳ II môn Ngữ văn lớp 11 — Văn bản ký & Nghị luận xã hội',
      summary: 'Bám sát chương trình Ngữ văn 11 mới với ngữ liệu bút ký giàu chất trữ tình và đề nghị luận xã hội gắn với định hướng nghề nghiệp.',
      duration: '90 phút',
      year: '2025 – 2026',
      structure: 'Đọc hiểu (4đ) + Viết (6đ)',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc đoạn trích tùy bút về vẻ đẹp văn hóa vùng miền, phân tích sự kết hợp giữa yếu tố tự sự và trữ tình.',
        'Phần II (6,0 điểm): Viết bài văn nghị luận về tầm quan trọng của việc giữ gìn bản sắc văn hóa dân tộc trong bối cảnh hội nhập.'
      ],
      answerGuide: [
        'Đọc hiểu: Chỉ ra rõ cái “tôi” trữ tình tài hoa, giàu cảm xúc của tác giả trong thể loại tùy bút.',
        'Bài viết: Làm rõ mối quan hệ biện chứng giữa “hòa nhập” và “không hòa tan”, đưa dẫn chứng văn hóa đương đại thuyết phục.'
      ]
    },
    {
      id: 'THPT-04',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'hoc-ky',
      categoryLabel: 'Đề học kỳ',
      gradeTag: 'Lớp 10',
      title: 'Đề kiểm tra học kỳ I môn Ngữ văn lớp 10 — Sử thi, Thơ Đường luật & Tư duy viết',
      summary: 'Giúp học sinh đầu cấp THPT làm quen chuẩn đánh giá năng lực cấp 3, nắm chắc kỹ thuật đọc hiểu thơ cổ điển và viết văn phân tích.',
      duration: '90 phút',
      year: '2025 – 2026',
      structure: '2 phần + Bảng kiểm tự chấm',
      sampleQuestions: [
        'Phần I (4,0 điểm): Đọc bài thơ thất ngôn bát cú Đường luật, xác định phép đối ở hai câu thực – luận và cảm hứng chủ đạo.',
        'Phần II (6,0 điểm): Viết bài văn phân tích, đánh giá vẻ đẹp tâm hồn của nhân vật trữ tình qua bài thơ trên.'
      ],
      answerGuide: [
        'Phân tích rõ nghệ thuật tả cảnh ngụ tình, phép đối chỉnh về từ loại và thanh điệu trong thơ Đường luật.',
        'Đánh giá được giá trị thẩm mỹ và thông điệp nhân văn vượt thời gian của tác phẩm.'
      ]
    },
    {
      id: 'THPT-05',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 12',
      title: 'Đề luyện Đánh giá Năng lực (ĐGNL) — Phần Tư duy Ngôn ngữ & Đọc hiểu văn bản',
      summary: 'Tổng hợp 30 câu hỏi tư duy ngôn ngữ, logic câu, sửa lỗi diễn đạt và đọc hiểu văn bản khoa học – văn học theo chuẩn kỳ thi ĐGNL ĐHQG.',
      duration: '60 phút',
      year: '2025 – 2026',
      structure: '30 câu trắc nghiệm + Giải thích',
      sampleQuestions: [
        'Nhóm câu 1–15: Nhận diện lỗi sai ngữ pháp, lỗi dùng từ Hán Việt, xác định từ khác loại theo trường nghĩa.',
        'Nhóm câu 16–30: Đọc nhanh 3 đoạn văn bản (khoa học xã hội, nghệ thuật, kinh tế) và suy luận ý chính, thái độ tác giả.'
      ],
      answerGuide: [
        'Áp dụng chiến thuật đọc lướt tìm từ khóa (skimming/scanning) để tối ưu thời gian 2 phút/câu.',
        'Mỗi câu đều có giải thích ngắn gọn vì sao phương án đúng và bẫy nhiễu của các phương án sai.'
      ]
    },
    {
      id: 'THPT-06',
      level: 'thpt',
      levelLabel: 'Cấp 3 (THPT)',
      theme: 'blue',
      category: 'luyen-tap',
      categoryLabel: 'Đề luyện tập',
      gradeTag: 'Lớp 11 – 12',
      title: 'Bộ đề rèn kỹ năng So sánh, Đánh giá hai tác phẩm văn học (Chương trình THPT)',
      summary: 'Chuyên đề chuyên sâu rèn kỹ năng đối chiếu hai đoạn trích thơ hoặc truyện, giúp học sinh bứt phá điểm số ở câu nghị luận văn học.',
      duration: '90 phút',
      year: '2025 – 2026',
      structure: '2 đề thực chiến + Dàn ý chuẩn',
      sampleQuestions: [
        'Đề 1: Viết bài văn so sánh vẻ đẹp của hình tượng thiên nhiên và cảm xúc nhân vật trữ tình trong hai đoạn thơ hiện đại.',
        'Đề 2: So sánh cách khắc họa vẻ đẹp con người lao động trong hai đoạn trích truyện ngắn sau năm 1975.'
      ],
      answerGuide: [
        'Trình bày rõ điểm tương đồng (đề tài, cảm hứng nhân văn) và điểm khác biệt (phong cách tác giả, giọng điệu, phương thức biểu đạt).',
        'Lý giải được nguyên nhân tạo nên sự gặp gỡ và nét riêng độc đáo của mỗi nhà văn, nhà thơ.'
      ]
    }
  ]);

  const VALID_LEVELS = new Set(['all', 'tieu-hoc', 'thcs', 'thpt']);
  const VALID_CATEGORIES = new Set(['all', 'chuyen-cap', 'hoc-ky', 'luyen-tap']);
  const EXAMS_CMS_STORAGE_KEY = 'cc_exams_cms_v1';

  function readExamsCmsState(customStorage) {
    const store =
      customStorage ||
      (typeof globalScope.localStorage !== 'undefined' ? globalScope.localStorage : null);
    if (!store) return null;
    try {
      const raw = store.getItem(EXAMS_CMS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function getMergedExams(customStorage) {
    const cms = readExamsCmsState(customStorage);
    if (!cms) return EXAMS_STORE;

    const hiddenSet = new Set(Array.isArray(cms.hiddenIds) ? cms.hiddenIds : []);
    const overrides = cms.overrides && typeof cms.overrides === 'object' ? cms.overrides : {};
    const added = Array.isArray(cms.added) ? cms.added : [];

    const mergedDefaults = EXAMS_STORE.filter((item) => !hiddenSet.has(item.id)).map((item) => {
      const ov = overrides[item.id];
      return ov && typeof ov === 'object' ? { ...item, ...ov, id: item.id } : item;
    });

    const validAdded = added.filter((item) => item && item.id && item.title && VALID_LEVELS.has(item.level));
    return [...validAdded, ...mergedDefaults];
  }

  function ok(data) {
    return { status: 'ok', data };
  }

  function fail(httpStatus, code, message, details) {
    const error = { code, message };
    if (details !== undefined) error.details = details;
    return { status: 'error', httpStatus, error };
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  const ExamsAPI = Object.freeze({
    /**
     * Return immutable default exams list (used by Admin CMS).
     */
    getDefaultExams() {
      return EXAMS_STORE;
    },

    /**
     * Normalize level aliases (e.g. cap-2 -> thcs, cap-3 -> thpt) cleanly at boundary.
     * @param {string|null|undefined} rawLevel
     * @returns {'all'|'tieu-hoc'|'thcs'|'thpt'}
     */
    normalizeLevel(rawLevel) {
      const val = String(rawLevel || '').toLowerCase().trim();
      if (val === 'tieu-hoc' || val === 'tieuhoc' || val === 'cap-1') return 'tieu-hoc';
      if (val === 'thcs' || val === 'cap-2' || val === 'cap2') return 'thcs';
      if (val === 'thpt' || val === 'cap-3' || val === 'cap3') return 'thpt';
      return 'all';
    },

    /**
     * Normalize category value safely at boundary.
     * @param {string|null|undefined} rawCategory
     * @returns {'all'|'chuyen-cap'|'hoc-ky'|'luyen-tap'}
     */
    normalizeCategory(rawCategory) {
      const val = String(rawCategory || '').toLowerCase().trim();
      return VALID_CATEGORIES.has(val) ? val : 'all';
    },

    /**
     * Get counts per level for filter pill badges.
     */
    getLevelCounts(options) {
      const source = getMergedExams(options && options.storage);
      const counts = { all: source.length, 'tieu-hoc': 0, thcs: 0, thpt: 0 };
      source.forEach((item) => {
        if (Object.prototype.hasOwnProperty.call(counts, item.level)) {
          counts[item.level] += 1;
        }
      });
      return ok(counts);
    },

    /**
     * Get single exam by ID.
     * @param {string} rawId
     */
    getExam(rawId, options) {
      const id = String(rawId || '').trim();
      if (!id) {
        return fail(400, 'INVALID_EXAM_ID', 'Mã đề thi không hợp lệ.');
      }
      const source = getMergedExams(options && options.storage);
      const found = source.find((e) => e.id === id);
      if (!found) {
        return fail(404, 'EXAM_NOT_FOUND', `Không tìm thấy đề thi với mã ${id}.`, { id });
      }
      return ok(found);
    },

    /**
     * List exams with level, category, keyword filtering and pagination.
     * @param {Object} [params]
     * @param {'all'|'tieu-hoc'|'thcs'|'thpt'} [params.level='all']
     * @param {'all'|'chuyen-cap'|'hoc-ky'|'luyen-tap'} [params.category='all']
     * @param {string} [params.query='']
     * @param {number} [params.page=1]
     * @param {number} [params.pageSize=6]
     */
    listExams(params) {
      const opts = params && typeof params === 'object' ? params : {};
      const source = getMergedExams(opts.storage);
      const level = opts.level ? this.normalizeLevel(opts.level) : 'all';
      const category = opts.category ? String(opts.category).toLowerCase().trim() : 'all';
      if (!VALID_LEVELS.has(level)) {
        return fail(400, 'INVALID_LEVEL', 'Cấp học lọc không hợp lệ.', { level });
      }
      if (!VALID_CATEGORIES.has(category)) {
        return fail(400, 'INVALID_CATEGORY', 'Loại đề thi không hợp lệ.', { category });
      }

      const rawPage = opts.page === undefined ? 1 : Number(opts.page);
      const isAllPageSize = opts.pageSize === 'all' || opts.pageSize === undefined;
      const rawPageSize = isAllPageSize ? source.length || 100 : Number(opts.pageSize);
      if (!Number.isInteger(rawPage) || rawPage < 1) {
        return fail(400, 'INVALID_PAGINATION', 'Số trang không hợp lệ.', { page: opts.page });
      }
      if (!Number.isInteger(rawPageSize) || rawPageSize < 1 || rawPageSize > 200) {
        return fail(400, 'INVALID_PAGINATION', 'Số đề mỗi trang không hợp lệ.', { pageSize: opts.pageSize });
      }

      const normQuery = normalizeText(opts.query || '');
      const filtered = source.filter((item) => {
        if (level !== 'all' && item.level !== level) return false;
        if (category !== 'all' && item.category !== category) return false;
        if (normQuery) {
          const haystack = normalizeText(`${item.title} ${item.summary} ${item.gradeTag} ${item.levelLabel} ${item.categoryLabel} ${item.id}`);
          if (!haystack.includes(normQuery)) return false;
        }
        return true;
      });

      const totalItems = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / rawPageSize));
      const safePage = Math.min(rawPage, totalPages);
      const start = (safePage - 1) * rawPageSize;
      const items = filtered.slice(start, start + rawPageSize);

      return ok({
        items,
        pagination: {
          page: safePage,
          pageSize: rawPageSize,
          totalItems,
          totalPages,
          from: totalItems === 0 ? 0 : start + 1,
          to: Math.min(start + rawPageSize, totalItems)
        }
      });
    },

    /**
     * Build downloadable plain-text study sheet for an exam & its answer key.
     * @param {ExamItem} exam
     */
    buildExamDownloadText(exam) {
      const lines = [
        'CLB NGÔN NGỮ & EQ — CÁNH CAM BOOKS',
        '==================================================',
        `Mã đề: ${exam.id}`,
        `Tên đề: ${exam.title}`,
        `Cấp học: ${exam.levelLabel} (${exam.gradeTag})`,
        `Phân loại: ${exam.categoryLabel} | Thời gian: ${exam.duration} | Năm học: ${exam.year}`,
        '==================================================',
        '',
        'A. NỘI DUNG ĐỀ THI THAM KHẢO:',
        ...exam.sampleQuestions.map((q, idx) => `${idx + 1}. ${q}`),
        '',
        'B. ĐÁP ÁN & HƯỚNG DẪN CHẤM CHI TIẾT:',
        ...exam.answerGuide.map((a, idx) => `${idx + 1}. ${a}`),
        '',
        '--------------------------------------------------',
        'Hotline tư vấn lộ trình học & ôn thi: 0812 034 714',
        'Email: canhcambooks.com@gmail.com'
      ];
      return lines.join('\r\n');
    }
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExamsAPI;
  } else {
    globalScope.ExamsAPI = ExamsAPI;
  }
})(typeof window !== 'undefined' ? window : globalThis);

