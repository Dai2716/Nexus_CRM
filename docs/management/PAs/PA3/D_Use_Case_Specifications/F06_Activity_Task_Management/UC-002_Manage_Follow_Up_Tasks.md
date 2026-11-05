# Use-Case Specification: UC-002 — Quản lý Công việc Theo dõi & Quá hạn (Manage Follow-up Tasks & Overdue)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-06: Activity & Task Management (F06) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này cho phép Tư vấn viên thiết lập các công việc cần thực hiện tiếp theo (follow-up tasks) gắn liền với từng khách hàng tiềm năng, ấn định hạn chót hoàn thành (deadline) và mức độ ưu tiên. Hệ thống tự động theo dõi tiến độ, gắn cờ cảnh báo đối với các công việc đã quá hạn (`deadline < now`), và hỗ trợ tư vấn viên gia hạn thời gian (reschedule) hoặc đánh dấu hoàn thành có lưu vết kiểm toán.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Tạo công việc theo dõi cho bản thân, cập nhật trạng thái hoàn thành hoặc gia hạn các task được giao.
  - **Admissions Manager (`ACT-02`):** Giao việc hoặc điều phối hạn chót cho các tư vấn viên trong đội ngũ thuộc quyền quản lý (`T`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Tự động ghi nhận lịch sử mỗi khi có thao tác gia hạn hoặc mở lại (reopen) công việc.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập với phiên làm việc hợp lệ (`UC-001`).
2. Hồ sơ Lead mục tiêu đang hoạt động trong hệ thống và thuộc phạm vi quyền truy cập của người dùng (`DEC-02`).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Tư vấn viên cần hẹn lịch gọi lại chăm sóc khách hàng, hoặc mở danh sách công việc để xử lý các task được cảnh báo quá hạn.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Tại màn hình Chi tiết Lead, tư vấn viên nhấn nút **+ Tạo công việc theo dõi** [UI-01].
2. **System:** Hiển thị hộp thoại **Tạo công việc theo dõi (Follow-up Task Modal)** [UI-01], tự động điền Người thực hiện là tư vấn viên hiện tại.
3. **Actor:** Nhập Tiêu đề công việc, chọn Mức độ ưu tiên (Cao / Trung bình / Thấp), chọn Ngày và Giờ hạn chót hoàn thành (Due Date & Time), và nhập ghi chú hướng dẫn chi tiết [UI-01].
4. **System:** Kiểm tra tính hợp lệ: hạn chót phải ở tương lai (`deadline > now`).
5. **System:** Lưu bản ghi công việc vào cơ sở dữ liệu với trạng thái `PENDING`. Hiển thị thẻ công việc mới tại danh sách **Công việc cần theo dõi (Tasks)** ở cột bên phải màn hình Chi tiết Lead [UI-01]. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Xử lý và gia hạn công việc quá hạn (Overdue Task Handling)
- **Branch point:** Khi người dùng xem danh sách hoặc quét công việc định kỳ.
1. **System:** Phát hiện một công việc chưa hoàn thành (`status == 'PENDING'`) có thời hạn chót nhỏ hơn thời gian hiện tại (`deadline < now`). Hệ thống tự động chuyển trạng thái hiển thị sang `OVERDUE` và hiển thị cảnh báo đỏ.
2. **Actor:** Nhấn vào thẻ công việc quá hạn để mở hộp thoại xử lý.
3. **System:** Hiển thị hộp thoại **Cảnh báo: Công việc đã quá hạn** [UI-02] kèm thời gian trễ hạn và thông tin chi tiết.
4. **Actor:** Chọn một trong hai phương án:
   - *Phương án A (Gia hạn):* Chọn **Gia hạn thời gian**, nhập hạn mới ở tương lai và nhấn **Lưu gia hạn**.
   - *Phương án B (Hoàn thành):* Nhập kết quả xử lý và nhấn **Đánh dấu đã hoàn thành**.
5. **System:** Cập nhật hạn chót mới (hoặc đổi trạng thái sang `COMPLETED`), lưu vết vào lịch sử Dòng thời gian và nhật ký kiểm toán.
- **Resolution:** Kết thúc luồng thay thế thành công.

### 6.2 Hạn chót công việc không hợp lệ (Invalid Deadline in the Past)
- **Branch point:** Bước 4 của luồng cơ bản.
1. **System:** Phát hiện ngày/giờ hạn chót do người dùng nhập nhỏ hơn hoặc bằng thời gian hiện tại của hệ thống.
2. **System:** Hiển thị thông báo lỗi ngay dưới ô nhập: *"Hạn chót công việc phải là mốc thời gian ở tương lai."*
3. **Actor:** Chọn lại ngày và giờ phù hợp ở tương lai.
- **Resolution:** Quay lại Bước 3 của luồng cơ bản.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Công việc nhắc nhở được lưu trữ an toàn, xuất hiện trên danh sách công việc cá nhân của tư vấn viên và gửi cảnh báo khi gần đến hạn.
- Mọi thao tác gia hạn hoặc hoàn thành task quá hạn đều được ghi vết kiểm toán minh bạch.

### Minimal guarantee / failure outcome
- Trạng thái công việc không bị thay đổi nếu xảy ra lỗi kết nối cơ sở dữ liệu.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-09 (Time & Work Invariants):** Múi giờ chuẩn hóa `Asia/Ho_Chi_Minh` (GMT+7). Công việc được coi là Overdue khi và chỉ khi `deadline < now` và `status != 'COMPLETED'`. Cho phép mở lại (reopen) công việc đã hoàn thành nếu khách hàng có yêu cầu phát sinh mới.

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Kiểm tra phiên làm việc hợp lệ |
| Extend | Bước 5 | `UC-001: Log Lead Interaction & Timeline` | Tự động tạo mốc sự kiện trên dòng thời gian khi tạo hoặc hoàn thành task |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Tạo công việc theo dõi (Follow-up Task Modal) | Basic Flow Bước 1, 2, 3, 5 | `../Assets/Prototypes/F06/UC-002/UI-01.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-02** | Hộp thoại Cảnh báo & Gia hạn công việc quá hạn (Overdue Alert) | Alternative Flow 6.1 | `../Assets/Prototypes/F06/UC-002/UI-02.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Tạo công việc theo dõi](../Assets/Prototypes/F06/UC-002/UI-01.svg)

![UI-02 — Hộp thoại Cảnh báo & Gia hạn công việc quá hạn](../Assets/Prototypes/F06/UC-002/UI-02.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Follow-up Task** | Đầu việc nhắc nhở tư vấn viên tiếp tục liên lạc hoặc xử lý hồ sơ cho khách hàng tiềm năng trước một thời điểm nhất định. |
