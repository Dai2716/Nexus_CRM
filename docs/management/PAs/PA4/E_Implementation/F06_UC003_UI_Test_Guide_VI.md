# Hướng dẫn kiểm thử UI — F06/UC-003 Lên lịch Placement / Trial
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly (Scrum Meeting 3, 2026-11-28) | Edited by: Codex under user direction

| Trường | Nội dung |
|---|---|
| Phạm vi | Kiểm tra thủ công các luồng F06/UC-003 hiển thị trên trình duyệt |
| Môi trường | Test/dev với dữ liệu tổng hợp; không kiểm thử trên production |
| Nguồn hành vi | [Part A F06/UC-003](../A_Revised_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md), FR-034 và DEC-09 |
| Trạng thái | Đã chạy trên bản merge; lên lịch, hủy dialog và hiển thị múi giờ được nhóm xác nhận tại Scrum Meeting 3 (28/11/2026). Kết quả từng bước A–F không được ghi riêng. |

---

## 1. Chuẩn bị
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Mở ứng dụng Nexus CRM và đăng nhập bằng tài khoản **Counselor** hoặc **Manager**.
2. Vào **Leads** → mở một lead mà tài khoản được phép xem, đang ở giai đoạn **Consulting** hoặc **Trial**.
3. Nếu chưa có lead phù hợp, dùng dữ liệu tổng hợp sẵn trong môi trường test hoặc tạo lead test và chuyển trạng thái theo luồng UI đến Consulting. Không dùng hồ sơ người học thật.
4. Dùng một khung giờ tương lai còn trống và ghi nhớ timezone nhập liệu là **Asia/Ho_Chi_Minh**.

## 2. A — Kiểm tra đổi ngôn ngữ trên trang Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Ở sidebar, bấm **English**.
2. Xác nhận cùng trang lead vẫn đang mở, không bị tải lại hoặc quay về Dashboard; tiêu đề/nút trong trang chuyển sang tiếng Anh.
3. Bấm **Tiếng Việt**.
4. Xác nhận nội dung chuyển về tiếng Việt ngay, vẫn trên cùng lead và không cần refresh.
5. Giữ giao diện tiếng Việt để tiếp tục các bước sau.

## 3. B — Mở dialog và kiểm tra hủy
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Trong trang chi tiết lead, bấm **Lên lịch kiểm tra đầu vào / học thử** (English: **Schedule Placement Test / Trial Class**).
2. Xác nhận dialog có loại lịch, người phụ trách, thời gian bắt đầu/kết thúc, phòng, thông báo reminder và nút xác nhận.
3. Bấm **Cancel** hoặc **Close**.
4. Xác nhận dialog đóng. Chưa có appointment mới trong **Appointment timeline** hoặc **Appointments calendar**.

## 4. C — Counselor đặt Placement Test thành công
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Với Counselor, mở lại dialog. Xác nhận tên Counselor đang đăng nhập được chọn mặc định.
2. Chọn **Kiểm tra đầu vào** (English: **Placement Test**).
3. Nếu danh sách có Counselor active khác cùng team, chọn người đó một lần để kiểm tra lựa chọn cùng team; nếu muốn kiểm tra mặc định, chọn lại chính mình.
4. Chọn ngày/giờ bắt đầu và giờ kết thúc muộn hơn, nhập phòng test.
5. Bấm **Xác nhận lịch hẹn**.
6. Xác nhận dialog đóng và lịch mới xuất hiện trong **Appointment timeline** của lead.
7. Vào **Tasks** từ sidebar. Xác nhận có reminder gọi cho lead với hạn hoàn thành bằng giờ bắt đầu appointment; task được giao cho Counselor đã chọn.
8. Vào **Lịch hẹn** (English: **Appointments calendar**) từ sidebar. Xác nhận ngày giờ, loại appointment, lead, phòng và Counselor hiển thị.
9. Đổi sang English rồi về Vietnamese ngay trên trang calendar; kiểm tra tiêu đề, trạng thái rỗng nếu có, và ngày giờ theo ngôn ngữ hiện chọn. Xác nhận trang không điều hướng lại.

## 5. D — Manager phải chọn Counselor
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Đăng xuất, đăng nhập bằng tài khoản **Manager** cùng team với lead test và mở lại lead.
2. Bấm **Lên lịch kiểm tra đầu vào / học thử**.
3. Xác nhận ô Counselor chưa tự chọn người thay Manager.
4. Bấm **Xác nhận lịch hẹn** khi chưa chọn Counselor. Nút phải bị vô hiệu hóa hoặc UI không cho gửi.
5. Chọn một Counselor active cùng team, điền khung giờ test khác đang trống và phòng, rồi xác nhận.
6. Kiểm tra timeline và calendar hiển thị đúng Counselor được chọn.

## 6. E — Kiểm tra khoảng thời gian không hợp lệ
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Mở dialog trên lead test.
2. Chọn giờ bắt đầu và giờ kết thúc bằng nhau, nhập các trường còn lại.
3. Bấm **Xác nhận lịch hẹn**.
4. Xác nhận hệ thống từ chối và giữ dialog để sửa dữ liệu; không có lịch mới trong timeline/calendar.
5. Lặp lại với giờ kết thúc sớm hơn giờ bắt đầu nếu UI cho phép nhập.

## 7. F — Kiểm tra lịch trùng
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Dùng một lead test có appointment vừa tạo ở bước C hoặc D.
2. Mở dialog và chọn cùng khung giờ chồng lấn với appointment đó. Có thể dùng cùng Counselor trên lead khác hoặc cùng lead với appointment trước.
3. Bấm **Xác nhận lịch hẹn**.
4. Xác nhận UI hiện thông báo conflict bằng ngôn ngữ hiện chọn, giữ các giá trị đã nhập và không tạo lịch thứ hai.
5. Đổi Việt → English → Việt ngay khi dialog còn mở; xác nhận dialog không đóng và nội dung được cập nhật theo ngôn ngữ mới.
6. Bấm **Cancel** để kết thúc luồng conflict.

## 8. G — Ghi nhận kết quả
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Ghi PASS/FAIL riêng cho các mục A–F, tài khoản role đã dùng, lead test, timezone/múi giờ trình duyệt, và ảnh chụp màn hình nếu quy trình nộp bài yêu cầu. Không đánh dấu browser verification hoàn tất trong [verification record](Source_Code/src/specs/006-pa3-lead-management/verification.md) cho đến khi các bước đã được chạy thật.

Các kiểm tra rollback khi lỗi database, audit, reminder, quyền truy cập xuyên team/tổ chức và số lượng record được bao phủ trong focused API acceptance T052; chúng không thể được xác nhận đầy đủ chỉ qua UI.
