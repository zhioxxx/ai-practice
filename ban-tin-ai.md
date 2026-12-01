# AI Practice — Bản tin AI trong công việc

## 2026-12-01

### Coding agent lại bỏ sót test? Tìm đúng ghi chú review trước khi sửa code

Từ một lỗi lặp trong code review, tạo một kho ghi chú nhỏ theo module. Khi sửa code, lấy đúng ghi chú và yêu cầu agent chỉ ra test nào chứng minh bản sửa chạy đúng.

Giả sử webhook thanh toán nhận cùng một sự kiện hai lần. Agent sửa handler rồi chạy unit test chung. Đến lúc review, bạn lại phải nhắc chạy ca kiểm tra ghi sổ hai lần. Điều đáng giữ từ phiên cũ là liên hệ giữa file, lỗi và cách kiểm tra. Đây là chỗ áp dụng RAG (retrieval-augmented generation): code tìm thông tin liên quan, rồi đưa thông tin đó vào ngữ cảnh để mô hình soạn câu trả lời. Coding agent là phần có thể đọc file, chọn công cụ và chạy test theo kết quả từng bước.

1. Mở lại một phiên mà reviewer đã phải sửa hướng. Từ diff và nhận xét, ghi lại đường dẫn thật, hành vi sai và test tái hiện được lỗi. Mỗi ghi chú nên đủ ngữ cảnh để người khác hiểu vì sao test đó cần chạy. Hai ghi chú trong ví dụ là dữ liệu minh họa.
2. Lưu đoạn dưới thành context.mjs và chạy bằng Node.js 22+. Script lấy đường dẫn file làm khóa tìm kiếm rồi in prompt kèm mã ghi chú. Dán kết quả vào coding agent đang mở tại repo của bạn. Thay đường dẫn và tên test minh họa bằng tên thật trước khi giao việc.
3. Thử lại với một file chưa có ghi chú, sau đó dùng một PR cũ làm bài kiểm tra độc lập. Ghi riêng hai kết quả: script có tìm được ghi chú mà reviewer mong đợi không, và agent có chạy đúng test không. Nếu bước đầu sai, sửa cách tìm trước khi chỉnh prompt.

jeffreygoesto kể trên Hacker News rằng họ đã dùng lịch sử các lần thử thất bại để bổ sung chỉ dẫn cho agent. Cách lập chỉ mục theo file dưới đây là ví dụ của ban biên tập. Nó phù hợp khi tên file ổn định. Khi đổi tên file hoặc khi câu hỏi chỉ mô tả triệu chứng, cách tra cứu này có thể bỏ sót. Tài liệu Contextual Retrieval giải thích khi nào tìm theo từ khóa và tìm theo nghĩa có thể bổ sung cho nhau.

