# Use-Case Specification: UC-007 — Quản lý Học viên & Đăng ký Nhập học (Student & Enrollment Management)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`), System Admin (`ACT-03`) |
| Related functional requirements | FR-07: Student & Enrollment Management (F07), FR-05: Course Management (F05) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này mô tả quy trình chuyển đổi một khách hàng tiềm năng đủ điều kiện (lead ở giai đoạn tư vấn hoặc sau khi có kết quả kiểm tra/học thử đạt yêu cầu) thành một bản ghi Học viên chính thức (Student Record), liên kết thông tin Người bảo hộ (Guardian Profile), và ghi danh vào một đợt mở lớp (Class Intake) cụ thể. Toàn bộ quá trình tạo học viên, cấp mã định danh, phân bổ ghế theo sức chứa lớp học và cập nhật trạng thái đường ống tuyển sinh sang `Enrolled` được thực thi trong một giao dịch nguyên tử (Atomic Database Transaction) duy nhất theo các quyết định kỹ thuật `DEC-05` và `DEC-06`.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:**
  - **Admissions Counselor (`ACT-01`):** Thực hiện chuyển đổi lead do mình phụ trách (`O`) sang học viên và ghi danh vào lớp mở phù hợp.
  - **Admissions Manager (`ACT-02`):** Thực hiện nhập học cho các lead thuộc đội ngũ (`T`), phê duyệt điều chỉnh hoặc hủy ghi danh lớp học có lý do bắt buộc.
  - **System Admin (`ACT-03`):** Toàn quyền quản trị học viên và ghi danh trên toàn tổ chức (`A`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Tự động lưu vết kiểm toán cho giao dịch nhập học và mọi thao tác hủy đăng ký lớp.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập vào hệ thống với token phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Lead mục tiêu đang ở trạng thái hợp lệ để nhập học (chưa từng được chuyển đổi thành học viên trước đó, không ở trạng thái đóng `Lost`).
3. Đợt mở lớp (Class Intake) mục tiêu đang ở trạng thái công khai (`is_active = true`) và còn ghế trống khả dụng ($\text{occupancy} < \text{capacity}$).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Khách hàng tiềm năng đồng ý nhập học, hoàn tất thủ tục đăng ký lớp, và Tư vấn viên nhấn nút **Tiến hành Nhập học (Enroll Student)** trên thanh công cụ chi tiết Lead.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Phân đoạn 1: Chuyển đổi Lead thành Hồ sơ học viên & Liên kết Người bảo hộ
1. **Actor:** Tư vấn viên nhấn nút **Tiến hành Nhập học (Enroll Student)** từ màn hình Chi tiết Lead.
2. **System:** Hệ thống kiểm tra quyền truy cập và hiển thị hộp thoại **Chuyển đổi Lead thành Học viên & Hồ sơ phụ huynh** [UI-01]. Tự động điền trước các thông tin đã thu thập từ quá trình tư vấn (Họ tên, SĐT chuẩn hóa `+84`, Email, Ngày sinh).
3. **Actor:** Rà soát thông tin học viên, bổ sung các trường còn thiếu và nhập thông tin Người bảo hộ / Phụ huynh (Họ tên, Mối quan hệ: Bố/Mẹ/Người giám hộ, SĐT liên hệ) [UI-01].
4. **Actor:** Nhấn nút **Tiếp tục: Chọn lớp** [UI-01].

### Phân đoạn 2: Lựa chọn Đợt mở lớp & Kiểm tra Sức chứa
5. **System:** Kiểm tra thông tin đầu vào, tra cứu danh sách các đợt mở lớp (Class Intakes) đang hoạt động của chương trình học quan tâm và hiển thị hộp thoại **Đăng ký lớp học & Kiểm tra sức chứa** [UI-02]. Với mỗi lớp, hệ thống hiển thị rõ ràng: Tên lớp, Ngày khai giảng, Lịch học, Giảng viên, Sĩ số hiện tại và Sức chứa tối đa (ví dụ: *16/20 chỗ* kèm thanh tiến độ). Các lớp đã đủ chỗ sẽ bị khóa lựa chọn.
6. **Actor:** Chọn một đợt mở lớp còn chỗ trống phù hợp với thời gian biểu của học viên và nhấn **Xác nhận nhập học** [UI-02].

### Phân đoạn 3: Thực thi Giao dịch Nguyên tử (Atomic Enrollment Transaction)
7. **System:** Hệ thống khởi tạo một giao dịch cơ sở dữ liệu duy nhất (`BEGIN TRANSACTION`) và thực thi chuỗi thao tác theo quy tắc `DEC-05` & `DEC-06`:
   - *Khóa bi quan (Row-level lock)* trên bản ghi lớp học mục tiêu để phòng chống tranh chấp chỗ (race condition).
   - Kiểm tra lại sĩ số tức thời: xác nhận $\text{occupancy} < \text{capacity}$.
   - Tạo mới bản ghi Học viên trong bảng `students` (cấp mã sinh viên duy nhất `STU-YYYY-XXXX`).
   - Tạo hoặc liên kết bản ghi Người bảo hộ trong bảng `guardians`.
   - Tạo bản ghi đăng ký lớp học mới trong bảng `registrations` với trạng thái `ACTIVE`, tăng số lượng ghế đã chiếm (`occupancy = occupancy + 1`).
   - Cập nhật giai đoạn của Lead thành `Enrolled` và ghi một mốc sự kiện thành công vào lịch sử đường ống.
   - Ghi nhật ký kiểm toán vào `audit_logs`.
   - `COMMIT TRANSACTION`.
8. **System:** Điều hướng người dùng đến màn hình **Hồ sơ học viên (Student Profile)** [UI-03], hiển thị banner thông báo nhập học thành công kèm chi tiết mã học viên, lớp đăng ký và thông tin phân bổ ghế. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Đợt mở lớp đã đầy sĩ số (Class Intake Capacity Exceeded)
- **Branch point:** Bước 7 của luồng cơ bản.
1. **System:** Trong lúc người dùng thao tác hoặc do có tranh chấp đồng thời từ tư vấn viên khác, số ghế trống của lớp đã bị chiếm hết ($\text{occupancy} \ge \text{capacity}$).
2. **System:** Rollback giao dịch, từ chối ghi danh, hiển thị hộp thoại cảnh báo **Từ chối nhập học: Lớp đã đủ sĩ số** [UI-04] kèm thông báo chi tiết sĩ số 20/20.
3. **Actor:** Nhấn **Chọn lớp học khác**, hệ thống tải lại danh sách các đợt mở lớp khả dụng.
- **Resolution:** Quay lại Bước 5 của luồng cơ bản.

### 6.2 Học viên đã có một ghi danh đang hoạt động trong lớp này (409 Conflict)
- **Branch point:** Bước 7 của luồng cơ bản.
1. **System:** Phát hiện học viên này đã có một bản ghi đăng ký trạng thái `ACTIVE` trong cùng đợt mở lớp được chọn.
2. **System:** Hủy bỏ giao dịch, trả về mã lỗi `409 Conflict`, hiển thị hộp thoại **Xung đột trùng lặp đăng ký** [UI-05] nêu rõ mã học viên và lớp học đã đăng ký trước đó.
3. **Actor:** Kiểm tra lại hồ sơ học viên để tránh thao tác trùng lặp.
- **Resolution:** Kết thúc use case tại điểm lỗi.

### 6.3 Hủy ghi danh lớp học có lý do bắt buộc (Registration Cancellation by Manager/Admin)
- **Branch point:** Khi Quản lý hoặc Admin xem danh sách ghi danh của học viên và học viên yêu cầu rút hồ sơ hoặc đổi lớp.
1. **Actor:** Quản lý hoặc Admin nhấn nút **Hủy ghi danh** tại thẻ lớp học của học viên.
2. **System:** Hiển thị hộp thoại **Hủy ghi danh lớp học** [UI-06].
3. **Actor:** Nhập Lý do hủy ghi danh bắt buộc (ví dụ: *"Trùng lịch học chính khóa tại trường THPT"*) và ghi chú giải trình bổ sung [UI-06].
4. **System:** Thực thi giao dịch hủy ghi danh theo quy tắc `DEC-06`:
   - Chuyển trạng thái bản ghi đăng ký thành `CANCELLED`.
   - Giảm sĩ số chiếm dụng của lớp đi 1 (`occupancy = occupancy - 1`), giải phóng 1 ghế trống trả lại cho đợt mở lớp.
   - Lưu lý do hủy và danh tính người duyệt vào lịch sử kiểm toán.
   - *Lưu ý:* Việc hủy đăng ký lớp học không làm đảo ngược giai đoạn của Lead về các bước trước (trạng thái `Enrolled` là mốc không hoàn nguyên theo `DEC-04`).
- **Resolution:** Kết thúc luồng thay thế thành công.

### 6.4 Tư vấn viên cố gắng thực hiện hủy ghi danh (403 Forbidden)
- **Branch point:** Khi Tư vấn viên (`ACT-01`) cố gắng gọi API hủy ghi danh.
1. **System:** Phát hiện vai trò của người dùng là `Counselor` (Tư vấn viên không có quyền hủy đăng ký lớp theo ma trận phân quyền `DEC-02`).
2. **System:** Từ chối thao tác, trả về mã lỗi `403 Forbidden` kèm thông báo: *"Chỉ Quản lý tuyển sinh hoặc Quản trị viên mới có quyền hủy ghi danh lớp học."*
- **Resolution:** Kết thúc use case tại điểm lỗi.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Bản ghi Học viên mới (`students`) được khởi tạo hợp lệ, bảo toàn toàn bộ dữ liệu lịch sử từ Lead ban đầu.
- Bản ghi Người bảo hộ (`guardians`) được liên kết chính xác, tuân thủ nguyên tắc không để lộ thông tin các học viên khác có chung người giám hộ ngoài phạm vi phân quyền (`DEC-03`).
- Sĩ số lớp học được tăng chính xác 1 đơn vị, không bao giờ vượt quá sức chứa tối đa đã định.
- Đường ống tuyển sinh của Lead chuyển sang `Enrolled` vĩnh viễn.

### Minimal guarantee / failure outcome
- Nếu có bất kỳ lỗi nào xảy ra ở bất kỳ bước nào trong giao dịch (lỗi sức chứa, lỗi trùng lặp, lỗi kết nối cơ sở dữ liệu), toàn bộ giao dịch được Rollback 100%. Không có học viên rác hay ghế ảo nào bị chiếm dụng.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-05 (Enrollment Transaction Integrity):** Mọi thao tác tạo học viên, đăng ký lớp, cập nhật đường ống và ghi log phải nằm trong một giao dịch đơn nhất để tránh rủi ro mất đồng bộ dữ liệu.
- **DEC-06 (Seat Capacity & Occupancy Invariant):** Sức chứa lớp học là bất biến cứng. Tuyệt đối không cho phép ghi danh vượt quá số ghế (`occupancy <= capacity`), trừ khi Quản lý có thao tác cấu hình tăng sức chứa lớp học trước đó.
- **Không xử lý thanh toán tài chính:** Hệ thống Nexus CRM quản lý thủ tục nhập học và ghi danh lớp học, không xử lý giao dịch cổng thanh toán hoặc hóa đơn điện tử (được xác định là Out of Scope).

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Kiểm tra phiên làm việc và quyền hạn nhân sự |
| Include | Bước 5, 7 | `UC-004: Course Catalog & Class Intake Management` | Tra cứu thông tin lớp mở và kiểm tra sức chứa tối đa |
| Include | Bước 7 | `UC-008: Manage Admission Pipeline` | Tự động cập nhật đường ống tuyển sinh sang giai đoạn `Enrolled` |
| Extend | Bước 7 | `UC-014: View System Audit Trail` | Ghi nhận sự kiện chuyển đổi học viên và đăng ký lớp vào Audit Log |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Chuyển đổi Lead thành Học viên & Hồ sơ phụ huynh | Basic Flow Bước 1, 2, 3, 4 | `../Assets/Prototypes/UC-007/UI-01.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-02** | Hộp thoại Đăng ký lớp học & Kiểm tra sức chứa (Intake Selection) | Basic Flow Bước 5, 6 | `../Assets/Prototypes/UC-007/UI-02.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-03** | Màn hình Hồ sơ học viên & Lịch sử ghi danh thành công | Basic Flow Bước 7, 8 | `../Assets/Prototypes/UC-007/UI-03.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-04** | Hộp thoại Từ chối nhập học do lớp đã đủ sĩ số (DEC-06) | Alternative Flow 6.1 | `../Assets/Prototypes/UC-007/UI-04.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-05** | Hộp thoại Cảnh báo trùng lặp đăng ký lớp học (409 Conflict) | Alternative Flow 6.2 | `../Assets/Prototypes/UC-007/UI-05.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-06** | Hộp thoại Hủy ghi danh lớp học kèm lý do bắt buộc | Alternative Flow 6.3 | `../Assets/Prototypes/UC-007/UI-06.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Chuyển đổi Lead thành Học viên](../Assets/Prototypes/UC-007/UI-01.svg)

