# Use-Case Specification: UC-001 — Ghi nhận Tương tác & Dòng thời gian Lead (Log Lead Interaction & Timeline)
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

Use case này cho phép Tư vấn viên tuyển sinh (Counselor) hoặc Quản lý (Manager) ghi nhận nhanh các tương tác với khách hàng tiềm năng (nhật ký cuộc gọi, nội dung tư vấn trực tiếp, ghi chú trao đổi) và xem dòng thời gian (Activity Timeline) toàn diện theo thứ tự thời gian. Dòng thời gian giúp bảo toàn lịch sử tư vấn liên tục, phục vụ bàn giao công việc và ngăn ngừa thất lạc thông tin học viên.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Trực tiếp ghi nhận nhật ký cuộc gọi và ghi chú tư vấn cho các lead thuộc quyền sở hữu của mình (`O`).
  - **Admissions Manager (`ACT-02`):** Xem và bổ sung ghi chú chỉ đạo cho các lead thuộc đội ngũ (`T`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Tự động ghi vết kiểm toán cho các chỉnh sửa nội dung ghi chú tư vấn.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập vào hệ thống với phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Lead mục tiêu đang tồn tại và người dùng có quyền truy cập theo phạm vi dữ liệu `DEC-02`.

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Tư vấn viên vừa hoàn thành cuộc gọi điện thoại hoặc buổi tư vấn trực tiếp với khách hàng và mở màn hình Chi tiết Lead để ghi lại nội dung trao đổi.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Tư vấn viên mở màn hình **Chi tiết Lead** và xem khu vực **Dòng thời gian tương tác (Timeline Feed)** [UI-01].
2. **System:** Hệ thống tải và hiển thị danh sách các mốc tương tác theo thứ tự thời gian giảm dần (mới nhất ở trên), bao gồm: loại hoạt động (Cuộc gọi/Gặp gỡ/Ghi chú), thời gian ghi nhận (múi giờ `Asia/Ho_Chi_Minh`), người thực hiện và nội dung tóm tắt [UI-01].
3. **Actor:** Chọn loại tương tác (mặc định là *Cuộc gọi*), nhập nội dung tóm lược kết quả trao đổi vào ô nhập liệu nhanh (tối đa 2.000 ký tự) và nhấn **Lưu ghi chú** [UI-01].
4. **System:** Kiểm tra dữ liệu: nội dung không được để trống và không vượt quá độ dài quy định.
5. **System:** Lưu bản ghi vào bảng `interactions`, tự động gắn nhãn `author_id` là người dùng hiện tại và cập nhật ngay mốc tương tác mới lên đầu Dòng thời gian mà không cần tải lại trang. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Nội dung ghi chú để trống hoặc chứa ký tự không hợp lệ
- **Branch point:** Bước 4 của luồng cơ bản.
1. **System:** Phát hiện ô nhập liệu chỉ chứa khoảng trắng hoặc vượt quá 2.000 ký tự.
2. **System:** Hiển thị thông báo lỗi tại chân ô nhập: *"Nội dung tương tác không được để trống và không vượt quá 2.000 ký tự."*
3. **Actor:** Bổ sung nội dung hợp lệ và nhấn lại nút Lưu.
- **Resolution:** Quay lại Bước 4 của luồng cơ bản.

### 6.2 Thao tác ngoài phạm vi quyền hạn (403 Forbidden)
- **Branch point:** Bước 1 hoặc Bước 5 của luồng cơ bản.
1. **System:** Kiểm tra người dùng không phải là người phụ trách lead (`owner_id != currentUser.id`) và không cùng đội ngũ quản lý (`DEC-02`).
2. **System:** Chặn thao tác ghi nhận, trả về mã lỗi `403 Forbidden` kèm thông báo: *"Bạn không có quyền thao tác trên hồ sơ học viên này."*
- **Resolution:** Kết thúc use case tại điểm lỗi.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Bản ghi tương tác được lưu trữ vĩnh viễn, gắn kèm thời gian chính xác và danh tính người tạo. Không cho phép xóa cứng (hard-delete) khỏi hệ thống.
- Dòng thời gian tương tác của Lead được cập nhật thời gian thực.

### Minimal guarantee / failure outcome
- Dữ liệu dòng thời gian giữ nguyên trạng thái nhất quán ban đầu nếu xảy ra lỗi hệ thống.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Bảo toàn dữ liệu (DEC-09):** Mọi ghi chú tương tác là văn bản thuần túy (plain text), các lần chỉnh sửa ghi chú phải được lưu vết kiểm toán, nghiêm cấm hard delete.

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Xác thực token phiên làm việc |
| Extend | Bước 2 | `UC-009: AI Contextual Email Draft Assistant` | Trích xuất nội dung ghi chú tư vấn làm ngữ cảnh để AI soạn thảo email |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Chi tiết Lead & Dòng thời gian tương tác (Timeline Feed) | Basic Flow Bước 1, 2, 3, 5 | `../Assets/Prototypes/F06/UC-001/UI-01.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Chi tiết Lead & Dòng thời gian tương tác](../Assets/Prototypes/F06/UC-001/UI-01.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Activity Timeline** | Chuỗi sự kiện tương tác và thay đổi trạng thái của khách hàng tiềm năng được sắp xếp theo trình tự thời gian giảm dần. |
