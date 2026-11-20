# Kịch bản Demo Chi tiết: F06/UC-002 — Quản lý Task Theo dõi (Follow-up Tasks)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

---

## 1. Thông tin chung về Phân đoạn Demo

- **Chức năng:** F06/UC-002 — Quản lý công việc theo dõi Lead (Follow-up Task Management).
- **Người thực hiện quay & thuyết minh:** Lam Tuấn Khánh (M3).
- **Người biên soạn kịch bản:** Phan Lê Thanh Nhàn (M1).
- **Thời lượng dự kiến:** ~2 phút 30 giây đến 3 phút.
- **Tài khoản sử dụng để demo:**
  - Tư vấn viên (Counselor): `counselor1@nexus.local` / mật khẩu mặc định (hoặc tài khoản tư vấn viên đang phụ trách lead).
  - Trưởng nhóm tuyển sinh (Manager): `manager@nexus.local` (để minh họa quyền xem xét tổng quan).

---

## 2. Chuẩn bị trước khi bấm máy (Pre-requisites)

1. Khởi động Docker Database:
   ```bash
   docker compose up -d db
   ```
2. Khởi động Backend API:
   ```bash
   cd src/backend && npm run dev
   ```
3. Khởi động Frontend Vite SPA:
   ```bash
   cd src/frontend && npm run dev
   ```
4. Truy cập trình duyệt tại `http://localhost:5173`.
5. Đảm bảo đã có ít nhất một Lead ở trạng thái đang chăm sóc (ví dụ: `Contacted` hoặc `Consulting`).

---

## 3. Kịch bản Thao tác và Lời thoại (Step-by-Step Script)

### Phân cảnh 1: Giới thiệu giao diện Follow-up Tasks (00:00 - 00:30)

* **Hành động trên màn hình:**
  1. Người quay đăng nhập vào hệ thống với vai trò Admissions Counselor.
  2. Bấm vào menu **"Khách hàng tiềm năng" (Leads)**.
  3. Chọn một hồ sơ Lead (ví dụ: Lead *"Nguyễn Văn An"* đang ở giai đoạn `Đang tư vấn`).
  4. Cuộn màn hình xuống khu vực **"Follow-up Tasks" (Công việc theo dõi)** ở cột bên phải / dưới cùng.
* **Lời thoại thuyết minh (Voiceover):**
  > *"Tiếp theo, tôi xin demo chức năng **F06/UC-002: Quản lý công việc theo dõi Lead (Follow-up Tasks)**. Đây là tính năng cốt lõi giúp Tư vấn viên lên kế hoạch chăm sóc khách hàng, không bỏ sót bất kỳ cuộc gọi hay buổi hẹn nào. Tại trang chi tiết của Lead, hệ thống hiển thị danh sách toàn bộ các task được giao cùng hạn chót và trạng thái hiện tại."*

---

### Phân cảnh 2: Tạo mới một Follow-up Task có kiểm tra ràng buộc (00:30 - 01:15)

* **Hành động trên màn hình:**
  1. Bấm nút **"+ Thêm công việc" (+ Add Task)**.
  2. Modal `Thêm công việc theo dõi` bật lên.
  3. Thử nghiệm validation:
     - Để trống tiêu đề hoặc chọn một ngày trong quá khứ -> bấm `Tạo công việc` -> Hệ thống hiển thị cảnh báo lỗi màu đỏ (Hạn chót phải ở trong tương lai).
  4. Nhập dữ liệu hợp lệ:
     - **Tiêu đề công việc:** `Gọi điện tư vấn lộ trình IELTS và học phí`
     - **Hạn chót (Due date):** Chọn ngày mai lúc `14:00`
     - **Người phụ trách:** Mặc định là tư vấn viên hiện tại.
  5. Bấm **"Tạo công việc"**.
  6. Dialog đóng lại, danh sách task lập tức xuất hiện task mới với badge trạng thái màu xanh lam `todo` và ngày giờ hiển thị rõ ràng.
* **Lời thoại thuyết minh (Voiceover):**
  > *"Bây giờ tôi bấm nút **Thêm công việc**. Hệ thống kiểm soát chặt chẽ tính toàn vẹn dữ liệu: Tiêu đề không được để trống và hạn hoàn thành bắt buộc phải là một thời điểm trong tương lai. Tôi nhập tiêu đề là 'Gọi điện tư vấn lộ trình IELTS' và đặt hẹn vào ngày mai lúc 14 giờ. Bấm Tạo công việc, task mới lập tức được lưu vào cơ sở dữ liệu và hiển thị ngay trên giao diện với trạng thái khởi tạo là 'todo'."*

---

### Phân cảnh 3: Minh họa cơ chế phát hiện Quá hạn (Overdue) tự động (01:15 - 01:45)

* **Hành động trên màn hình:**
  1. Chỉ con trỏ chuột vào một task có hạn chót đã trôi qua trong quá khứ mà trạng thái vẫn là `todo`.
  2. Rê chuột vào badge đỏ **"Quá hạn" (Overdue)** nhấp nháy hoặc nổi bật.
