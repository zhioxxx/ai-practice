# Xuất bản AI Practice

## Kết nối GitHub Pages lần đầu

1. Mở GitHub bằng tài khoản cá nhân dùng để xuất bản. Chọn repository công khai dành cho AI Practice. Nếu chưa có, tạo một repository công khai trống. Sao chép URL HTTPS từ nút **Code**.
2. Chạy `git status` và `git remote -v` trong thư mục dự án. Với thư mục mới, chạy `git init -b main` rồi `git remote add origin <URL-HTTPS>` với URL vừa sao chép. Với remote đã có lịch sử, lấy checkout của nhánh mặc định và tích hợp các tệp dự án vào đó để giữ lịch sử. Kiểm tra `git status --short` trước khi thêm tệp.
3. Dùng Node.js 22 trở lên. Chạy `npm test` và `npm run build`. Commit mã nguồn, nội dung, workflow và `ban-tin-ai.md`. Đẩy nhánh lên repository đã chọn, ví dụ `git push -u origin main` đối với repo mới. Hoàn tất bước đăng nhập của Git Credential Manager nếu được yêu cầu.
4. Trong **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**. Trong **Actions → Publish AI Practice**, chạy **Run workflow** trên nhánh mặc định nếu lượt push đầu tiên diễn ra trước khi bật Pages. Những lần push tiếp theo lên nhánh mặc định sẽ tự triển khai sau khi test, build và đối chiếu bản tin thành công. [Hướng dẫn workflow Pages của GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
5. Mở URL thực tế từ job **deploy → github-pages**. Kiểm tra trang chủ trên màn hình điện thoại và máy tính. Trong **Archive**, tìm một từ trong tiêu đề, kết hợp ngày và chủ đề của bài, thử từ khóa không khớp rồi xóa bộ lọc. Mở URL bài và URL số báo trong tab mới, tải lại rồi kiểm tra nội dung, liên kết nguồn và giao diện. Gửi ba liên kết đã kiểm tra gồm trang chủ, repository và một bài.

## Kết nối tác vụ lúc 08:00

Mở tác vụ hiện hữu **10 cách dùng AI trong công việc**, ID `10-c-ch-d-ng-ai-trong-c-ng-vi-c`. Giữ lịch hằng ngày lúc 08:00 giờ Việt Nam (UTC+7), giữ cuộc trò chuyện đang nhận kết quả và chọn thư mục làm việc `E:\AI_Tech_Blog` nếu giao diện cho phép. Trong nội dung tác vụ, chỉ dẫn agent đọc và thực hiện tệp [daily-task.md](daily-task.md) mỗi lần chạy. Khi không có trường chọn thư mục, ghi đường dẫn tuyệt đối tới tệp này trong chỉ dẫn. Môi trường của tác vụ cần đọc được dự án, truy cập các nguồn công khai và push được lên remote đã chọn.

Chạy thử chính tác vụ hiện hữu. Kiểm tra commit mới nếu nội dung thay đổi, kết quả workflow tương ứng, URL số báo và thông báo trong cuộc trò chuyện. Giữ một lịch thu thập duy nhất ở Codex. Workflow Pages phụ trách triển khai theo thay đổi trong Git.