[Thảo luận gốc](<https://news.ycombinator.com/item?id=50672011>) · 2026-11-28

#### Thực hành

```javascript
const notes = [
  { id: 'R17', file: 'src/payments/webhook.js',
    note: 'Webhook có thể gửi lại cùng event ID. Kiểm tra chỉ có một bút toán.',
    test: 'tests/payments/replay.test.js' },
  { id: 'R23', file: 'src/catalog/price.js',
    note: 'Giá hiển thị phải giữ hai chữ số sau dấu thập phân.',
    test: 'tests/catalog/price.test.js' }
];

const file = process.argv[2];
const matches = notes.filter(note => note.file === file);
if (!matches.length) {
  console.log('Chưa có ghi chú cho file này. Hãy kiểm tra diff và tìm test liên quan.');
} else {
  console.log('Đọc diff của', file, 'rồi đề xuất cách kiểm tra thay đổi.');
  for (const { id, note, test } of matches) {
    console.log('[' + id + ']', note, 'Test tham khảo:', test);
  }
  console.log('Đối chiếu ghi chú với code hiện tại. Nêu test đã chạy và kết quả.');
}
```

```sh
node context.mjs src/payments/webhook.js
```

Với file webhook, prompt phải chứa [R17] và replay.test.js. Chạy lại với src/unknown.js phải thấy “Chưa có ghi chú”. Script chỉ dựng prompt; bước sinh câu trả lời diễn ra khi bạn gửi prompt cho agent. Khi đưa vào quy trình review, có thể lấy danh sách file từ git diff --name-only rồi tra từng file.

#### Tài liệu tiếng Anh

- [Lewis et al. — Retrieval-Augmented Generation](<https://arxiv.org/abs/2005.11401>)
- [Anthropic — Introducing Contextual Retrieval](<https://www.anthropic.com/research/contextual-retrieval>)
- [Anthropic — Building effective agents](<https://www.anthropic.com/research/building-effective-agents>)

### Đổi prompt cho coding agent: bản sửa có tốt hơn hay chỉ mất thêm lượt?

Dùng cùng một lỗi, cùng commit và cùng bộ test để so sánh hai prompt. Đọc tỷ lệ sửa đúng cùng thời gian và số lượt gọi mô hình trước khi chọn mẫu cho cả nhóm.

Nhóm muốn thêm câu “kiểm tra ảnh hưởng tới các nơi gọi hàm” vào prompt sửa bug. Một lần agent trả lời kỹ hơn chưa đủ để thay mẫu dùng trong CI. Bạn cần một eval: giao cùng một tác vụ, chấm bản sửa bằng một tiêu chí định trước và lặp lại để thấy kết quả dao động ra sao. Trong ví dụ này, một lượt là một lần gọi mô hình. Một lượt có thể yêu cầu nhiều công cụ.

1. Chọn một bug đã biết, chẳng hạn webhook ghi sổ hai lần khi nhận lại event ID. Chốt commit trước bản sửa. Chuẩn bị regression test gửi cùng event hai lần và kiểm tra số bút toán bằng 1. Chạy test trên commit cũ và bản sửa đã biết để xác nhận nó phát hiện được lỗi.
2. Tạo hai phiên sạch từ cùng commit cho mỗi cặp chạy. Prompt A yêu cầu sửa lỗi; prompt B giữ nguyên yêu cầu ấy và thêm đúng câu nhóm muốn thử. Dùng cùng model, quyền công cụ, giới hạn thời gian và bộ test độc lập. Đảo thứ tự A/B giữa các cặp. Lưu kết quả test, thời gian và số lượt lấy từ log, kể cả khi hết giờ.
3. Lưu đoạn dưới thành eval.mjs, chạy bằng Node.js 22+. Thay sáu bản ghi minh họa bằng log của nhóm. Chỉ đánh dấu pass khi ca tái hiện và các test liên quan đều đạt. Với nhiều loại bug, ghép cặp theo từng bug và xem lại các cặp cho kết quả trái ngược trước khi tổng hợp.

Trong nghiên cứu sơ bộ về Claude Code, tác giả báo cáo cả 81 phiên sửa lỗi nanoGPT đều tìm được cách sửa. Số lượt trung bình tăng từ 4,8 lên 5,7 giữa hai điều kiện, còn thời gian trung vị khoảng 91–92 giây. Số lượt và thời gian vì thế trả lời hai câu hỏi khác nhau. Để tính chi phí tiền trên repo của bạn, cần thêm số token hoặc số tiền ghi nhận cho từng phiên.

[Thảo luận gốc](<https://news.ycombinator.com/item?id=50676390>) · 2026-11-28

#### Thực hành

```javascript
// Mỗi dòng là một phiên. Thời gian tính bằng giây, kể cả phiên hết giờ.
const runs = [
  { prompt: 'A', status: 'pass', seconds: 50, turns: 4 },
  { prompt: 'B', status: 'pass', seconds: 55, turns: 5 },
  { prompt: 'A', status: 'fail', seconds: 60, turns: 6 },
  { prompt: 'B', status: 'pass', seconds: 65, turns: 6 },
  { prompt: 'A', status: 'timeout', seconds: 90, turns: 8 },
  { prompt: 'B', status: 'timeout', seconds: 90, turns: 9 }
];

for (const prompt of ['A', 'B']) {
  const group = runs.filter(run => run.prompt === prompt);
  const passed = group.filter(run => run.status === 'pass').length;
  const seconds = group.reduce((sum, run) => sum + run.seconds, 0);
  const turns = group.reduce((sum, run) => sum + run.turns, 0);
  console.log(prompt, passed + '/' + group.length, 'pass,', seconds, 's,', turns, 'turns');
}
```

```sh
node eval.mjs
```

Dữ liệu minh họa in ra A 1/3 pass, 200 s, 18 turns và B 2/3 pass, 210 s, 20 turns. B có thêm một bản sửa đạt nhưng cũng dùng thêm hai lượt. Ba cặp chạy chỉ đủ để kiểm tra phép tính. Khi áp dụng thật, tăng số cặp và thử thêm lỗi đại diện cho công việc của nhóm trước khi quyết định.

#### Tài liệu tiếng Anh

- [Does Task Framing Change How Claude Code Works? A Preliminary Study](<https://xinyadu.github.io/blog/claude-code-sabotage.html>)
- [Anthropic — Demystifying evals for AI agents](<https://www.anthropic.com/research/demystifying-evals-for-ai-agents>)
