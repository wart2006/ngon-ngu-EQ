/**
 * TeacherAPI — Contract-first interface module for Teacher Profile & Consultation.
 * Follows API & Interface Design principles:
 *  - Contract-first JSDoc type definitions & Input/Output separation
 *  - Consistent structured error semantics ({ status: 'error', error: { code, message, details } })
 *  - Boundary validation only at public entry points
 *  - Pagination & filtering on list operations
 *  - Idempotent consultation submission guarded by intent-derived keys
 */
(function (globalScope) {
  'use strict';

  /**
   * @typedef {Object} APIErrorBody
   * @property {string} code - Machine-readable UPPER_SNAKE error code
   * @property {string} message - Human-readable Vietnamese message
   * @property {Record<string, string>|Object} [details] - Optional field-level context
   */

  /**
   * @typedef {{ status: 'ok', data: T }} SuccessResult
   * @template T
   */

  /**
   * @typedef {{ status: 'error', httpStatus: number, error: APIErrorBody }} ErrorResult
   */

  /**
   * @typedef {Object} TeacherTimelineItem
   * @property {string} year
   * @property {string} title
   * @property {string} desc
   */

  /**
   * @typedef {Object} TeacherCourseItem
   * @property {string} title
   * @property {string} badge
   * @property {'yellow'|'green'|'blue'} theme
   * @property {string} href
   */

  /**
   * @typedef {Object} TeacherProfile
   * @property {string} id
   * @property {string} name
   * @property {string} shortTitle
   * @property {string} role
   * @property {string} photo
   * @property {string} expYears
   * @property {string} studentCount
   * @property {string} levelShort
   * @property {Array<'TIEU_HOC'|'THCS'|'THPT'>} levelCodes
   * @property {string} degree
   * @property {string} specialtyMain
   * @property {string} grades
   * @property {string} style
   * @property {string} quote
   * @property {string} summary
   * @property {string[]} bioParagraphs
   * @property {TeacherTimelineItem[]} timeline
   * @property {string[]} achievements
   * @property {string[]} tags
   * @property {TeacherCourseItem[]} courses
   */

  /**
   * @typedef {Object} ListTeachersParams
   * @property {number} [page=1]
   * @property {number} [pageSize=4]
   * @property {'ALL'|'TIEU_HOC'|'THCS'|'THPT'} [level='ALL']
   * @property {string} [excludeId]
   */

  /**
   * @typedef {Object} ConsultationInput
   * @property {string} fullName
   * @property {string} phone
   * @property {string} gradeLevel
   * @property {string} [note]
   * @property {string} [teacherId] - Optional legacy context field
   */

  /** @type {ReadonlyArray<TeacherProfile>} */
  const TEACHERS_STORE = Object.freeze([
    {
      id: '1',
      name: 'ThS. Nguyễn Minh Anh',
      shortTitle: 'Cô Minh Anh',
      role: 'Giáo viên Ngôn ngữ & Đọc hiểu Tiểu học',
      photo: 'cv/5ec3040462824654f7a4ee4b77b710c1e301b7bf.png',
      expYears: '9+ năm',
      studentCount: '1.200+',
      levelShort: 'Tiểu học',
      levelCodes: ['TIEU_HOC'],
      degree: 'Thạc sĩ Ngôn ngữ học — ĐH Sư phạm Hà Nội',
      specialtyMain: 'Đọc hiểu sáng tạo & Giao tiếp cảm xúc',
      grades: 'Tiểu học (Lớp 1 – Lớp 5)',
      style: 'Gần gũi, gợi mở & lấy học sinh làm trung tâm',
      quote: '“Khi trẻ được lắng nghe và khuyến khích diễn đạt bằng chính cảm xúc của mình, ngôn ngữ sẽ trở thành đôi cánh giúp con tự tin bước ra thế giới.”',
      summary: 'Chuyên gia phát triển năng lực đọc hiểu, viết sáng tạo và rèn luyện sự tự tin giao tiếp cho học sinh Tiểu học tại CLB Ngôn ngữ & EQ.',
      bioParagraphs: [
        'ThS. Nguyễn Minh Anh tốt nghiệp loại Giỏi chuyên ngành Sư phạm Tiểu học và hoàn thành chương trình Thạc sĩ Ngôn ngữ học tại Đại học Sư phạm Hà Nội. Với hơn 9 năm gắn bó cùng lứa tuổi học sinh Tiểu học, cô luôn tin rằng nền tảng ngôn ngữ vững chắc phải bắt đầu từ niềm yêu thích đọc sách và khả năng gọi tên cảm xúc.',
        'Trong mỗi tiết học, cô Minh Anh kết hợp phương pháp kể chuyện tương tác, sơ đồ tư duy hình ảnh và các trò chơi đóng vai để các em nhỏ tiếp nhận Tiếng Việt một cách tự nhiên, không gò bó hay học thuộc máy móc.',
        'Nhiều thế hệ học sinh của cô đã khắc phục được sự rụt rè, yêu thích viết văn và tự tin chia sẻ quan điểm cá nhân trước lớp cũng như trong gia đình.'
      ],
      timeline: [
        { year: '2021 – Nay', title: 'Giáo viên nòng cốt khối Tiểu học — CLB Ngôn ngữ & EQ (Cánh Cam Books)', desc: 'Trực tiếp giảng dạy và biên soạn giáo trình đọc hiểu, viết sáng tạo lớp 1 – 5.' },
        { year: '2018 – 2021', title: 'Giáo viên Tiếng Việt & Kỹ năng sống — Hệ thống Giáo dục Tiểu học Hà Nội', desc: 'Phụ trách chuyên môn câu lạc bộ đọc sách và bồi dưỡng học sinh năng khiếu viết.' },
        { year: '2016 – 2018', title: 'Thạc sĩ Ngôn ngữ học — Trường Đại học Sư phạm Hà Nội', desc: 'Nghiên cứu phương pháp phát triển vốn từ và tư duy biểu đạt cho học sinh đầu cấp.' }
      ],
      achievements: [
        'Đồng tác giả bộ sách luyện đọc hiểu & cảm thụ Tiếng Việt Tiểu học của Cánh Cam Books.',
        'Hướng dẫn hơn 150 học sinh đạt giải cao tại các cuộc thi Viết văn sáng tạo và Đọc sách cấp Quận/Thành phố.',
        'Giáo viên xuất sắc tiêu biểu của CLB Ngôn ngữ & EQ 3 năm liên tiếp (2023 – 2025).',
        'Chứng chỉ giảng dạy Kỹ năng Trí tuệ Cảm xúc (SEL) cho trẻ em.'
      ],
      tags: ['Đọc hiểu Tiểu học', 'Viết sáng tạo', 'Kể chuyện tương tác', 'Giao tiếp EQ', 'Sơ đồ tư duy'],
      courses: [
        { title: 'Khơi nguồn yêu thích Tiếng Việt & Đọc hiểu (Lớp 1–3)', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' },
        { title: 'Viết văn sáng tạo & Diễn đạt cảm xúc (Lớp 4–5)', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' }
      ]
    },
    {
      id: '2',
      name: 'ThS. Trần Thu Hà',
      shortTitle: 'Cô Thu Hà',
      role: 'Giáo viên Ngữ văn & Tư duy phản biện THCS',
      photo: 'cv/55d3b703d40b1a816eb87db47faf2c064fcde7fb.png',
      expYears: '10+ năm',
      studentCount: '1.500+',
      levelShort: 'THCS',
      levelCodes: ['THCS'],
      degree: 'Thạc sĩ Lý luận Văn học — ĐH KHXH&NV Hà Nội',
      specialtyMain: 'Nghị luận xã hội, Đọc hiểu & Luyện thi vào 10',
      grades: 'THCS (Lớp 6 – Lớp 9)',
      style: 'Sâu sắc, mạch lạc & truyền cảm hứng tư duy',
      quote: '“Học Văn không phải là chép lại suy nghĩ của người khác, mà là hành trình rèn tư duy sắc bén và nuôi dưỡng một trái tim biết rung cảm.”',
      summary: 'Hơn 10 năm giảng dạy Ngữ văn THCS, đồng hành cùng học sinh rèn kỹ năng lập luận, viết nghị luận và chinh phục kỳ thi tuyển sinh vào lớp 10.',
      bioParagraphs: [
        'ThS. Trần Thu Hà là gương mặt quen thuộc với các bạn học sinh cấp THCS nhờ lối giảng bài truyền cảm, logic và khả năng hóa giải những kiến thức Ngữ văn khó thành sơ đồ dễ nhớ, dễ vận dụng.',
        'Ở lứa tuổi chuyển giao nhiều biến động tâm lý từ lớp 6 đến lớp 9, cô Thu Hà đặc biệt chú trọng lắng nghe quan điểm của học sinh, giúp các em rèn kỹ năng tranh biện văn minh, viết bài nghị luận xã hội có chiều sâu và dấu ấn riêng.',
        'Các lớp luyện thi vào lớp 10 của cô luôn duy trì tỷ lệ học sinh đạt điểm 8,5+ Ngữ văn ấn tượng, đỗ vào các trường THPT công lập top đầu và trường Chuyên.'
      ],
      timeline: [
        { year: '2020 – Nay', title: 'Trưởng nhóm chuyên môn THCS — CLB Ngôn ngữ & EQ (Cánh Cam Books)', desc: 'Xây dựng lộ trình Ngữ văn THCS theo chương trình GDPT mới và phụ trách lớp luyện thi vào 10.' },
        { year: '2016 – 2020', title: 'Giáo viên Ngữ văn THCS chất lượng cao tại Hà Nội', desc: 'Bồi dưỡng đội tuyển học sinh giỏi Ngữ văn lớp 8, lớp 9 và ôn thi tuyển sinh lớp 10.' },
        { year: '2014 – 2016', title: 'Thạc sĩ Lý luận Văn học — ĐH Khoa học Xã hội & Nhân văn (ĐHQGHN)', desc: 'Bảo vệ xuất sắc luận văn về tư duy tiếp nhận văn học trong nhà trường phổ thông.' }
      ],
      achievements: [
        'Hơn 85% học sinh lớp ôn thi vào 10 đạt từ 8,25 điểm Ngữ văn trở lên trong kỳ thi tuyển sinh THPT.',
        'Chủ biên chuyên đề “Kỹ năng viết Nghị luận xã hội giàu tính thuyết phục cho học sinh THCS”.',
        'Bồi dưỡng nhiều học sinh đạt giải Nhất, Nhì kỳ thi Học sinh giỏi Ngữ văn cấp Thành phố.',
        'Diễn giả các buổi hội thảo đồng hành cùng phụ huynh tháo gỡ áp lực thi cử cho con tuổi dậy thì.'
      ],
      tags: ['Ngữ văn THCS', 'Luyện thi vào 10', 'Nghị luận xã hội', 'Tư duy phản biện', 'Cảm thụ văn học'],
      courses: [
        { title: 'Làm chủ Đọc hiểu & Nghị luận Ngữ văn THCS', badge: 'THCS', theme: 'green', href: 'thcs.html' },
        { title: 'Luyện thi Ngữ văn vào lớp 10 chất lượng cao', badge: 'Luyện thi', theme: 'green', href: 'luyen-thi.html' }
      ]
    },
    {
      id: '3',
      name: 'ThS. Phạm Quốc Bảo',
      shortTitle: 'Thầy Quốc Bảo',
      role: 'Giáo viên Kỹ năng thuyết trình & Trí tuệ cảm xúc (EQ)',
      photo: 'cv/75e2a39460101986f460e5b0f5d18eba77b5cf62.png',
      expYears: '8+ năm',
      studentCount: '1.800+',
      levelShort: 'Liên cấp',
      levelCodes: ['TIEU_HOC', 'THCS'],
      degree: 'Thạc sĩ Tâm lý Giáo dục — ĐH Giáo dục (ĐHQGHN)',
      specialtyMain: 'Thuyết trình, Tranh biện & Trí tuệ cảm xúc (EQ)',
      grades: 'Tiểu học & THCS (Lớp 3 – Lớp 9)',
      style: 'Năng động, thực chiến & khơi dậy bản lĩnh',
      quote: '“Tự tin không phải là bẩm sinh — đó là một kỹ năng có thể rèn luyện mỗi ngày khi trẻ được ở trong môi trường an toàn và tích cực.”',
      summary: 'Thiết kế các lớp học trải nghiệm giúp học sinh làm chủ cảm xúc, tư duy mạch lạc và tự tin diễn đạt, thuyết trình trước đám đông.',
      bioParagraphs: [
        'ThS. Phạm Quốc Bảo có nền tảng chuyên sâu về Tâm lý Giáo dục và kỹ năng giao tiếp ứng dụng. Thầy là người trực tiếp xây dựng hệ thống bài tập thực hành EQ, thuyết trình và làm việc nhóm cho học sinh tại CLB Ngôn ngữ & EQ.',
        'Với phong thái trẻ trung, hài hước và giàu năng lượng, thầy Quốc Bảo nhanh chóng xóa bỏ khoảng cách với học sinh, giúp ngay cả những bạn nhỏ nhút nhát nhất cũng mạnh dạn cầm micro và trình bày ý tưởng của mình.',
        'Bên cạnh kỹ năng nói, thầy còn hướng dẫn học sinh nhận diện cảm xúc, giải quyết xung đột tích cực và xây dựng thói quen giao tiếp thấu cảm với bạn bè, thầy cô và cha mẹ.'
      ],
      timeline: [
        { year: '2021 – Nay', title: 'Giảng viên Kỹ năng Thuyết trình & EQ — CLB Ngôn ngữ & EQ', desc: 'Phụ trách chương trình Ngôn ngữ biểu đạt, Tranh biện và Thực hành trí tuệ cảm xúc.' },
        { year: '2018 – 2021', title: 'Chuyên viên đào tạo Kỹ năng mềm & MC học đường', desc: 'Huấn luyện đội tuyển tranh biện học sinh THCS và tổ chức trại hè kỹ năng giao tiếp.' },
        { year: '2016 – 2018', title: 'Thạc sĩ Tâm lý Giáo dục — Trường ĐH Giáo dục (ĐHQGHN)', desc: 'Nghiên cứu ứng dụng trí tuệ cảm xúc (EQ) trong phát triển kỹ năng giao tiếp lứa tuổi học đường.' }
      ],
      achievements: [
        'Huấn luyện hơn 1.800 học sinh nâng cao kỹ năng thuyết trình, tranh biện và làm chủ sân khấu.',
        'Cố vấn chuyên môn cuộc thi “Tài năng Hùng biện Nhí” và các sân chơi tranh biện liên trường.',
        'Tác giả bộ thẻ thực hành nhận diện và điều tiết cảm xúc EQ dành cho học sinh 8 – 15 tuổi.',
        'Được phụ huynh đánh giá 98% hài lòng về sự thay đổi tích cực trong khả năng giao tiếp của con.'
      ],
      tags: ['Thuyết trình tự tin', 'Trí tuệ cảm xúc EQ', 'Tranh biện học đường', 'Kỹ năng làm việc nhóm', 'Tâm lý lứa tuổi'],
      courses: [
        { title: 'Nghệ thuật Thuyết trình & Làm chủ sân khấu', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' },
        { title: 'Tư duy Tranh biện & Trí tuệ cảm xúc EQ', badge: 'THCS', theme: 'green', href: 'thcs.html' }
      ]
    },
    {
      id: '4',
      name: 'PGS.TS. Lê Hoàng Nam',
      shortTitle: 'Thầy Hoàng Nam',
      role: 'Cố vấn chuyên môn & Luyện thi THPT Quốc gia',
      photo: 'cv/83461e6848fa2bd6e2725bd5901506b347a2ea15.png',
      expYears: '22+ năm',
      studentCount: '3.500+',
      levelShort: 'THPT',
      levelCodes: ['THPT'],
      degree: 'Phó Giáo sư, Tiến sĩ Ngữ văn — ĐH Quốc gia Hà Nội',
      specialtyMain: 'Nghị luận văn học, Đọc hiểu & Luyện thi THPT',
      grades: 'THPT (Lớp 10 – Lớp 12)',
      style: 'Chuẩn mực, uyên bác & truyền lửa học thuật',
      quote: '“Văn học dạy ta cách nhìn sâu hơn vào cuộc sống; khi hiểu bản chất vấn đề, học sinh sẽ viết bằng tư duy chín chắn chứ không bằng văn mẫu.”',
      summary: 'Hơn 22 năm nghiên cứu và giảng dạy Ngữ văn chuyên sâu, cố vấn xây dựng giáo trình đọc hiểu và nghị luận văn học bậc THPT.',
      bioParagraphs: [
        'PGS.TS. Lê Hoàng Nam là chuyên gia giàu uy tín trong lĩnh vực nghiên cứu văn học và đổi mới phương pháp dạy học Ngữ văn theo định hướng phát triển năng lực. Tại CLB Ngôn ngữ & EQ, thầy giữ vai trò Cố vấn chuyên môn cấp cao và trực tiếp dẫn dắt các lớp luyện thi THPT Quốc gia.',
        'Phương pháp của thầy Hoàng Nam giúp học sinh cấp 3 thoát khỏi nỗi lo học thuộc dài dòng bằng cách nắm vững cấu trúc tư duy bài viết, kỹ thuật phân tích ngữ liệu mới ngoài sách giáo khoa và cách triển khai luận điểm sắc sảo.',
        'Không chỉ trang bị kiến thức cho kỳ thi quan trọng, thầy còn truyền cho học sinh tinh thần tự học, chiều sâu văn hóa và bản lĩnh diễn đạt ở bậc đại học.'
      ],
      timeline: [
        { year: '2019 – Nay', title: 'Cố vấn chuyên môn cấp cao — CLB Ngôn ngữ & EQ (Cánh Cam Books)', desc: 'Thẩm định hệ thống giáo trình liên cấp và trực tiếp giảng dạy khối THPT & luyện thi Đại học.' },
        { year: '2010 – 2019', title: 'Giảng viên cao cấp Khoa Văn học — Đại học Quốc gia Hà Nội', desc: 'Giảng dạy đại học, sau đại học và tham gia hội đồng chấm thi Học sinh giỏi Quốc gia.' },
        { year: '2004 – 2010', title: 'Tiến sĩ Văn học Việt Nam — Viện Văn học', desc: 'Công bố nhiều công trình nghiên cứu giá trị về thi pháp học và tiếp nhận văn học hiện đại.' }
      ],
      achievements: [
        'Hơn 22 năm kinh nghiệm giảng dạy, cố vấn học thuật và biên soạn tài liệu luyện thi Ngữ văn THPT.',
        'Tác giả và chủ biên hơn 15 đầu sách chuyên khảo, tài liệu ôn thi Ngữ văn đạt điểm 9+.',
        'Hướng dẫn hàng trăm học sinh đạt điểm 9,0 – 9,5 môn Ngữ văn kỳ thi Tốt nghiệp THPT.',
        'Cố vấn học thuật chương trình đào tạo giáo viên Ngữ văn theo chương trình GDPT 2018.'
      ],
      tags: ['Luyện thi THPT Quốc gia', 'Nghị luận văn học', 'Đọc hiểu ngữ liệu mới', 'Tư duy học thuật', 'Cố vấn giáo trình'],
      courses: [
        { title: 'Chinh phục Ngữ văn THPT & Tư duy viết học thuật', badge: 'THPT', theme: 'blue', href: 'thpt.html' },
        { title: 'Luyện thi Ngữ văn THPT Quốc gia mục tiêu 8.5 – 9.5+', badge: 'Luyện thi', theme: 'blue', href: 'luyen-thi.html' }
      ]
    },
    {
      id: '5',
      name: 'TS. Diệu Lan Phương',
      shortTitle: 'Cô Lan Phương',
      role: 'Chủ nhiệm CLB Ngôn ngữ & EQ',
      photo: 'cv/f3c9011f34aa9e8de24679c69da31e53e8c7baf9.png',
      expYears: '18+ năm',
      studentCount: '5.000+',
      levelShort: 'Tất cả cấp',
      levelCodes: ['TIEU_HOC', 'THCS', 'THPT'],
      degree: 'Tiến sĩ Ngữ văn — Chuyên gia Giáo dục Ngôn ngữ & EQ',
      specialtyMain: 'Phương pháp tích hợp Ngôn ngữ – Tư duy – Cảm xúc',
      grades: 'Tiểu học, THCS & THPT',
      style: 'Tâm huyết, thấu cảm & khơi mở tiềm năng',
      quote: '“Mỗi đứa trẻ đều có những tiềm năng riêng và nhiệm vụ của người thầy là giúp các em khám phá, nuôi dưỡng và tỏa sáng.”',
      summary: 'Tiến sĩ Ngữ văn với hơn 18 năm kinh nghiệm giáo dục, người sáng lập phương pháp tích hợp Ngôn ngữ – Tư duy – Trí tuệ cảm xúc tại Cánh Cam Books.',
      bioParagraphs: [
        'TS. Diệu Lan Phương là người sáng lập và Chủ nhiệm Câu lạc bộ Ngôn ngữ & EQ (Cánh Cam Books). Với hơn 18 năm nghiên cứu và trực tiếp giảng dạy, cô đã xây dựng triết lý giáo dục “Yêu Văn – Hiểu Văn – Giỏi Văn” gắn liền với việc nuôi dưỡng trí tuệ cảm xúc cho học sinh Việt Nam.',
        'Cô Lan Phương tin rằng ngôn ngữ không chỉ là công cụ để đạt điểm cao trong nhà trường, mà còn là nền tảng của tư duy sâu sắc, khả năng tự thấu hiểu và xây dựng những mối quan hệ hạnh phúc.',
        'Dưới sự dẫn dắt của cô, hàng nghìn học sinh đã tìm thấy niềm vui học tập thực sự, còn các bậc phụ huynh có thêm góc nhìn nhân văn và khoa học để đồng hành cùng con.'
      ],
      timeline: [
        { year: '2018 – Nay', title: 'Nhà sáng lập & Chủ nhiệm — CLB Ngôn ngữ & EQ (Cánh Cam Books)', desc: 'Lãnh đạo chuyên môn, đào tạo đội ngũ giáo viên và phát triển hệ sinh thái sách học Ngôn ngữ & EQ.' },
        { year: '2012 – 2018', title: 'Giảng viên & Chuyên gia nghiên cứu Giáo dục Ngữ văn', desc: 'Phát triển mô hình dạy học tương tác tích hợp kỹ năng cảm xúc xã hội (SEL) vào môn Ngữ văn.' },
        { year: '2008 – 2012', title: 'Tiến sĩ Ngữ văn — Đại học Quốc gia Hà Nội', desc: 'Nghiên cứu chuyên sâu về văn học, ngôn ngữ nghệ thuật và năng lực tiếp nhận của người đọc trẻ.' }
      ],
      achievements: [
        'Nhà sáng lập hệ thống chương trình đào tạo Ngôn ngữ & EQ chuẩn hóa cho học sinh từ lớp 1 đến lớp 12.',
        'Tác giả nhiều bộ sách giáo dục ngôn ngữ, đọc hiểu và phát triển cảm xúc được phụ huynh tin chọn.',
        'Diễn giả quen thuộc tại các hội thảo giáo dục, truyền hình và tọa đàm “Hiểu con qua ngôn ngữ”.',
        'Dẫn dắt đội ngũ hơn 30 giáo viên chuyên môn cao đồng hành cùng hơn 5.000 học sinh trên toàn quốc.'
      ],
      tags: ['Chủ nhiệm CLB', 'Phương pháp Ngôn ngữ & EQ', 'Giáo dục cảm xúc', 'Tư duy sáng tạo', 'Đồng hành cha mẹ'],
      courses: [
        { title: 'Chương trình Ngôn ngữ & EQ toàn diện (Tiểu học – THPT)', badge: 'Toàn diện', theme: 'blue', href: 'chuong-trinh-hoc.html' },
        { title: 'Chuyên đề Góc cha mẹ — Hiểu con và đồng hành cùng con', badge: 'Phụ huynh', theme: 'yellow', href: 'goc-hoc-tap.html' }
      ]
    },
    {
      id: '6',
      name: 'Cô Đỗ Khánh Linh',
      shortTitle: 'Cô Khánh Linh',
      role: 'Giáo viên Tiếng Việt & Viết sáng tạo Tiểu học',
      photo: 'cv/5ec3040462824654f7a4ee4b77b710c1e301b7bf.png',
      expYears: '7+ năm',
      studentCount: '950+',
      levelShort: 'Tiểu học',
      levelCodes: ['TIEU_HOC'],
      degree: 'Cử nhân Sư phạm Tiểu học (Xuất sắc) — ĐH Sư phạm Hà Nội',
      specialtyMain: 'Tập làm văn sáng tạo, Cảm thụ & Mở rộng vốn từ',
      grades: 'Tiểu học (Lớp 2 – Lớp 5)',
      style: 'Dịu dàng, sáng tạo & giàu năng lượng tích cực',
      quote: '“Mỗi câu văn trong trẻo của học trò đều là một thế giới diệu kỳ cần được trân trọng và nâng niu.”',
      summary: 'Chuyên đồng hành cùng học sinh Tiểu học xây dựng vốn từ phong phú, viết câu mạch lạc và cảm thụ văn học bằng trải nghiệm thực tế.',
      bioParagraphs: [
        'Cô Đỗ Khánh Linh được học sinh Tiểu học yêu mến nhờ sự kiên nhẫn, giọng nói ấm áp và những giờ học đầy ắp tiếng cười. Cô chuyên sâu về việc gỡ bỏ “nỗi sợ viết văn” cho các em nhỏ thường bí ý tưởng hoặc diễn đạt rời rạc.',
        'Thông qua các hoạt động quan sát thiên nhiên, đọc truyện tranh nghệ thuật và viết nhật ký cảm xúc, cô Khánh Linh giúp học sinh hình thành thói quen quan sát tinh tế và viết văn chân thật, giàu hình ảnh.',
        'Cô luôn phối hợp chặt chẽ với phụ huynh sau mỗi buổi học để theo sát tiến bộ từng tuần của từng bạn nhỏ.'
      ],
      timeline: [
        { year: '2021 – Nay', title: 'Giáo viên Tiểu học — CLB Ngôn ngữ & EQ (Cánh Cam Books)', desc: 'Phụ trách các lớp Đọc hiểu, Mở rộng vốn từ và Viết văn sáng tạo lớp 2 – 5.' },
        { year: '2019 – 2021', title: 'Giáo viên Tiếng Việt — Trung tâm Phát triển Kỹ năng Ngôn ngữ Trẻ em', desc: 'Thiết kế học liệu trực quan và lớp học đọc sách cuối tuần cho trẻ Tiểu học.' },
        { year: '2015 – 2019', title: 'Cử nhân Sư phạm Tiểu học — Trường ĐH Sư phạm Hà Nội', desc: 'Tốt nghiệp loại Xuất sắc, đạt giải Nghiên cứu khoa học sinh viên cấp Trường.' }
      ],
      achievements: [
        'Phát triển bộ học liệu “100 thẻ gợi mở ý tưởng viết văn sáng tạo” cho học sinh Tiểu học.',
        'Giúp hơn 950 học sinh cải thiện rõ rệt kỹ năng viết đoạn văn và cảm thụ tác phẩm.',
        'Đạt danh hiệu Giáo viên truyền cảm hứng được học sinh bình chọn năm 2024 – 2025.',
        'Chứng nhận đào tạo phương pháp học tập qua trải nghiệm và kể chuyện sáng tạo.'
      ],
      tags: ['Tiếng Việt Tiểu học', 'Viết văn sáng tạo', 'Mở rộng vốn từ', 'Cảm thụ văn học', 'Kỹ năng đọc sách'],
      courses: [
        { title: 'Đọc hiểu & Mở rộng vốn từ Tiểu học (Lớp 2–4)', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' },
        { title: 'Cảm thụ văn học & Tập làm văn sáng tạo (Lớp 4–5)', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' }
      ]
    },
    {
      id: '7',
      name: 'ThS. Vũ Phương Thảo',
      shortTitle: 'Cô Phương Thảo',
      role: 'Giáo viên Luyện thi chuyển cấp lớp 5 lên 6',
      photo: 'cv/55d3b703d40b1a816eb87db47faf2c064fcde7fb.png',
      expYears: '11+ năm',
      studentCount: '1.600+',
      levelShort: 'Lớp 5 lên 6',
      levelCodes: ['TIEU_HOC', 'THCS'],
      degree: 'Thạc sĩ Giáo dục học — ĐH Sư phạm Hà Nội',
      specialtyMain: 'Ôn thi Tiếng Việt chất lượng cao vào lớp 6',
      grades: 'Tiểu học & Đầu cấp THCS (Lớp 4 – Lớp 6)',
      style: 'Khoa học, bám sát đề thi & tạo tâm lý vững vàng',
      quote: '“Chuẩn bị kỹ năng từ sớm và giữ tâm thế nhẹ nhàng chính là chìa khóa để con tự tin vượt qua kỳ thi chuyển cấp đầu đời.”',
      summary: 'Chuyên gia luyện thi Tiếng Việt vào các trường THCS chất lượng cao, giúp học sinh nắm chắc kiến thức nền và kỹ năng làm bài hiệu quả.',
      bioParagraphs: [
        'Với hơn 11 năm chuyên sâu về kỳ thi chuyển cấp lớp 5 lên 6, ThS. Vũ Phương Thảo nắm rõ cấu trúc đề thi, tiêu chí chấm điểm và những lỗi sai thường gặp của học sinh khi làm bài thi đánh giá năng lực Tiếng Việt.',
        'Cô Phương Thảo thiết kế lộ trình ôn luyện theo từng chặng từ củng cố từ loại – ngữ pháp, rèn đọc hiểu nâng cao đến viết đoạn cảm thụ và luyện đề thực chiến có chấm chữa chi tiết 1-1.',
        'Đặc biệt, cô luôn chú trọng rèn tâm lý phòng thi vững vàng để học sinh phát huy tối đa năng lực mà không bị căng thẳng.'
      ],
      timeline: [
        { year: '2020 – Nay', title: 'Trưởng bộ môn Luyện thi chuyển cấp — CLB Ngôn ngữ & EQ', desc: 'Trực tiếp giảng dạy và biên soạn ngân hàng đề ôn thi lớp 5 lên 6 các trường chất lượng cao.' },
        { year: '2015 – 2020', title: 'Giáo viên bồi dưỡng Tiếng Việt nâng cao khối 4 – 5 tại Hà Nội', desc: 'Đào tạo nhiều khóa học sinh đỗ vào các trường THCS trọng điểm.' },
        { year: '2013 – 2015', title: 'Thạc sĩ Giáo dục học — Trường ĐH Sư phạm Hà Nội', desc: 'Nghiên cứu phương pháp đánh giá năng lực đọc viết học sinh cuối cấp Tiểu học.' }
      ],
      achievements: [
        'Hơn 300 học sinh trúng tuyển các trường THCS chất lượng cao (Cầu Giấy, Thanh Xuân, Ngoại ngữ, Nguyễn Tất Thành...).',
        'Chủ biên bộ đề luyện thi Tiếng Việt chuyển cấp lớp 5 lên 6 sát cấu trúc mới nhất.',
        'Phương pháp chấm chữa bài viết chi tiết giúp học sinh tăng trung bình 2 – 3 điểm sau 1 khóa học.',
        'Tổ chức thành công nhiều kỳ thi thử chuyển cấp quy mô lớn cho học sinh lớp 5.'
      ],
      tags: ['Ôn thi lớp 5 lên 6', 'Tiếng Việt nâng cao', 'Cảm thụ văn học', 'Kỹ năng làm bài thi', 'Chấm chữa 1-1'],
      courses: [
        { title: 'Ôn thi chuyển cấp Tiếng Việt lớp 5 lên 6 trọng điểm', badge: 'Luyện thi', theme: 'yellow', href: 'luyen-thi.html' },
        { title: 'Tiếng Việt nâng cao & Chinh phục điểm cao lớp 5', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' }
      ]
    },
    {
      id: '8',
      name: 'Cô Bùi Ngọc Diệp',
      shortTitle: 'Cô Ngọc Diệp',
      role: 'Chuyên viên Tâm lý giáo dục & Trí tuệ cảm xúc (EQ)',
      photo: 'cv/5ec3040462824654f7a4ee4b77b710c1e301b7bf.png',
      expYears: '8+ năm',
      studentCount: '1.100+',
      levelShort: 'Liên cấp',
      levelCodes: ['TIEU_HOC', 'THCS'],
      degree: 'Cử nhân Tâm lý học Lâm sàng & Giáo dục — ĐH KHXH&NV',
      specialtyMain: 'Nuôi dưỡng cảm xúc, Tự tin giao tiếp & Tham vấn học đường',
      grades: 'Tiểu học & THCS (Lớp 1 – Lớp 9)',
      style: 'Tinh tế, thấu hiểu & tạo không gian an toàn',
      quote: '“Một đứa trẻ hạnh phúc và biết yêu thương chính mình sẽ có đủ nội lực để học tập chủ động và tỏa sáng theo cách riêng.”',
      summary: 'Đồng hành cùng học sinh và gia đình trong việc nuôi dưỡng cảm xúc lành mạnh, vượt qua rào cản tâm lý và xây dựng sự tự tin bền vững.',
      bioParagraphs: [
        'Cô Bùi Ngọc Diệp là chuyên viên tâm lý giáo dục phụ trách các học phần thực hành EQ và tham vấn đồng hành cùng phụ huynh tại CLB Ngôn ngữ & EQ.',
        'Trong lớp học, cô Ngọc Diệp sử dụng nghệ thuật kể chuyện, bài tập phản chiếu cảm xúc và tình huống thực tế giúp học sinh biết cách lắng nghe bản thân, vượt qua nỗi lo sợ bị đánh giá và giao tiếp chân thành.',
        'Cô cũng thường xuyên kết nối với cha mẹ để chia sẻ các bí quyết trò chuyện tích cực với con tại nhà, giúp gia đình và nhà trường cùng tạo nên môi trường phát triển hài hòa.'
      ],
      timeline: [
        { year: '2021 – Nay', title: 'Chuyên viên Tâm lý & Giáo viên EQ — CLB Ngôn ngữ & EQ', desc: 'Giảng dạy các lớp Kỹ năng cảm xúc xã hội và tư vấn đồng hành cùng phụ huynh.' },
        { year: '2018 – 2021', title: 'Chuyên viên Tham vấn tâm lý học đường tại Hà Nội', desc: 'Hỗ trợ học sinh vượt qua áp lực học tập, rèn kỹ năng hòa nhập và quản lý cảm xúc.' },
        { year: '2014 – 2018', title: 'Cử nhân Tâm lý học — ĐH Khoa học Xã hội & Nhân văn (ĐHQGHN)', desc: 'Chuyên sâu về tâm lý phát triển trẻ em và vị thành niên.' }
      ],
      achievements: [
        'Thiết kế hơn 40 chủ đề thực hành EQ ứng dụng cho học sinh Tiểu học và THCS.',
        'Đồng hành tư vấn cho hơn 600 gia đình cải thiện sự kết nối giữa cha mẹ và con cái.',
        'Chứng chỉ Thực hành Giáo dục Cảm xúc Xã hội (SEL) và Kỷ luật tích cực.',
        'Chủ trì chuỗi workshop cuối tuần “Ngôn ngữ yêu thương trong gia đình”.'
      ],
      tags: ['Trí tuệ cảm xúc EQ', 'Tâm lý học đường', 'Kỷ luật tích cực', 'Kỹ năng giao tiếp', 'Kết nối gia đình'],
      courses: [
        { title: 'Nuôi dưỡng Cảm xúc & Tự tin giao tiếp Tiểu học', badge: 'Tiểu học', theme: 'yellow', href: 'tieu-hoc.html' },
        { title: 'Thấu hiểu bản thân & Quản lý cảm xúc tuổi THCS', badge: 'THCS', theme: 'green', href: 'thcs.html' }
      ]
    },
    {
      id: '9',
      name: 'TS. Nguyễn Đức Quang',
      shortTitle: 'Thầy Đức Quang',
      role: 'Chuyên gia Bồi dưỡng Học sinh giỏi Ngữ văn',
      photo: 'cv/83461e6848fa2bd6e2725bd5901506b347a2ea15.png',
      expYears: '19+ năm',
      studentCount: '2.400+',
      levelShort: 'THCS & THPT',
      levelCodes: ['THCS', 'THPT'],
      degree: 'Tiến sĩ Lý luận & Phương pháp dạy học Ngữ văn',
      specialtyMain: 'Bồi dưỡng Học sinh giỏi, Thi chuyên Văn & Đọc hiểu chuyên sâu',
      grades: 'THCS & THPT (Lớp 8 – Lớp 12)',
      style: 'Sắc sảo, gợi mở chiều sâu & khơi nguồn sáng tạo',
      quote: '“Bài văn xuất sắc không nằm ở câu chữ cầu kỳ, mà ở một góc nhìn độc lập, sâu sắc và giàu tính nhân văn.”',
      summary: 'Chuyên gia bồi dưỡng đội tuyển Học sinh giỏi và luyện thi chuyên Văn cấp THCS – THPT, giúp học sinh phát triển tư duy phê bình sắc bén.',
      bioParagraphs: [
        'TS. Nguyễn Đức Quang có gần 20 năm gắn bó với công tác phát hiện và bồi dưỡng học sinh có năng khiếu Văn học. Thầy là người đứng lớp các chuyên đề lý luận văn học, đọc hiểu chuyên sâu và luyện thi vào lớp 10 chuyên Văn.',
        'Thầy Đức Quang nổi tiếng với cách đặt câu hỏi gợi mở, khuyến khích học sinh đối thoại trực tiếp với tác phẩm văn học và hình thành phong cách viết giàu cá tính, sắc sảo về lập luận.',
        'Học sinh theo học thầy không chỉ gặt hái nhiều giải thưởng học thuật mà còn duy trì tình yêu bền bỉ với sách và tư duy ngôn ngữ tinh tế.'
      ],
      timeline: [
        { year: '2020 – Nay', title: 'Chuyên gia Bồi dưỡng HSG & Chuyên Văn — CLB Ngôn ngữ & EQ', desc: 'Phụ trách lớp chuyên Văn vào 10, bồi dưỡng HSG cấp Thành phố và luyện thi THPT nâng cao.' },
        { year: '2012 – 2020', title: 'Giảng viên & Huấn luyện đội tuyển Học sinh giỏi Ngữ văn', desc: 'Tham gia bồi dưỡng đội tuyển dự thi HSG cấp Thành phố và cấp Quốc gia.' },
        { year: '2007 – 2012', title: 'Tiến sĩ Lý luận & Phương pháp dạy học Ngữ văn — ĐH Sư phạm Hà Nội', desc: 'Nghiên cứu phát triển năng lực tư duy phản biện và viết sáng tạo cho học sinh năng khiếu.' }
      ],
      achievements: [
        'Trực tiếp bồi dưỡng hơn 90 học sinh đạt giải Học sinh giỏi Ngữ văn cấp Thành phố và Quốc gia.',
        'Nhiều học sinh đỗ thủ khoa, á khoa chuyên Văn các trường THPT Chuyên hàng đầu.',
        'Tác giả chuyên khảo về Lý luận văn học ứng dụng dành cho học sinh chuyên Văn.',
        'Cố vấn nội dung các kỳ thi đánh giá năng lực đọc hiểu và viết học thuật bậc THPT.'
      ],
      tags: ['Bồi dưỡng HSG Văn', 'Luyện thi chuyên Văn', 'Lý luận văn học', 'Phê bình & Phân tích', 'Ngữ văn THPT'],
      courses: [
        { title: 'Bồi dưỡng Học sinh giỏi & Luyện thi Chuyên Văn vào 10', badge: 'Luyện thi', theme: 'green', href: 'luyen-thi.html' },
        { title: 'Lý luận văn học & Viết nghị luận chuyên sâu THPT', badge: 'THPT', theme: 'blue', href: 'thpt.html' }
      ]
    }
  ]);

  const VALID_LEVELS = new Set(['ALL', 'TIEU_HOC', 'THCS', 'THPT']);
  const VALID_GRADES = new Set(['Tiểu học', 'THCS', 'THPT']);
  const IDEMPOTENCY_STORAGE_KEY = 'cc_teacher_consult_idempotency_v1';

  /** @type {Map<string, { payloadHash: string, response: Object }>} */
  const idempotencyRegistry = new Map();

  function hydrateIdempotencyStore() {
    try {
      const raw = globalScope.sessionStorage && globalScope.sessionStorage.getItem(IDEMPOTENCY_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.keys(parsed).forEach((k) => {
          if (parsed[k] && typeof parsed[k].payloadHash === 'string' && parsed[k].response) {
            idempotencyRegistry.set(k, parsed[k]);
          }
        });
      }
    } catch (_err) {
      // Ignore storage access errors in restricted environments
    }
  }

  function persistIdempotencyStore() {
    try {
      if (!globalScope.sessionStorage) return;
      const obj = {};
      idempotencyRegistry.forEach((v, k) => {
        obj[k] = v;
      });
      globalScope.sessionStorage.setItem(IDEMPOTENCY_STORAGE_KEY, JSON.stringify(obj));
    } catch (_err) {
      // Ignore storage write errors
    }
  }

  hydrateIdempotencyStore();

  function ok(data) {
    return { status: 'ok', data };
  }

  function fail(httpStatus, code, message, details) {
    /** @type {APIErrorBody} */
    const error = { code, message };
    if (details !== undefined) error.details = details;
    return { status: 'error', httpStatus, error };
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/[\s.-]/g, '');
  }

  function computePayloadHash(input) {
    return JSON.stringify({
      scope: input.teacherId ? `teacher-${input.teacherId}` : 'general',
      fullName: input.fullName.toLowerCase(),
      phone: normalizePhone(input.phone),
      gradeLevel: input.gradeLevel,
      note: (input.note || '').trim().toLowerCase()
    });
  }

  const CMS_STORAGE_KEY = 'cc_cms_overrides_v1';
  const SAFE_LOCAL_IMG_RE = /^cv\/[a-zA-Z0-9._\-\s()]+\.(png|jpe?g|webp|gif)$/i;
  const SAFE_HTTPS_IMG_RE = /^https:\/\/[^\s"'<>]+$/i;
  const SAFE_DATA_IMG_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i;

  function isSafeCmsImage(src) {
    if (typeof src !== 'string') return false;
    const trimmed = src.trim();
    if (!trimmed || trimmed.includes('..') || trimmed.includes('\\')) return false;
    return (
      SAFE_LOCAL_IMG_RE.test(trimmed) ||
      SAFE_HTTPS_IMG_RE.test(trimmed) ||
      SAFE_DATA_IMG_RE.test(trimmed)
    );
  }

  function readCmsOverrides(customStorage) {
    const store = customStorage || (typeof globalScope.localStorage !== 'undefined' ? globalScope.localStorage : null);
    if (!store) return null;
    try {
      const raw = store.getItem(CMS_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (_err) {
      return null;
    }
  }

  function splitLines(text) {
    return String(text)
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  function applyCmsOverridesToTeacher(baseTeacher, overrides) {
    if (!overrides) return baseTeacher;
    const prefix = `teacher.${baseTeacher.id}.`;
    const hasAny = Object.keys(overrides).some((k) => k.startsWith(prefix));
    if (!hasAny) return baseTeacher;

    const merged = { ...baseTeacher };
    const textFields = [
      'name',
      'role',
      'expYears',
      'studentCount',
      'levelShort',
      'degree',
      'specialtyMain',
      'grades',
      'style',
      'quote',
      'summary'
    ];

    for (const field of textFields) {
      const val = overrides[prefix + field];
      if (typeof val === 'string' && val.trim()) {
        merged[field] = val.trim();
      }
    }

    const photoVal = overrides[prefix + 'photo'];
    if (isSafeCmsImage(photoVal)) {
      merged.photo = photoVal.trim();
    }

    const bioVal = overrides[prefix + 'bioParagraphs'];
    if (typeof bioVal === 'string' && bioVal.trim()) {
      const paragraphs = splitLines(bioVal);
      if (paragraphs.length > 0) merged.bioParagraphs = paragraphs;
    }

    const achVal = overrides[prefix + 'achievements'];
    if (typeof achVal === 'string' && achVal.trim()) {
      const items = splitLines(achVal);
      if (items.length > 0) merged.achievements = items;
    }

    const tagsVal = overrides[prefix + 'tags'];
    if (typeof tagsVal === 'string' && tagsVal.trim()) {
      const tags = tagsVal
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (tags.length > 0) merged.tags = tags;
    }

    const timelineVal = overrides[prefix + 'timeline'];
    if (typeof timelineVal === 'string' && timelineVal.trim()) {
      const parsedTimeline = splitLines(timelineVal).map((line) => {
        const parts = line.split('|').map((p) => p.trim());
        return {
          year: parts[0] || 'Cập nhật',
          title: parts[1] || parts[0] || '',
          desc: parts.slice(2).join(' | ') || ''
        };
      });
      if (parsedTimeline.length > 0) merged.timeline = parsedTimeline;
    }

    const coursesVal = overrides[prefix + 'courses'];
    if (typeof coursesVal === 'string' && coursesVal.trim()) {
      const parsedCourses = splitLines(coursesVal).map((line, idx) => {
        const parts = line.split('|').map((p) => p.trim());
        const fallback = baseTeacher.courses[idx] || baseTeacher.courses[0] || {
          badge: merged.levelShort || 'Khóa học',
          theme: 'blue',
          href: 'chuong-trinh-hoc.html'
        };
        return {
          title: parts[0] || fallback.title,
          badge: parts[1] || fallback.badge,
          theme: fallback.theme,
          href: fallback.href
        };
      });
      if (parsedCourses.length > 0) merged.courses = parsedCourses;
    }

    return merged;
  }

  /**
   * Public Contract: TeacherAPI
   */
  const TeacherAPI = Object.freeze({
    /**
     * Return immutable default teacher list (used by Admin CMS schema).
     * @returns {ReadonlyArray<TeacherProfile>}
     */
    getDefaultTeachers() {
      return TEACHERS_STORE;
    },

    /**
     * Get a single teacher profile by ID (merged with safe Admin CMS overrides).
     * Boundary validation rejects malformed or unknown IDs consistently.
     * @param {string|null|undefined} rawId
     * @param {{ storage?: Storage }} [options]
     * @returns {SuccessResult<TeacherProfile>|ErrorResult}
     */
    getTeacher(rawId, options) {
      const id = rawId === null || rawId === undefined || rawId === '' ? '1' : String(rawId).trim();
      if (!/^\d+$/.test(id)) {
        return fail(400, 'INVALID_TEACHER_ID', 'Mã giáo viên không hợp lệ. Vui lòng chọn giáo viên từ danh sách.', { id });
      }
      const found = TEACHERS_STORE.find((t) => t.id === id);
      if (!found) {
        return fail(404, 'TEACHER_NOT_FOUND', `Không tìm thấy hồ sơ giáo viên với mã #${id}.`, { id });
      }
      const overrides = readCmsOverrides(options && options.storage);
      return ok(applyCmsOverridesToTeacher(found, overrides));
    },

    /**
     * List teachers with filtering and pagination.
     * @param {ListTeachersParams} [params]
     * @returns {SuccessResult<{ items: TeacherProfile[], pagination: { page: number, pageSize: number, totalItems: number, totalPages: number } }>|ErrorResult}
     */
    listTeachers(params) {
      const opts = params && typeof params === 'object' ? params : {};
      const level = opts.level ? String(opts.level).toUpperCase() : 'ALL';
      if (!VALID_LEVELS.has(level)) {
        return fail(400, 'INVALID_FILTER_LEVEL', 'Cấp học lọc không hợp lệ.', { level });
      }

      const rawPage = opts.page === undefined ? 1 : Number(opts.page);
      const rawPageSize = opts.pageSize === undefined ? 4 : Number(opts.pageSize);
      if (!Number.isInteger(rawPage) || rawPage < 1) {
        return fail(400, 'INVALID_PAGINATION', 'Số trang phải là số nguyên lớn hơn 0.', { page: opts.page });
      }
      if (!Number.isInteger(rawPageSize) || rawPageSize < 1 || rawPageSize > 20) {
        return fail(400, 'INVALID_PAGINATION', 'Số lượng hiển thị mỗi trang không hợp lệ.', { pageSize: opts.pageSize });
      }

      const excludeId = opts.excludeId ? String(opts.excludeId).trim() : null;
      const overrides = readCmsOverrides(opts.storage);
      const filtered = TEACHERS_STORE.filter((t) => {
        if (excludeId && t.id === excludeId) return false;
        if (level !== 'ALL' && !t.levelCodes.includes(level)) return false;
        return true;
      }).map((t) => applyCmsOverridesToTeacher(t, overrides));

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
          totalPages
        }
      });
    },

    /**
     * Derive a stable intent-based idempotency key for a consultation submission.
     * @param {ConsultationInput} input
     * @returns {string}
     */
    buildConsultationIdempotencyKey(input) {
      const scope = input && input.teacherId ? `teacher-${String(input.teacherId).trim()}` : 'general';
      const phone = normalizePhone(input && input.phone);
      const grade = String((input && input.gradeLevel) || '').trim();
      return `consult:v1:${scope}:${phone}:${grade}`;
    },

    /**
     * Validate and submit a consultation request for detailed advice.
     * Enforces boundary validation and idempotency key semantics.
     * @param {ConsultationInput} rawInput
     * @param {string} [idempotencyKey]
     * @returns {SuccessResult<{ requestCode: string, submittedAt: string, isReplayed: boolean, teacherId?: string, teacherName?: string }>|ErrorResult}
     */
    submitConsultation(rawInput, idempotencyKey) {
      if (!rawInput || typeof rawInput !== 'object') {
        return fail(400, 'INVALID_PAYLOAD', 'Dữ liệu đăng ký không hợp lệ.');
      }

      let resolvedTeacher = null;
      if (rawInput.teacherId !== undefined && rawInput.teacherId !== null && String(rawInput.teacherId).trim() !== '') {
        const teacherResult = this.getTeacher(rawInput.teacherId);
        if (teacherResult.status === 'error') {
          return teacherResult;
        }
        resolvedTeacher = teacherResult.data;
      }

      const fieldErrors = {};
      const fullName = String(rawInput.fullName || '').trim();
      const phone = normalizePhone(rawInput.phone);
      const gradeLevel = String(rawInput.gradeLevel || '').trim();
      const note = String(rawInput.note || '').trim();

      if (fullName.length < 2) {
        fieldErrors.fullName = 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).';
      }
      if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
        fieldErrors.phone = 'Số điện thoại không hợp lệ (gồm 10–11 chữ số, bắt đầu bằng 0 hoặc +84).';
      }
      if (!VALID_GRADES.has(gradeLevel)) {
        fieldErrors.gradeLevel = 'Vui lòng chọn cấp học phù hợp cho con.';
      }
      if (note.length > 500) {
        fieldErrors.note = 'Nội dung không vượt quá 500 ký tự.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        return fail(422, 'VALIDATION_ERROR', 'Vui lòng kiểm tra lại thông tin đăng ký.', fieldErrors);
      }

      const cleanInput = {
        teacherId: resolvedTeacher ? resolvedTeacher.id : undefined,
        fullName,
        phone,
        gradeLevel,
        note
      };

      const key = String(idempotencyKey || '').trim() || this.buildConsultationIdempotencyKey(cleanInput);
      const payloadHash = computePayloadHash(cleanInput);

      if (idempotencyRegistry.has(key)) {
        const existing = idempotencyRegistry.get(key);
        if (existing.payloadHash !== payloadHash) {
          return fail(
            422,
            'IDEMPOTENCY_KEY_REUSED',
            'Bạn đã gửi yêu cầu cho số điện thoại này với thông tin khác trước đó. Vui lòng kiểm tra lại hoặc liên hệ hotline 0812 034 714.',
            { idempotencyKey: key }
          );
        }
        return ok({
          ...existing.response,
          isReplayed: true
        });
      }

      const seq = String(1000 + idempotencyRegistry.size * 13 + phone.slice(-2).charCodeAt(0));
      const response = {
        requestCode: `CC-TV${seq}`,
        submittedAt: new Date().toISOString(),
        isReplayed: false
      };
      if (resolvedTeacher) {
        response.teacherId = resolvedTeacher.id;
        response.teacherName = resolvedTeacher.name;
      }

      idempotencyRegistry.set(key, { payloadHash, response });
      persistIdempotencyStore();
      return ok(response);
    }
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TeacherAPI;
  } else {
    globalScope.TeacherAPI = TeacherAPI;
  }
})(typeof window !== 'undefined' ? window : globalThis);

