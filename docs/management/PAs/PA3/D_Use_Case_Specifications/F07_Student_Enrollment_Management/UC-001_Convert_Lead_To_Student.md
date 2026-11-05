# Use-Case Specification: UC-001 — Chuyển đổi Lead thành Học viên & Hồ sơ Phụ huynh (Convert Lead to Student & Guardian Linkage)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-07: Student & Enrollment Management (F07) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này mô tả quy trình chuyển đổi một khách hàng tiềm năng (Lead) đủ điều kiện sau quá trình tư vấn thành một bản ghi Học viên chính thức (Student Record), đồng thời thiết lập mối liên kết với hồ sơ Người bảo hộ / Phụ huynh (Guardian Profile). Hệ thống tái sử dụng thông tin liên hệ đã chuẩn hóa từ giai đoạn lead, cấp mã định danh sinh viên duy nhất, và bảo đảm tính riêng tư không để lộ thông tin các học viên khác có chung người giám hộ ngoài phạm vi phân quyền (`DEC-03`).

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Thực hiện chuyển đổi lead thuộc quyền sở hữu của mình (`O`) sang học viên và nhập hồ sơ phụ huynh.
  - **Admissions Manager (`ACT-02`):** Thực hiện hoặc hỗ trợ chuyển đổi lead thuộc đội ngũ (`T`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Lưu vết kiểm toán cho thao tác tạo hồ sơ học viên mới và liên kết phụ huynh.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập với phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Lead mục tiêu đang hoạt động, chưa từng được chuyển đổi thành học viên trước đó, và thuộc quyền truy cập của người dùng (`DEC-02`).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Khách hàng đồng ý nhập học và Tư vấn viên nhấn nút **Tiến hành Nhập học (Enroll Student)** từ màn hình Chi tiết Lead.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Tại màn hình Chi tiết Lead, người dùng nhấn nút **Tiến hành Nhập học** [UI-01].
2. **System:** Kiểm tra quyền hạn và trạng thái lead. Hiển thị hộp thoại **Chuyển đổi Lead thành Học viên & Hồ sơ phụ huynh** [UI-01], tự động điền các thông tin đã có từ giai đoạn tư vấn (Họ tên học viên, Ngày sinh, Số điện thoại chuẩn hóa E.164 `+84`, Email cá nhân).
3. **Actor:** Kiểm tra thông tin học viên, sau đó nhập thông tin Người bảo hộ / Phụ huynh gồm: Họ tên phụ huynh, Mối quan hệ (Bố/Mẹ/Người giám hộ), và Số điện thoại phụ huynh [UI-01].
4. **Actor:** Nhấn nút **Tiếp tục: Chọn lớp** [UI-01].
5. **System:** Xác thực tính hợp lệ của dữ liệu đầu vào:
   - Tên học viên và phụ huynh không được để trống.
   - Số điện thoại phải đúng định dạng chuẩn hóa Việt Nam (`+84`).
   - Kiểm tra tính toàn vẹn liên kết phụ huynh theo quy tắc `DEC-03`.
6. **System:** Lưu thông tin hồ sơ học viên vào bảng `students` (cấp mã sinh viên `STU-YYYY-XXXX`), lưu thông tin phụ huynh vào bảng `guardians` và liên kết thông qua bảng `student_guardians`. Chuyển tiếp người dùng sang giao diện chọn đợt mở lớp. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Số điện thoại học viên hoặc phụ huynh không hợp lệ
- **Branch point:** Bước 5 của luồng cơ bản.
1. **System:** Phát hiện số điện thoại nhập vào không đúng định dạng chuẩn hóa viễn thông Việt Nam (không thể chuẩn hóa về E.164 `+84`).
2. **System:** Hiển thị thông báo lỗi tại chân trường nhập số điện thoại: *"Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam hợp lệ (ví dụ: 0912345678)."*
3. **Actor:** Nhập lại số điện thoại chính xác.
- **Resolution:** Quay lại Bước 4 của luồng cơ bản.

### 6.2 Cảnh báo trùng lặp thông tin phụ huynh dùng chung (Shared Guardian Warning)
- **Branch point:** Bước 5 của luồng cơ bản.
1. **System:** Phát hiện số điện thoại phụ huynh trùng với một hồ sơ phụ huynh đã có sẵn trong hệ thống (anh/chị/em cùng gia đình đã từng học).
2. **System:** Hiển thị cảnh báo màu vàng: *"Phụ huynh này đã có trong hệ thống. Hồ sơ sẽ được tự động liên kết mà không tạo trùng lặp."*
3. **Actor:** Xác nhận liên kết hồ sơ phụ huynh.
- **Resolution:** Tiếp tục thực thi Bước 6 của luồng cơ bản theo quy tắc bảo mật `DEC-03` (không để lộ thông tin các học viên khác ngoài phạm vi dữ liệu).

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Bản ghi Học viên mới được tạo thành công, kế thừa trọn vẹn thông tin tư vấn từ Lead.
- Hồ sơ Phụ huynh được tạo mới hoặc liên kết chính xác, sẵn sàng cho bước ghi danh lớp học.

### Minimal guarantee / failure outcome
- Dữ liệu Lead ban đầu giữ nguyên, không có bản ghi học viên nửa vời nào được lưu nếu thao tác bị hủy bỏ.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-03 (Contact Invariants):** Tên và số điện thoại liên hệ là bắt buộc. Số điện thoại được chuẩn hóa sang định dạng E.164 (`+84`). Không tự ý gộp (auto-merge) hồ sơ học viên khi trùng thông tin phụ huynh nhằm tránh làm sai lệch dữ liệu cá nhân.

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Kiểm tra phiên làm việc |
| Extend | Bước 6 | `UC-002: Enroll Class Intake` | Tự động chuyển tiếp sang bước chọn lớp mở và kiểm tra sức chứa ghế |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Chuyển đổi Lead thành Học viên & Hồ sơ phụ huynh | Basic Flow Bước 1, 2, 3, 4 | `../Assets/Prototypes/F07/UC-001/UI-01.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Chuyển đổi Lead thành Học viên](../Assets/Prototypes/F07/UC-001/UI-01.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Guardian Profile** | Bản ghi thông tin cha mẹ hoặc người giám hộ hợp pháp chịu trách nhiệm bảo hộ và liên lạc cho học viên. |
