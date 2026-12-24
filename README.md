# Bé Học Toán 100 (iPadOS 15+)

Ứng dụng học toán **Cộng & Trừ trong phạm vi 100** hoàn toàn bằng **tiếng Việt** dành cho bé 5 tuổi, kèm **giọng đọc cô gái trẻ tiếng Việt tự nhiên (100% không cần mạng)**, **6 thế giới hình ảnh sinh động** (Động vật, Hoa quả, Xe cộ, Khủng long, Đại dương, Bánh kẹo), **chạm để đếm trực quan (Bó 10 + Lẻ)**, **gợi ý đặt tính dọc**, **pháo hoa** và **Bộ sưu tập 18 hình dán phần thưởng**.

## 1. Xem và chơi thử ngay trên Windows
Nhấp đúp vào file `MoThuTrenWindows.bat` (hoặc mở trực tiếp `www/index.html` bằng Chrome/Edge). Giọng cô gái trẻ tiếng Việt sẽ phát ngay lập tức mà không cần cài đặt thêm gì.

## 2. Cách tạo file `BeHocToan100.ipa` miễn phí bằng GitHub Actions (không cần máy Mac)
1. Tạo một kho lưu trữ (repository) mới trên [GitHub](https://github.com/new) (chọn Công khai hoặc Riêng tư đều được).
2. Mở PowerShell trong thư mục `BeHocToan100` và đẩy mã nguồn lên GitHub:
   ```powershell
   git init
   git add .
   git commit -m "Phien ban dau tien - Be Hoc Toan 100"
   git branch -M main
   git remote add origin https://github.com/<TEN_GITHUB_CUA_BAN>/<TEN_KHO>.git
   git push -u origin main
   ```
3. Mở mục **Actions** trên GitHub → chọn quy trình **Build iOS IPA (iPadOS 15+)** → chờ khoảng **2–3 phút** cho dấu tích xanh hiện lên.
4. Cuộn xuống mục **Artifacts** → tải gói **`BeHocToan100-iPadOS15-IPA`** → giải nén sẽ có file **`BeHocToan100.ipa`** sẵn sàng cài lên iPadOS 15.

## 3. Tính năng nổi bật cho bé 5 tuổi
- **Hoàn toàn tiếng Việt & Giọng cô gái trẻ ngọt ngào:** Đóng gói sẵn 182 tệp âm thanh giọng nữ trẻ tiếng Việt tự nhiên cho toàn bộ số từ `0` đến `100`, 36 tên vật phẩm, câu hỏi phép tính, lời khen ngợi, động viên, gợi ý và 18 hình dán phần thưởng — chạy 100% không cần Internet trên iPadOS 15.
- **6 cấp độ tăng dần:** Phạm vi 10 → 20 → 50 → 100 không nhớ → 100 có nhớ → Tổng hợp 0 – 100.
- **Chạm để đếm & Đếm giúp bé:** Chạm từng hình đếm `1, 2, 3...` hoặc chạm từng khay 10 đếm `10, 20, 30...`.
- **An toàn tuyệt đối cho bé:** Không quảng cáo, không cần kết nối mạng, giao diện chữ to dễ bấm.
