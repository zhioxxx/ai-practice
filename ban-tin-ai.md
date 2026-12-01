# AI Practice — Bản tin AI trong công việc

## 2026-12-01

### Tìm lỗi mà trợ lý lập trình cứ mắc lại

Dùng lịch sử những lần phải sửa hướng cho trợ lý để viết một chỉ dẫn có thể thử ngay ở phiên kế tiếp.

Khi bàn giao một tính năng, bản diff cho thấy mã cuối cùng. Những lần bạn phải nhắc trợ lý chọn đúng bộ kiểm thử lại nằm rải rác trong hội thoại.

1. Chọn ba phiên gần nhất của cùng dự án. Yêu cầu trợ lý liệt kê mỗi lần bạn phải sửa hướng, kèm câu nhắc của bạn và hành động ngay trước đó.
2. Đọc lại từng đoạn trích. Nếu một sai sót xuất hiện nhiều lần, viết một chỉ dẫn cụ thể cho dự án, chẳng hạn nêu tên bộ kiểm thử cần chạy khi sửa phần thanh toán.
3. Mở phiên mới với một việc tương tự. Kiểm tra xem trợ lý có tự chọn đúng bộ kiểm thử trước khi bạn phải nhắc hay không.

Trong thảo luận về SessionGraph, jeffreygoesto kể đã cho trợ lý đọc các lần thử thất bại rồi bổ sung chỉ dẫn cho những lỗi hay lặp. Bình luận mô tả việc người dùng đã làm, chưa đo mức giảm lỗi sau đó.

[Thảo luận gốc](<https://news.ycombinator.com/item?id=50672011>) · 2026-11-28

### Đổi lời giao việc cho AI tốn thêm bao nhiêu lượt?

So sánh hai cách giao cùng một việc bằng thời gian chạy, số lượt xử lý và kết quả kiểm thử.

Nhóm muốn thêm bối cảnh vào mẫu giao việc cho trợ lý lập trình. Cả hai mẫu đều cho ra bản sửa chạy được, nhưng nhóm còn cần biết mẫu nào thường kéo dài phiên làm việc.

1. Chọn một lỗi có ca kiểm thử tái hiện được. Viết hai yêu cầu giống nhau, chỉ thêm một câu mô tả mục đích sử dụng vào bản thứ hai.
2. Chạy mỗi mẫu vài lần từ cùng phiên bản mã, trong phiên mới, với cùng mô hình, công cụ và giới hạn thời gian. Ghi số lượt, thời gian và kết quả kiểm thử của từng lần, kể cả lần hết giờ.
3. So sánh các lần chạy đạt kiểm thử và đếm riêng số lần thất bại. Nếu chênh lệch nhỏ hơn dao động giữa các lần dùng cùng mẫu, hãy thu thêm dữ liệu trước khi đổi mẫu chung.

Thảo luận trên Hacker News dẫn tới một thử nghiệm sơ bộ với Claude Code. Nhóm tác giả báo cáo rằng ở bài sửa lỗi nanoGPT, cả 81 phiên đều tìm được cách sửa, trong khi số lượt xử lý tăng ở điều kiện có thêm bối cảnh. Kết quả này thuộc bài thử và mô hình mà nhóm đã đo.

[Thảo luận gốc](<https://news.ycombinator.com/item?id=50676390>) · 2026-11-28
