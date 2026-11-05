# Use-Case Specification: UC-003 — Hủy Ghi danh Lớp học (Cancel Class Registration)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`), System Admin (`ACT-03`) |
| Related functional requirements | FR-07: Student & Enrollment Management (F07) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này cho phép Quản lý tuyển sinh (Manager) hoặc Quản trị viên (Admin) hủy bỏ một bản ghi ghi danh lớp học đang hoạt động khi học viên có nguyện vọng xin rút hồ sơ, bảo lưu hoặc chuyển khóa học khác. Thao tác hủy bắt buộc phải nhập lý do giải trình, tự động giải phóng một ghế trống trả lại cho đợt mở lớp theo quy tắc `DEC-06`, và lưu vết kiểm toán đầy đủ mà không làm đảo ngược mốc trạng thái `Enrolled` của hồ sơ.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Manager (`ACT-02`):** Duyệt và hủy ghi danh cho học viên thuộc đội ngũ quản lý (`T`).
  - **System Admin (`ACT-03`):** Toàn quyền hủy ghi danh lớp học trên toàn hệ thống (`A`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Lưu vết kiểm toán cho thao tác hủy ghi danh kèm lý do bắt buộc.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Người dùng đã đăng nhập với vai trò Quản lý (`Manager`) hoặc Quản trị viên (`Admin`). Tư vấn viên thông thường (`Counselor`) bị từ chối truy cập theo ma trận phân quyền `DEC-02`.
2. Bản ghi ghi danh lớp học mục tiêu đang ở trạng thái hoạt động (`status == 'ACTIVE'`).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Học viên hoặc phụ huynh nộp đơn xin rút hồ sơ/bảo lưu chỗ, và Quản lý mở hồ sơ học viên để thực hiện hủy ghi danh.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Tại màn hình Hồ sơ học viên, Quản lý cuộn đến danh sách lớp đang học và nhấn nút **Hủy ghi danh** bên cạnh lớp mục tiêu [UI-01].
2. **System:** Kiểm tra quyền hạn và hiển thị hộp thoại **Hủy ghi danh lớp học (Cancel Registration Modal)** [UI-01], nêu rõ tên học viên và lớp học bị hủy.
3. **Actor:** Nhập Lý do hủy ghi danh bắt buộc (ví dụ: *"Trùng lịch học chính khóa tại trường THPT (Chuyển khóa sau)"*) và ghi chú giải trình bổ sung [UI-01].
4. **Actor:** Nhấn nút **Xác nhận hủy ghi danh** [UI-01].
5. **System:** Kiểm tra lý do hủy: không được để trống (bắt buộc theo quy tắc `DEC-06`).
6. **System:** Thực thi giao dịch cơ sở dữ liệu:
   - Chuyển trạng thái bản ghi ghi danh trong bảng `registrations` sang `CANCELLED`.
   - Giảm số lượng ghế chiếm dụng của lớp đi 1 đơn vị (`occupancy = occupancy - 1`), giải phóng 1 ghế trống trả lại cho đợt mở lớp.
   - Ghi nhật ký kiểm toán lưu trữ lý do hủy, thời gian và danh tính người duyệt vào `audit_logs`.
7. **System:** Hiển thị thông báo hủy ghi danh thành công và cập nhật lại sĩ số lớp học. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Lý do hủy ghi danh để trống
- **Branch point:** Bước 5 của luồng cơ bản.
1. **System:** Phát hiện trường lý do hủy không có nội dung hoặc chỉ chứa khoảng trắng.
2. **System:** Từ chối thao tác, hiển thị thông báo lỗi màu đỏ: *"Lý do hủy ghi danh là bắt buộc theo quy định kiểm toán."*
3. **Actor:** Nhập lý do giải trình hợp lệ và nhấn lại nút xác nhận.
- **Resolution:** Quay lại Bước 4 của luồng cơ bản.

### 6.2 Tư vấn viên thông thường cố gắng hủy ghi danh (403 Forbidden)
- **Branch point:** Bước 1 của luồng cơ bản.
1. **System:** Phát hiện người dùng mang vai trò `Counselor`.
2. **System:** Ẩn nút thao tác trên giao diện và chặn request API với mã lỗi `403 Forbidden`: *"Chỉ Quản lý tuyển sinh hoặc Quản trị viên mới có thẩm quyền hủy ghi danh lớp học."*
- **Resolution:** Kết thúc use case tại điểm lỗi.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Bản ghi đăng ký được gắn nhãn `CANCELLED`, giữ nguyên trong lịch sử đào tạo (không bị xóa cứng).
- Sĩ số chiếm dụng của lớp giảm đi 1, giúp lớp có thêm 1 chỗ trống cho học viên khác.
- Lý do hủy được lưu trữ vĩnh viễn trong nhật ký kiểm toán.
- *Lưu ý:* Trạng thái Lead ban đầu vẫn giữ nguyên `Enrolled` theo `DEC-04` (không hoàn nguyên về các giai đoạn trước).

### Minimal guarantee / failure outcome
- Sĩ số lớp học và trạng thái ghi danh không bị thay đổi nếu xảy ra lỗi hệ thống.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-06 (Seat Invariants):** Việc hủy ghi danh trả lại đúng 1 ghế cho lớp học một lần duy nhất. Nghiêm cấm hoàn trả nhiều lần. Mọi thao tác hủy bắt buộc phải có lý do giải trình và lưu vết kiểm toán.

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Kiểm tra vai trò Manager hoặc Admin |
| Extend | Bước 6 | `UC-011: View System Audit Trail` | Tự động ghi nhật ký sự kiện hủy vào Audit Log |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Hủy ghi danh lớp học kèm lý do bắt buộc | Basic Flow Bước 1, 2, 3, 4 | `../Assets/Prototypes/F07/UC-003/UI-01.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Hủy ghi danh lớp học kèm lý do bắt buộc](../Assets/Prototypes/F07/UC-003/UI-01.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Registration Cancellation** | Thao tác vô hiệu hóa ghi danh lớp học của học viên và hoàn trả ghế trống lại cho đợt mở lớp mà không xóa dữ liệu lịch sử. |