![UI-02 — Hộp thoại Đăng ký lớp học & Kiểm tra sức chứa](../Assets/Prototypes/UC-007/UI-02.svg)

![UI-03 — Màn hình Hồ sơ học viên & Lịch sử ghi danh thành công](../Assets/Prototypes/UC-007/UI-03.svg)

![UI-04 — Hộp thoại Từ chối nhập học do lớp đã đủ sĩ số](../Assets/Prototypes/UC-007/UI-04.svg)

![UI-05 — Hộp thoại Cảnh báo trùng lặp đăng ký lớp học](../Assets/Prototypes/UC-007/UI-05.svg)

![UI-06 — Hộp thoại Hủy ghi danh lớp học kèm lý do bắt buộc](../Assets/Prototypes/UC-007/UI-06.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Class Intake Capacity** | Số lượng học viên tối đa được phép đăng ký vào một đợt mở lớp cụ thể. Khi số ghế thực tế (`occupancy`) bằng `capacity`, hệ thống tự động khóa đăng ký theo `DEC-06`. |
| **Guardian Linkage** | Liên kết giữa hồ sơ học viên và phụ huynh. Đảm bảo nhân sự không có quyền truy cập học viên khác có chung thông tin phụ huynh nếu không cùng phạm vi dữ liệu (`DEC-03`). |
