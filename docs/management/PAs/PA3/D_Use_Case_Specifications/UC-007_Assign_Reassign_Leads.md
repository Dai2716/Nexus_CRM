# Use-Case Specification: UC-007 — Phân công và chuyển giao phụ trách Lead (Assign & Reassign Leads)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-04 (Updated per Leader Review) |
| Primary actor | Admissions Manager (Trưởng nhóm tuyển sinh), System Admin (Quản trị viên) |
| Related functional requirements | F02 (Team & Assignment), F03 (Lead Management), DEC-02, DEC-08, G3 (BE-23) |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Chức năng này cho phép Trưởng nhóm tuyển sinh (Manager) hoặc Quản trị viên (Admin) thực hiện: (1) Phân công chỉ định người phụ trách ban đầu cho các học viên tiềm năng (leads) mới chưa có chủ sở hữu, hoặc (2) Chuyển giao quyền phụ trách giữa các tư vấn viên (Counselor) đối với các lead đang được chăm sóc. Hệ thống hiển thị trực quan tải công việc (Workload) hiện tại của từng tư vấn viên, cho phép Admin điều chuyển lead giữa các Đội ngũ (Teams), kế thừa toàn bộ công việc và lịch hẹn liên quan theo nguyên tắc giao dịch nguyên tử (Atomic Transaction Rollback), đồng thời ghi nhận lịch sử bàn giao vào Activity Timeline và Audit Log.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - `Admissions Manager` (Trưởng nhóm tuyển sinh): Thực hiện phân công và chuyển giao các lead thuộc đội ngũ do mình quản lý cho các tư vấn viên trong cùng team (phạm vi dữ liệu Team - T theo DEC-02).
  - `System Admin` (Quản trị viên): Có toàn quyền phân công và điều chuyển lead giữa các tư vấn viên thuộc các Team khác nhau trên quy mô toàn tổ chức (Application-wide - A).
