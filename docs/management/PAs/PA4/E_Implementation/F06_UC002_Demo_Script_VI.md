# Kịch bản demo: F06/UC-002 — Quản lý công việc theo dõi (Follow-up Tasks)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

## 1. Thông tin chung
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Mục | Nội dung |
|---|---|
| Chức năng | F06/UC-002 — Quản lý công việc theo dõi lead (FR-033) |
| Người soạn kịch bản | Phan Lê Thành Nhân (M1) |
| Người quay và thuyết minh | Lâm Tuấn Khánh (M3) |
| Thời lượng | khoảng 3 phút |
| Ngôn ngữ giao diện | Tiếng Việt (mặc định). Các nhãn trong kịch bản là nhãn tiếng Việt thật trên màn hình. |
| Tài khoản demo (mật khẩu `synthetic-demo-password`) | Tư vấn viên: `tvv@demo.vn` · Quản lý: `manager@demo.vn` |
| Lead dùng để demo | **Tran Gia Bao** (giai đoạn Đã liên hệ, thuộc `tvv@demo.vn`) |

## 2. Chuẩn bị trước khi quay
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

1. Chạy `quick-launch.bat` (Windows + WSL2) và chọn seed dữ liệu demo. Nếu chạy tay:
   ```bash
   docker compose up -d db
   cd src/backend && npm run db:migrate && ALLOW_DEMO_SEED=true npm run db:seed && npm run dev
   cd src/frontend && npm run dev
   ```
2. Mở `http://localhost:5173`, đăng nhập bằng `tvv@demo.vn`.
3. **Chuẩn bị một task quá hạn** (giao diện không cho tạo task có hạn trong quá khứ, đây là đúng yêu cầu):
   - Trên lead **Tran Gia Bao**, tạo task tên `Gọi lại xác nhận lịch kiểm tra đầu vào`, hạn chót bất kỳ trong tương lai.
   - Chạy lệnh sau để đẩy hạn chót về 2 giờ trước:
     ```bash
     docker compose exec db psql -U crm -d edu_crm -c "UPDATE tasks SET due_at = now() - interval '2 hours' WHERE title = 'Gọi lại xác nhận lịch kiểm tra đầu vào';"
     ```
   - Tải lại trang: task này hiện viền đỏ và nhãn **QUÁ HẠN**.

## 3. Kịch bản
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

### Cảnh 1 — Giới thiệu (00:00–00:25)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:** Menu **Khách hàng tiềm năng** → mở lead **Tran Gia Bao** → cuộn tới khung **Công việc cần theo dõi**.

**Lời thoại:**
> "Tiếp theo là F06/UC-002, quản lý công việc theo dõi. Trên trang chi tiết lead, tư vấn viên thấy mọi công việc của lead này cùng mức ưu tiên, hạn chót và trạng thái, nên không bỏ sót cuộc gọi hay lịch hẹn nào."

### Cảnh 2 — Tạo công việc và kiểm tra dữ liệu (00:25–01:10)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:**
1. Bấm **+ Thêm công việc theo dõi** → mở hộp thoại **Tạo công việc cần theo dõi**.
2. Khi **Tên công việc** còn trống, nút **Lưu công việc** bị khóa — chỉ vào nút này.
3. Nhập tên `Gọi tư vấn lộ trình IELTS và học phí`, **Mức độ ưu tiên** = cao, **Ngày và giờ đến hạn** = một giờ đã qua của hôm nay → bấm **Lưu công việc** → hiện lỗi đỏ "Hạn chót của công việc phải ở thời điểm trong tương lai." (API cũng từ chối hạn chót trong quá khứ).
4. Sửa **Ngày và giờ đến hạn** thành ngày mai 14:00 → **Lưu công việc**.
5. Hộp thoại đóng; công việc mới xuất hiện với viền xanh dương, trạng thái `todo`, giao cho tư vấn viên đang sở hữu lead.

