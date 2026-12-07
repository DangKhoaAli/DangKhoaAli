# Neural Orbit V4 — Research Atlas

## Thiết kế

- Nền dark `#070B14 → #0D1526`, card `#0F1B33`; light `#F5F8FF` / trắng, cyan được làm đậm để tương phản. Viền cyan → indigo → violet. Lưới chấm và noise 2,5%; góc bo 16 đơn vị.
- Chữ là đường vector từ Lato (geometric sans gần tinh thần thiết kế; không nhúng hoặc tải font). Tagline dùng DejaVu Serif Italic dưới dạng outline vector riêng. File glyph chỉ gồm hình học đầu ra, không chứa font nhị phân. Tên được reveal từng ký tự.
- Mỗi SVG rộng viewBox 1000; hero desktop 1000×340; hero, toolkit, mission có biến thể mobile. Các card dự án dùng chiều rộng HTML cố định 262px để xuống hàng tự nhiên khi không đủ chỗ; có mô tả và link Markdown thật cho người đọc mobile / công nghệ hỗ trợ.
- 36 SVG độc lập. Không script, iframe, ảnh bitmap hoặc font/tài nguyên tải từ bên ngoài trong SVG. Animation CSS/SMIL bên trong SVG; reduced motion tắt các lớp chuyển động và giữ chữ/số cuối.
- Quick links: portfolio hiện dẫn đến danh sách dự án GitHub; CV và LinkedIn dẫn đến mục Contact ghi rõ chưa có URL. Email dùng mailto với một phần địa chỉ percent-encoded; đây không phải cách bảo mật email.
- Dự án không lặp hàng. EntityFlow và PACT-ANN là private. MathMate public, vai trò contributor.

## Nội dung và nguồn

- EntityFlow: `DangKhoaAli/EntityFlow/README.md`, mục 5.1–5.3, ngày 07/12/2026. 100% candidate recall (Adaptive Character, Abt-Buy Validation); 97,85% F1 (Ridge19 + Graph97, Abt-Buy Validation); 4,67× suy luận all-pairs Splink C8 grouped legacy vs direct legacy, cùng điểm. Không phải test độc lập hoặc end-to-end speedup.
- PACT-ANN: `Irthn1311/PACT-ANN-Paper/README.md`. Bản thảo nghiên cứu nhóm còn private; giữ Recall@10 và QPS dưới dạng tên metric, chưa công bố số cụ thể. Chỉ bổ sung số liệu khi nhóm xác nhận được phép công bố và điều kiện đo.
- MathMate: `Luphuc2005/MathMate/README.md`. Foundation 01–09 và API contract v1.0.0 là mốc của cả dự án. Không suy diễn công việc cá nhân hoặc thành tích chưa xác nhận.
- Tech bổ sung scikit-learn, Pandas, DuckDB, GitHub Actions theo README EntityFlow; không dùng phần trăm năng lực tự đánh giá.

## Chỉnh sửa

Từ thư mục gốc repo, sửa màu, nội dung hoặc thông số animation ở `scripts/build-profile.cjs`, sau đó:

```bash
node scripts/build-profile.cjs
python3 scripts/validate-profile.py
```

`scripts/profile-glyphs.json` chứa dữ liệu path của các ký tự hiện có. Nếu thêm ký tự ngoài bộ này, bổ sung outline tương ứng (nếu không sẽ hiển thị dấu hỏi). Không sửa các SVG sinh tự động nếu muốn giữ khả năng tái tạo. Generator giữ các file metrics/snake đã được cập nhật. Sửa URL và alt text tại `README.md`. Liên kết CV, LinkedIn cần cập nhật cả trạng thái trên các nút trong generator.

## Live stats + contribution snake

Workflow `.github/workflows/neural-orbit-metrics.yml` kích hoạt khi thay đổi workflow/script dữ liệu trên main và chạy hằng ngày 02:17 UTC (09:17 giờ Việt Nam), có nút Run workflow. GitHub có thể trì hoãn lịch. Chỉ workflow gọi API; người xem tải SVG nội bộ repo. Không cần cài action bên thứ ba để lấy thống kê. Script lấy dữ liệu calendar/commit/PR 365 ngày gần nhất qua GraphQL, tổng byte ngôn ngữ từ repo công khai do DangKhoaAli sở hữu (bỏ fork, archived, profile). Tối đa 5 ngôn ngữ chính + Other. Streak tính theo chuỗi ngày trong calendar; ngày hiện tại nếu chưa đóng góp không làm đứt streak của hôm qua. Snake di chuyển trên lưới đóng góp thật, là hiệu ứng trang trí, không thay đổi dữ liệu. Thống kê theo phạm vi API trả về, không phải tổng sự nghiệp hay chỉ số năng lực. Không công bố tên repo private. Nếu GitHub API lỗi, job fail và giữ SVG lần trước. Trước lần sync thành công, giao diện ghi rõ đang chờ dữ liệu.

### Token và kích hoạt

1. Mở Settings → Actions → General, kiểm tra Actions được bật và repo cho phép workflow ghi nội dung; job xin `contents: write` cho GITHUB_TOKEN.
2. Mở Actions → Neural Orbit - daily profile data → Run workflow trên main.
3. Nếu GraphQL từ chối quyền GITHUB_TOKEN, tạo token cá nhân classic giới hạn public data (không chọn scope repo/private; không cần cấp quyền ghi cho token đọc). GitHub Settings → Developer settings → Personal access tokens → Tokens (classic). Đặt hạn sử dụng.
4. Repository Settings → Secrets and variables → Actions → New repository secret, đặt tên `PROFILE_READ_TOKEN`, dán token. Không gửi token qua chat hoặc commit vào repo. Workflow vẫn dùng GITHUB_TOKEN riêng để push.
5. Chạy lại workflow, xem log, kiểm tra SVG metrics/snake có ngày cập nhật. Nếu không cho phép công bố bất kỳ tổng số đóng góp riêng tư nào, hãy tắt hiển thị private contributions trong GitHub profile và không dùng token có quyền private.

## Checklist

- [ ] Desktop: hero, quick links, hai khối about/focus và ba thẻ dự án căn đều; kiểm tra ở 1024/1440/1920.
- [ ] Mobile: 360/390/430px, hero biến thể mobile, card tự wrap, chữ Markdown đọc được; kiểm tra cả app và trình duyệt vì GitHub giới hạn HTML/CSS.
- [ ] Dark/light: `picture/source` theo prefers-color-scheme; kiểm tra theme hệ thống và theme GitHub.
- [ ] Reduced motion: bật hệ điều hành/browser, chữ cuối vẫn hiện; không còn hạt, snake, reveal, highlight chuyển động.
- [ ] Link: bấm cả 3 card, Portfolio, Email; CV/LinkedIn ghi rõ chưa có địa chỉ. Private repo có thể yêu cầu đăng nhập.
- [ ] Chạy `python3 scripts/validate-profile.py` (XML, kích thước, nội dung vector, local refs, alt text). Mỗi SVG < 300KB, tổng 36 SVG < 1.5MB.
- [ ] Chạy `node scripts/update-profile-metrics.cjs --self-test` và workflow lần đầu; kiểm tra API, ngày snapshot, trạng thái push.
- [ ] Đối chiếu số liệu với GitHub và nguồn dự án. Không đưa thông tin riêng tư chưa được duyệt vào profile.

Tài liệu GitHub về picture: https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/quickstart-for-writing-on-github