* **Lời thoại thuyết minh (Voiceover):**
  > *"Theo quyết định thiết kế DEC-09 của nhóm, hệ thống áp dụng cơ chế tự động tính toán trạng thái Quá hạn (Overdue) tại thời điểm truy vấn. Bất kỳ task nào có trạng thái là 'todo' mà thời gian hiện tại đã vượt quá hạn chót sẽ tự động được gắn cờ màu đỏ 'Quá hạn'. Ngược lại, nếu task đã hoàn thành hoặc đã đóng, cờ quá hạn sẽ không bao giờ xuất hiện, đảm bảo thông tin trực quan chính xác nhất cho tư vấn viên."*

---

### Phân cảnh 4: Dời lịch / Gia hạn công việc (Reschedule) (01:45 - 02:15)

* **Hành động trên màn hình:**
  1. Tại hàng của task đang quá hạn (hoặc task cần đổi lịch), bấm vào nút **"Dời lịch" (Reschedule)**.
  2. Modal `Dời lịch công việc` xuất hiện.
  3. Chọn hạn chót mới: Chọn vào 2 ngày sau lúc `09:30`.
  4. Nhập lý do: `Khách hàng bận họp, hẹn gọi lại vào sáng thứ Năm`.
  5. Bấm **"Cập nhật hạn chót"**.
  6. Task cập nhật hạn chót mới, cờ đỏ "Quá hạn" tự động biến mất và trở về bình thường.
* **Lời thoại thuyết minh (Voiceover):**
  > *"Trong trường hợp phụ huynh bận và yêu cầu liên hệ lại vào dịp khác, tư vấn viên có thể bấm **Dời lịch**. Tôi chọn một hạn chót mới vào sáng thứ Năm tới và nhập lý do khách hàng bận. Khi bấm Cập nhật, hạn hoàn thành được dời lại thành công và cờ Quá hạn màu đỏ được gỡ bỏ ngay lập tức."*

---

### Phân cảnh 5: Hoàn thành công việc kèm ghi chú kết quả (Complete) (02:15 - 02:45)

* **Hành động trên màn hình:**
  1. Bấm vào nút **"Hoàn thành" (Complete)** ở task vừa thực hiện xong.
  2. Modal `Hoàn thành công việc` mở ra.
  3. Nhập kết quả vào ô **Kết quả tương tác (Outcome note)**: `Đã trao đổi 15 phút, phụ huynh đồng ý đăng ký học thử lớp IELTS Starter vào cuối tuần`.
  4. Bấm **"Xác nhận hoàn thành"**.
  5. Task đổi trạng thái sang badge xám/xanh lá `done`, thời gian hoàn tất được ghi nhận, kết quả tương tác hiển thị rõ ràng trên dòng lịch sử hoạt động của Lead.
* **Lời thoại thuyết minh (Voiceover):**
  > *"Sau khi đã gọi điện trao đổi xong với khách hàng, tư vấn viên bấm **Hoàn thành**. Tại đây, hệ thống yêu cầu hoặc khuyến khích ghi lại kết quả cuộc gọi. Tôi nhập: 'Phụ huynh đồng ý cho con học thử vào cuối tuần'. Bấm Xác nhận hoàn thành, task chuyển sang trạng thái 'done', đóng lại hoàn toàn và tạo tiền đề để chuyển tiếp sang quy trình lên lịch học thử (F06/UC-003) hoặc đăng ký nhập học (F07)."*

---

### Phân cảnh 6: Kết luận và chuyển giao luồng (02:45 - 03:00)

* **Hành động trên màn hình:**
  1. Quay trở lại màn hình tổng quan Pipeline hoặc chuyển sang chức năng tiếp theo (Lên lịch hẹn / Chuyển đổi học viên).
* **Lời thoại thuyết minh (Voiceover):**
  > *"Như vậy tính năng F06/UC-002 Quản lý task theo dõi đã vận hành trơn tru từ giao diện người dùng, qua tầng API Express, đến cơ sở dữ liệu PostgreSQL. Tiếp theo đây, bạn Khánh/Ly sẽ trình bày tiếp tính năng F06/UC-003 Lên lịch hẹn và F07 Chuyển đổi thành học viên chính thức."*

---

## 4. Ghi chú kỹ thuật dành riêng cho Người quay video (M3)

- **Màu sắc giao diện:** Hãy đảm bảo độ phân giải màn hình tối thiểu Full HD (1920x1080) và thu âm rõ tiếng, không bị tạp âm.
- **Dữ liệu mồi (Seed Data):** Trước khi bấm quay, có thể chạy `npm run db:seed` để có sẵn danh sách lead và user mẫu đầy đủ.
- **Nếu cần tạo task quá hạn để demo:** Có thể chỉnh thời gian trong DB hoặc dùng API POST trực tiếp với `due_at` lùi lại một chút (nếu tắt tạm validate) hoặc đổi đồng hồ hệ thống. Trong UI thực tế, khi một task để qua hạn thì tự động cờ đỏ sẽ hiện ra.