- **Supporting actors / external systems:** 
  - Internal Notification Service (Dịch vụ thông báo nội bộ cho tư vấn viên tiếp nhận).
  - Activity & Audit Subsystem (Hệ thống ghi nhận sự kiện chuyển giao).

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Người dùng đã đăng nhập vào hệ thống với vai trò `Manager` hoặc `Admin` (Vai trò `Counselor` không có quyền gán hay đổi người phụ trách lead theo DEC-02).
2. Các lead được chọn phải nằm trong phạm vi quản lý của Manager (thuộc cùng team) hoặc thuộc tổ chức hiện tại của Admin.
3. Đội ngũ có ít nhất một tài khoản tư vấn viên đang ở trạng thái hoạt động (`status = active`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Tình huống 1 (Phân công mới):** Người dùng lọc danh sách các Lead chưa có người phụ trách (`Chưa phân công`), chọn một hoặc nhiều lead và nhấn nút **"Phân công" (Assign)**.
- **Tình huống 2 (Chuyển giao lại):** Người dùng xem danh sách lead đang phụ trách hoặc mở trang chi tiết của một Lead cụ thể và nhấn nút **"Chuyển giao phụ trách" (Reassign)**.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Truy cập màn hình Danh sách học viên tiềm năng (Leads List).
   - *Trường hợp A (Phân công lead mới):* Người dùng sử dụng bộ lọc *"Chưa phân công"* (Unassigned) để hiển thị các lead mới nhận.
   - *Trường hợp B (Chuyển giao lead đang chăm sóc):* Người dùng tìm kiếm hoặc lọc các lead đang do một tư vấn viên cụ thể phụ trách để điều chuyển khối lượng công việc.
2. **Actor:** Đánh dấu chọn một hoặc nhiều học viên tiềm năng cần thao tác (ví dụ: chọn *Lê Hoàng Nam, Nguyễn Thảo My, Đặng Minh Khôi*) và nhấn nút **"👤 Phân công (3 lead) ➔"** trên thanh công cụ.
3. **System:** Mở hộp thoại (Modal) *"Phân công phụ trách học viên tiềm năng"*, bao gồm:
   - Thẻ tóm tắt danh sách các học viên được chọn kèm người phụ trách hiện tại (hoặc nhãn `Chưa phân công`).
   - *(Đối với Quản trị viên - Admin):* Hiển thị thêm danh sách thả xuống chọn **Đội ngũ tiếp nhận (Destination Team)** để điều chuyển liên cơ sở/liên team (xem `UI-06`).
   - Danh sách các tư vấn viên thuộc Team quản lý kèm chỉ số tải công việc hiện tại (Workload indicator):
     * *Lê Thị C (8 leads đang xử lý - Tải thấp, được hệ thống gợi ý ưu tiên)*
     * *Trần Văn B (19 leads đang xử lý - Tải cao)*
     * *Hoàng Anh D (13 leads đang xử lý - Tải trung bình)*
   - Ô nhập văn bản *"Ghi chú bàn giao công việc"* (Handover Note).
4. **Actor:** Chọn tư vấn viên tiếp nhận là **Lê Thị C**, nhập ghi chú bàn giao: *"Học viên mới từ chiến dịch Facebook Ads, ưu tiên liên hệ tư vấn lộ trình trước 12h trưa nay."*, và nhấn nút **"Xác nhận phân công ➔"**.
5. **System:** Kiểm tra các điều kiện toàn vẹn trước khi cập nhật:
   - Xác thực tư vấn viên tiếp nhận (*Lê Thị C*) vẫn đang ở trạng thái Hoạt động (`active`) và thuộc đúng phạm vi quản lý.
   - Xác thực các lead được chọn không bị thay đổi trạng thái hoặc bị phân công bởi quản lý khác trong cùng thời điểm.
6. **System:** Thực thi **Giao dịch nguyên tử duy nhất (Single Atomic Transaction theo DEC-08)**:
   - Cập nhật trường `owner_id` của các lead về ID của *Lê Thị C*, cập nhật `updated_at = NOW()`.
   - Cập nhật người chịu trách nhiệm cho toàn bộ các công việc (`tasks`) và lịch hẹn (`appointments`) đang mở gắn liền với các lead này sang cho *Lê Thị C*.
   - **Quy tắc an toàn giao dịch:** Nếu xảy ra bất kỳ lỗi nào khi cập nhật các công việc hoặc lịch hẹn liên quan, toàn bộ giao dịch sẽ bị **ROLLBACK $100\%$**, không có bất kỳ bản ghi nào bị thay đổi dở dang.
   - Ghi nhận sự kiện chuyển giao vào bảng `activities` (dòng thời gian của từng lead): *"Được chuyển giao phụ trách cho Lê Thị C bởi Quản lý [Tên Manager]. Ghi chú: ..."*.
   - Ghi nhận sự kiện kiểm toán vào bảng `audit_logs` (Hành động: `lead:assign` hoặc `lead:reassign`).
   - Hoàn tất giao dịch (Commit Transaction).
7. **System:** Gửi thông báo trong ứng dụng cho tư vấn viên *Lê Thị C*, hiển thị thông báo thành công: *"Đã phân công thành công 3 học viên tiềm năng cho Lê Thị C"*, đóng hộp thoại và làm mới bảng danh sách Lead với người phụ trách mới.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Tư vấn viên được chọn đã bị vô hiệu hóa hoặc chuyển đội ngũ (Inactive / Moved Counselor Selected)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 5 của Luồng chính (Basic Flow).
1. **System:** Tại thời điểm bấm xác nhận, hệ thống kiểm tra thấy tài khoản của tư vấn viên được chọn (*Lê Thị C*) vừa bị Quản trị viên vô hiệu hóa (`status = inactive`) hoặc đã bị chuyển sang một team khác.
2. **System:** Chặn thao tác lưu dữ liệu, chuyển modal sang trạng thái cảnh báo màu đỏ: *"Lỗi phân công: Nhân viên tiếp nhận không còn khả dụng (Tài khoản Lê Thị C vừa bị vô hiệu hóa hoặc chuyển nhóm)"*.
- **Resolution:** Người dùng chọn một tư vấn viên khác còn hoạt động trong danh sách để tiếp tục, hoặc nhấn *"Đóng"* để hủy thao tác.

### 6.2 Quản lý cố tình phân công Lead cho nhân sự ngoài Team (Out-of-Scope Assignment Attempt)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 5 của Luồng chính (Basic Flow).
1. **Actor:** Phía client gửi yêu cầu gán `owner_id` của một tư vấn viên thuộc Team khác mà Manager hiện tại không có quyền quản lý (vi phạm quy tắc bảo mật DEC-02: Quyền Manager chỉ áp dụng trong phạm vi Team T).
2. **System:** Middleware phân quyền của Backend phát hiện hành vi vượt quyền, lập tức từ chối và phản hồi mã lỗi `403 Forbidden`.
3. **System:** Hiển thị màn hình từ chối truy cập: *"Thao tác bị chặn bởi chính sách phân quyền (RBAC - DEC-02): Bạn chỉ có thẩm quyền phân công lead cho các nhân viên thuộc đội ngũ bạn quản lý"* (xem `UI-05`).
- **Resolution:** Giao dịch bị hủy bỏ, hệ thống ghi nhận cảnh báo truy cập trái phép vào nhật ký hệ thống.

### 6.3 Xung đột chuyển giao đồng thời (Concurrent Reassignment Conflict - 409 Conflict)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 5 của Luồng chính (Basic Flow).
1. **System:** Trong lúc hộp thoại đang mở, một Quản trị viên hoặc Quản lý khác đã thực hiện phân công học viên *Lê Hoàng Nam* cho một người khác (dữ liệu `updated_at` trong cơ sở dữ liệu đã thay đổi).
2. **System:** Phát hiện xung đột dữ liệu phiên bản (Stale State / Optimistic Lock failure), từ chối cập nhật để tránh ghi đè sai lệch dữ liệu.
3. **System:** Hiển thị thông báo cảnh báo màu vàng: *"⚠️ Phát hiện xung đột phiên làm việc: Lead Lê Hoàng Nam vừa được phân công cho người khác bởi Quản lý khác. Dữ liệu sẽ được làm mới tự động"*.
- **Resolution:** Người dùng nhấn nút *"🔄 Tải lại dữ liệu mới"*, hệ thống đóng modal và cập nhật danh sách với trạng thái mới nhất.

### 6.4 Chuyển giao Lead đã hoàn tất nhập học hoặc đã đóng thất bại (Reassigning Enrolled or Lost Lead)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 2 của Luồng chính (Basic Flow).
1. **Actor:** Tại danh sách học viên hoặc trang chi tiết Lead, người dùng chọn chuyển giao một lead đang ở trạng thái `Enrolled` (Đã là học viên chính thức) hoặc `Lost` (Đã đóng do thất bại).
2. **System:** Mở hộp thoại *"Chuyển giao Lead đặc biệt (Đã Nhập học / Đã Thất bại)"* (xem `UI-04`), hiển thị biểu ngữ cảnh báo quy trình nghiệp vụ theo DEC-04 & DEC-08.
3. **System:** Bắt buộc trường *"Lý do chuyển giao trách nhiệm chăm sóc"* phải được điền và có độ dài tối thiểu 10 ký tự (Required field). Nút xác nhận bị khóa nếu chưa nhập đủ lý do.
4. **Actor:** Nhập lý do (ví dụ: *"Học viên đã nhập học nhưng tư vấn viên Nguyễn Văn An chuyển công tác sang cơ sở khác. Bàn giao lại cho Lê Thị C tiếp tục chăm sóc dịch vụ sau nhập học."*) và nhấn xác nhận.
- **Resolution:** Hệ thống ghi nhận việc chuyển giao đặc biệt kèm lý do vào Audit Log và tiếp tục Bước 5 của Luồng chính.

### 6.5 Không thể chuyển giao một công việc hoặc lịch hẹn liên quan (Child Task / Appointment Transfer Failure)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 6 của Luồng chính (Basic Flow).
1. **System:** Trong quá trình cập nhật các công việc (`tasks`) hoặc lịch hẹn (`appointments`) liên kết với Lead, một bản ghi bị khóa do tiến trình khác đang xử lý hoặc vi phạm ràng buộc toàn vẹn cơ sở dữ liệu.
2. **System:** Lập tức thực hiện **ROLLBACK toàn bộ giao dịch**:
   - Khôi phục `owner_id` của Lead về trạng thái cũ.
   - Hủy bỏ việc thay đổi người phụ trách của mọi task và appointment liên quan.
3. **System:** Hiển thị thông báo lỗi: *"Không thể hoàn tất chuyển giao do lỗi cập nhật công việc đính kèm. Toàn bộ thay đổi đã được hủy bỏ an toàn để bảo vệ tính nhất quán dữ liệu"*.
- **Resolution:** Người dùng kiểm tra lại các công việc đang mở của Lead hoặc thử lại thao tác sau.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Trường `owner_id` của các lead được cập nhật chính xác sang tư vấn viên mới.
- Quyền truy cập dữ liệu của tư vấn viên mới được kích hoạt ngay lập tức (thuộc phạm vi sở hữu O theo DEC-02).
- Toàn bộ công việc đang mở (`pending tasks`) và lịch hẹn được bàn giao tương ứng cho người phụ trách mới.
- Ghi nhận lịch sử chi tiết vào dòng thời gian (Activity Timeline) của từng lead và bảng nhật ký kiểm toán (`audit_logs`).

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Nếu thao tác thất bại ở bất kỳ khâu nào (kể cả khâu cập nhật task/lịch hẹn con), toàn bộ giao dịch bị Rollback $100\%$: Quyền phụ trách và các tác vụ liên quan của Lead được giữ nguyên trạng thái cũ.
- Dữ liệu hoàn toàn không bị phân mảnh hay bất nhất (Zero partial updates).

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Bảo toàn lịch sử (DEC-08):** Việc chuyển giao người phụ trách không được xóa bỏ hay thay đổi thông tin các hoạt động, cuộc gọi hoặc lịch hẹn đã hoàn thành trước đó của tư vấn viên cũ.
- **Ràng buộc phân quyền (DEC-02):** Tuyệt đối không cho phép tư vấn viên tự ý gán lại lead của mình cho người khác; quyền chuyển giao chỉ thuộc về Manager (trong team) và Admin (toàn tổ chức).
- **Tính nguyên tử:** Thao tác phân công và bàn giao công việc con bắt buộc nằm trong cùng một Database Transaction.

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 5 | `UC-001: Đăng nhập & Xác thực` | Kiểm tra token và quyền Manager/Admin |
| Extend | Bước 6 | `UC-011: Ghi nhận hoạt động & Timeline` | Tự động ghi nhật ký bàn giao vào dòng thời gian |
| Extend | Bước 6 | `UC-004: Xem Audit Log` | Tự động ghi nhận thao tác phân công vào Audit Log |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Bộ ảnh Prototype bao phủ đầy đủ toàn bộ Luồng chính và tất cả các Luồng thay thế/ngoại lệ (6.1 – 6.5) cũng như phân quyền Admin theo đúng yêu cầu phản biện của nhóm trưởng.

| Screen ID | Screen name | Flow step(s) / branch | Screenshot path | Prototype source |
|---|---|---|---|---|
| **UI-01** | Danh sách Leads với nút Phân công & Bộ lọc | Basic Flow Bước 1, 2 | `../Assets/Prototypes/UC-007/UI-01.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-02** | Hộp thoại Phân công Lead kèm Tải công việc TVV | Basic Flow Bước 3, 4 | `../Assets/Prototypes/UC-007/UI-02.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-03** | Thông báo Lỗi Nhân sự vô hiệu hóa & Xung đột đồng thời | Alternative Flow 6.1, 6.3 | `../Assets/Prototypes/UC-007/UI-03.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-04** | Hộp thoại Chuyển giao Lead Enrolled / Lost bắt buộc lý do | Alternative Flow 6.4 | `../Assets/Prototypes/UC-007/UI-04.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-05** | Thông báo Lỗi phân quyền 403 Forbidden ngoài team | Alternative Flow 6.2 | `../Assets/Prototypes/UC-007/UI-05.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-06** | Giao diện Admin điều chuyển Lead liên Đội ngũ (Team) | Basic Flow Bước 3 (Admin) | `../Assets/Prototypes/UC-007/UI-06.svg` | Nexus CRM Design System (Figma / Vector) |

### 10.1 UI-01 — Danh sách Leads với nút Phân công & Bộ lọc Chưa phân công (Basic Flow 1–2)
![UI-01 — Danh sách Leads và thao tác chọn phân công hàng loạt](../Assets/Prototypes/UC-007/UI-01.svg)

### 10.2 UI-02 — Hộp thoại Phân công phụ trách Lead kèm Tải công việc TVV (Basic Flow 3–4)
![UI-02 — Hộp thoại Phân công Lead kèm thông số tải công việc](../Assets/Prototypes/UC-007/UI-02.svg)

### 10.3 UI-03 — Thông báo Lỗi Nhân sự vô hiệu hóa và Xung đột phân công (Alternative Flow 6.1 & 6.3)
![UI-03 — Thông báo Lỗi và Xung đột phân công](../Assets/Prototypes/UC-007/UI-03.svg)

### 10.4 UI-04 — Hộp thoại Chuyển giao Lead Enrolled / Lost với trường Lý do bắt buộc (Alternative Flow 6.4)
![UI-04 — Chuyển giao Lead Enrolled hoặc Lost bắt buộc nhập lý do](../Assets/Prototypes/UC-007/UI-04.svg)

### 10.5 UI-05 — Thông báo Lỗi phân quyền 403 Forbidden ngoài phạm vi Team (Alternative Flow 6.2)
![UI-05 — Từ chối truy cập do vượt quyền ngoài team](../Assets/Prototypes/UC-007/UI-05.svg)

### 10.6 UI-06 — Giao diện Quản trị viên (Admin) điều chuyển Lead liên Đội ngũ (Admin Reassignment)
![UI-06 — Giao diện Admin điều chuyển Lead liên team](../Assets/Prototypes/UC-007/UI-06.svg)

## 11. Open questions / glossary (optional)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Counselor Workload** | Số lượng học viên tiềm năng đang ở các trạng thái hoạt động (`New`, `Contacted`, `Consulting`, `Trial`) do tư vấn viên đó phụ trách tại thời điểm phân công. Giúp quản lý cân bằng khối lượng công việc. |
| **Explicit Handover (DEC-08)** | Quy tắc chuyển giao tường minh: Mọi sự thay đổi người phụ trách đều phải đi kèm nhật ký bàn giao; người phụ trách cũ mất quyền chỉnh sửa lead sau khi chuyển giao hoàn tất. |
| **Atomic Handover Rollback** | Cơ chế đảm bảo an toàn giao dịch: Phân công lead và bàn giao toàn bộ task/lịch hẹn liên quan phải cùng thành công. Nếu một tác vụ con gặp lỗi, toàn bộ thao tác được khôi phục nguyên trạng. |
