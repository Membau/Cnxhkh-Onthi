# Ôn thi CNXHKH (SP1035)

Web ôn thi trắc nghiệm môn **Chủ nghĩa xã hội khoa học (SP1035)** phủ đầy đủ **7/7 chương** theo lưu ý của giảng viên (*"Thi theo ngân hàng đề thi, KHÔNG giới hạn nội dung ôn tập"*) và tích hợp trọn vẹn file `SP1035_CĐR TỪNG CHƯƠNG_TRỌNG TÂM.pdf`.

## Cách mở
Chỉ cần mở trực tiếp file [index.html](index.html) bằng trình duyệt (Chrome, Edge, Firefox) — hoạt động hoàn toàn offline, không cần cài server hay build.

## Cấu trúc thư mục
- `index.html`: Khung giao diện ngữ nghĩa & responsive (thanh dưới di động gồm 5 tab: Tổng quan, Luyện tập, Ôn lại, Thi thử, Lý thuyết; nút Tra cứu ở thanh trên).
- `styles.css`: Design system (Light/Dark mode, `Be Vietnam Pro` + `JetBrains Mono`, WCAG AA >= 4.5:1).
- `app.js`: Logic luyện tập (đủ 7 chương, đánh dấu đã thuộc, lời giải chi tiết 3–5 dòng cho cả đúng/sai), ôn lại câu sai (đúng 2 lần liên tiếp mới gỡ), thi thử bấm giờ 50 phút (7 đề có sẵn), lý thuyết 5 tab (gồm checklist 39 mục CĐR theo giờ học), tra cứu không dấu và sao lưu JSON.
- `data.js`: Ngân hàng **689 câu hỏi** (`665` câu gốc đã chuẩn hóa + `24` câu tự soạn bổ sung các mục CĐR mới gắn nhãn riêng `CĐR mới · Tự soạn GT`) + **lý thuyết chuyên sâu 7 chương** + bảng CĐR 39 mục + 7 bảng so sánh + 9 dàn ý tự luận HK202 + 5 bảng mốc năm/tác phẩm/bẫy đề.

## Nguồn dữ liệu (trong `../CNXH` và thư mục gốc)
- `SP1035_CĐR TỪNG CHƯƠNG_TRỌNG TÂM.pdf` (CĐR & giờ học 7 chương mới nhất + lưu ý không giới hạn đề của giảng viên).
- `BK-LMS` (Quiz 1, 2, 3 đạt 10/10 — 60 câu; Quiz giới thiệu môn — 10 câu tách riêng mục `0.1`).
- `2. TUYỂN TẬP 150 CÂU HỎI NGÂN HÀNG ĐỀ.pdf` (150 câu, đáp án in đậm).
- `215 câu hỏi ôn tập từ đề thi cũ.pdf` (212 câu hợp lệ + 2 câu Đúng/Sai + sửa lỗi đánh máy Câu 170).
- `SP1035_HK213_ND ÔN TẬP.pdf` & `ch.docx` (88 câu, đã loại trùng giữa 2 file, gắn nhãn giáo trình cũ/mở rộng).
- `QUIZ/Trac_Nghiem_CNXHKH.doc` (40 câu vận dụng – tình huống).
- Đề thi gốc scan: `HK211 – 9h` (40 câu + 2 câu bổ sung từ `ĐỀ CUỐI KÌ_02`), `HK211 – 7h` (40 câu), `ĐỀ CUỐI KÌ 202` (25 câu) — **đã đối chiếu đáp án với giáo trình `CNXHKH_CuoiKi_HK203.docx` / `HK202.pdf`** (gắn nhãn `Đối chiếu GT` để Hai dễ kiểm chứng).
- Lý thuyết & đề cương: `CNXHKH_CuoiKi_HK203.docx`, `CNXHKH_CuoiKi_HK202.pdf`, playlist YouTube từ `Tài liệu không có tiêu đề.docx`.

## Phím tắt
- **Luyện tập / Ôn lại:** `1–4` hoặc `A–D` chọn đáp án · `Enter` câu tiếp · `S` đánh dấu ôn lại.
- **Thi thử:** `1–4` / `A–D` chọn · `←` / `→` chuyển câu · `F` gắn cờ · `S` đánh dấu.
