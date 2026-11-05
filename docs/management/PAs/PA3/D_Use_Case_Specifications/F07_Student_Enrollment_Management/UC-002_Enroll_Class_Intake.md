# Use-Case Specification: UC-002 — Đăng ký Đợt mở lớp & Kiểm tra Sức chứa (Enroll Class Intake & Seat Capacity)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-07: Student & Enrollment Management (F07), FR-05: Course Management (F05) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này mô tả thao tác đăng ký một học viên chính thức vào một đợt mở lớp (Class Intake) cụ thể. Hệ thống hiển thị trực quan sĩ số hiện tại và sức chứa tối đa của từng lớp, thực hiện kiểm tra thời gian thực để ngăn ngừa ghi danh vượt trần sĩ số (`DEC-06`), và thực thi việc phân bổ ghế cùng cập nhật đường ống sang `Enrolled` trong một giao dịch cơ sở dữ liệu nguyên tử (`DEC-05`).

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Chọn lớp học còn chỗ và ghi danh cho học viên thuộc quyền quản lý (`O`).
  - **Admissions Manager (`ACT-02`):** Quản lý sĩ số, phê duyệt hoặc điều chuyển lớp cho học viên trong đội ngũ (`T`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Lưu vết kiểm toán cho giao dịch ghi danh lớp học thành công.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập với phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Học viên đã tồn tại hợp lệ trong hệ thống (`UC-001`).
3. Đợt mở lớp mục tiêu đang ở trạng thái mở đăng ký (`is_active = true`) và còn ghế trống ($\text{occupancy} < \text{capacity}$).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Tư vấn viên hoàn thành bước xác nhận hồ sơ học viên và phụ huynh, chuyển sang bước lựa chọn lớp học và ghi danh.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **System:** Hiển thị hộp thoại **Đăng ký lớp học & Kiểm tra sức chứa (Class Intake Capacity)** [UI-01]. Tải danh sách các đợt mở lớp khả dụng của khóa học quan tâm, bao gồm: Mã lớp, Ngày khai giảng, Lịch học, Giảng viên, Sĩ số hiện tại và Thanh sức chứa (ví dụ: *16/20 chỗ*). Các lớp đã hết chỗ bị làm mờ và khóa chọn [UI-01].
2. **Actor:** Chọn một đợt mở lớp còn chỗ trống phù hợp với thời gian biểu của học viên (ví dụ: lớp `IELTS-INT-K25`) và nhấn **Xác nhận nhập học** [UI-01].
3. **System:** Khởi tạo giao dịch cơ sở dữ liệu nguyên tử (`BEGIN TRANSACTION`) và thực thi chuỗi kiểm tra theo quy tắc `DEC-05` & `DEC-06`:
   - Thực hiện khóa bản ghi lớp học (*Row-level lock*) để chống tranh chấp ghế đồng thời (race condition).
   - Kiểm tra lại sĩ số tức thời: xác nhận $\text{occupancy} < \text{capacity}$.
   - Kiểm tra học viên chưa từng có bản ghi ghi danh đang hoạt động (`ACTIVE`) trong lớp này.
   - Tạo bản ghi mới trong bảng `registrations` với trạng thái `ACTIVE`, tăng số lượng ghế đã chiếm (`occupancy = occupancy + 1`).
   - Cập nhật giai đoạn của Lead thành `Enrolled` và ghi nhận một mốc thành công vào lịch sử đường ống.
   - Ghi nhật ký kiểm toán vào `audit_logs`.
   - `COMMIT TRANSACTION`.
4. **System:** Điều hướng người dùng đến màn hình **Hồ sơ học viên (Student Profile)** [UI-02], hiển thị banner thông báo nhập học thành công kèm chi tiết mã học viên, lớp đăng ký và thông tin phân bổ ghế. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Đợt mở lớp đã hết chỗ (Class Intake Capacity Exceeded)
- **Branch point:** Bước 3 của luồng cơ bản.
1. **System:** Trong lúc người dùng thao tác hoặc do có tranh chấp ghi danh đồng thời, số ghế trống của lớp đã bị chiếm hết ($\text{occupancy} \ge \text{capacity}$).
2. **System:** Rollback giao dịch, từ chối ghi danh, hiển thị hộp thoại cảnh báo **Từ chối nhập học: Lớp đã đủ sĩ số** [UI-03] kèm chi tiết sĩ số 20/20 theo quy tắc `DEC-06`.
3. **Actor:** Nhấn **Chọn lớp học khác**, hệ thống tải lại danh sách các đợt mở lớp khả dụng.
- **Resolution:** Quay lại Bước 1 của luồng cơ bản.

### 6.2 Học viên đã có một ghi danh đang hoạt động trong lớp này (409 Conflict)
- **Branch point:** Bước 3 của luồng cơ bản.
1. **System:** Phát hiện học viên này đã có bản ghi đăng ký trạng thái `ACTIVE` trong cùng đợt mở lớp được chọn.
2. **System:** Hủy bỏ giao dịch, trả về mã lỗi `409 Conflict`, hiển thị hộp thoại cảnh báo **Xung đột trùng lặp đăng ký** [UI-04] nêu rõ mã học viên và lớp học đã đăng ký trước đó.
3. **Actor:** Kiểm tra lại danh sách lớp học của học viên để tránh ghi danh lặp.
- **Resolution:** Kết thúc use case tại điểm lỗi.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Học viên được ghi danh chính thức vào đợt mở lớp với trạng thái `ACTIVE`.
- Sĩ số lớp học (`occupancy`) tăng chính xác 1 đơn vị, không vượt quá sức chứa tối đa.
- Trạng thái Lead chuyển sang `Enrolled` vĩnh viễn (mốc terminal không hoàn nguyên theo `DEC-04`).

### Minimal guarantee / failure outcome
- Nếu có lỗi xảy ra, toàn bộ giao dịch được Rollback 100%. Sĩ số lớp học không bị tăng ảo và trạng thái Lead giữ nguyên.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-05 & DEC-06 (Integrity & Capacity Invariants):** Mọi thao tác ghi danh phải nằm trong một transaction duy nhất. Nghiêm cấm ghi danh vượt quá sức chứa (`occupancy <= capacity`). Hệ thống không xử lý cổng thanh toán tài chính (Out of Scope).

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Convert Lead to Student & Guardian Linkage` | Kế thừa hồ sơ học viên đã được tạo |
| Extend | Bước 3 | `UC-003: Cancel Class Registration` | Cho phép Quản lý/Admin thực hiện hủy ghi danh khi có yêu cầu hoàn trả |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Đăng ký lớp học & Kiểm tra sức chứa (Intake Selection) | Basic Flow Bước 1, 2 | `../Assets/Prototypes/F07/UC-002/UI-01.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-02** | Màn hình Hồ sơ học viên & Lịch sử ghi danh thành công | Basic Flow Bước 4 | `../Assets/Prototypes/F07/UC-002/UI-02.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-03** | Hộp thoại Từ chối nhập học do lớp đã đủ sĩ số (DEC-06) | Alternative Flow 6.1 | `../Assets/Prototypes/F07/UC-002/UI-03.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-04** | Hộp thoại Cảnh báo trùng lặp đăng ký lớp học (409 Conflict) | Alternative Flow 6.2 | `../Assets/Prototypes/F07/UC-002/UI-04.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Đăng ký lớp học & Kiểm tra sức chứa](../Assets/Prototypes/F07/UC-002/UI-01.svg)

![UI-02 — Màn hình Hồ sơ học viên & Lịch sử ghi danh thành công](../Assets/Prototypes/F07/UC-002/UI-02.svg)

![UI-03 — Hộp thoại Từ chối nhập học do lớp đã đủ sĩ số](../Assets/Prototypes/F07/UC-002/UI-03.svg)

![UI-04 — Hộp thoại Cảnh báo trùng lặp đăng ký lớp học](../Assets/Prototypes/F07/UC-002/UI-04.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Seat Allocation** | Việc phân bổ cố định một chỗ ngồi trong lớp học cho học viên đã hoàn tất thủ tục nhập học. |