**Lời thoại:**
> "Tôi bấm Thêm công việc theo dõi. Tên công việc là bắt buộc nên khi để trống, nút Lưu bị khóa. Nếu chọn hạn chót trong quá khứ, hệ thống báo lỗi và không lưu. Tôi đặt hạn vào 14 giờ ngày mai và lưu. Công việc được ghi vào cơ sở dữ liệu với trạng thái todo, giao cho tư vấn viên đang phụ trách lead, đồng thời hệ thống ghi một dòng vào dòng thời gian và nhật ký kiểm toán."

### Cảnh 3 — Công việc quá hạn (01:10–01:40)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:** Chỉ vào công việc `Gọi lại xác nhận lịch kiểm tra đầu vào` có viền đỏ và nhãn **QUÁ HẠN**. Mở menu **Công việc** để thấy danh sách chung: cột trạng thái hiện **Quá hạn**; gõ `IELTS` vào ô tìm kiếm để lọc.

**Lời thoại:**
> "Một công việc chỉ bị coi là quá hạn khi còn ở trạng thái todo và đã qua hạn chót. Trạng thái quá hạn được tính lúc truy vấn, không ghi đè vào cơ sở dữ liệu. Công việc đã hoàn thành hoặc đã hủy thì không bao giờ bị đánh dấu quá hạn. Ở trang Công việc, tư vấn viên xem toàn bộ công việc của mình và tìm theo tên công việc hoặc tên lead."

### Cảnh 4 — Đổi lịch (01:40–02:10)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:** Quay lại lead **Tran Gia Bao** → ở công việc quá hạn bấm **Đổi lịch** → hộp thoại **Đổi lịch công việc** → **Ngày và giờ đến hạn mới** = 2 ngày sau 09:30, **Lý do đổi lịch** = `Phụ huynh bận, hẹn gọi lại sáng thứ Năm` → **Xác nhận đổi lịch**. Viền đỏ và nhãn **QUÁ HẠN** biến mất.

**Lời thoại:**
> "Khi phụ huynh hẹn lại, tư vấn viên bấm Đổi lịch, chọn hạn mới và ghi lý do. Sau khi xác nhận, công việc không còn quá hạn, và lần đổi lịch được lưu vào dòng thời gian cùng nhật ký kiểm toán."

### Cảnh 5 — Hoàn thành kèm kết quả (02:10–02:45)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:** Ở công việc `Gọi tư vấn lộ trình IELTS và học phí` bấm **Đánh dấu hoàn thành** → hộp thoại **Hoàn thành công việc** → **Ghi chú kết quả** = `Phụ huynh đồng ý cho học thử lớp IELTS Starter cuối tuần` → **Đánh dấu hoàn thành**. Công việc chuyển viền xanh lá, trạng thái `done`, hiện **Kết quả** và thời điểm hoàn thành. Cuộn xuống **Dòng thời gian tương tác** để thấy các dòng ghi chú về công việc.

**Lời thoại:**
> "Gọi xong, tư vấn viên bấm Đánh dấu hoàn thành và ghi kết quả. Công việc chuyển sang done, lưu kết quả và thời điểm hoàn thành. Các thao tác tạo, đổi lịch và hoàn thành đều xuất hiện trên dòng thời gian của lead."

### Cảnh 6 — Phạm vi quyền và kết thúc (02:45–03:00)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Thao tác:** Đăng xuất, đăng nhập `manager@demo.vn`, mở menu **Công việc**: quản lý thấy công việc của các tư vấn viên trong nhóm mình.

**Lời thoại:**
> "Quản lý xem được công việc của nhóm mình, còn tư vấn viên chỉ thấy công việc của chính mình. Như vậy F06/UC-002 chạy trọn vẹn từ giao diện, qua API Express, tới PostgreSQL. Phần tiếp theo là lên lịch học thử và chuyển lead thành học viên."

## 4. Ghi chú cho người quay
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- Quay ở độ phân giải tối thiểu 1920×1080; nói rõ, không có tạp âm.
- Nếu lỡ đổi giao diện sang tiếng Anh, bấm nút chuyển ngôn ngữ trên thanh menu để quay lại tiếng Việt.
- Tài khoản Administrator (`admin@demo.vn`) không có menu **Công việc**; đây là đúng thiết kế (chỉ Counselor và Manager quản lý công việc theo dõi).
