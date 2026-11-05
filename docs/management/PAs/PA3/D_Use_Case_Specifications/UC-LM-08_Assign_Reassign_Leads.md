# Use-Case Specification: UC-LM-08 — Phân công và chuyển giao phụ trách Lead (Assign & Reassign Leads)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.0 / 2026-11-04 |
| Primary actor | Admissions Manager (Trưởng nhóm tuyển sinh), System Admin (Quản trị viên) |
| Related functional requirements | F02 (Team & Assignment), F03 (Lead Management), DEC-02, DEC-08, G3 (BE-23) |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Chức năng này cho phép Trưởng nhóm tuyển sinh (Manager) hoặc Quản trị viên (Admin) chỉ định mới hoặc chuyển giao quyền phụ trách một hoặc nhiều học viên tiềm năng (leads) cho một tư vấn viên (Counselor) cụ thể trong nhóm. Hệ thống hiển thị trực quan tải công việc (Workload) hiện tại của từng tư vấn viên để hỗ trợ việc phân bổ cân bằng, cập nhật quyền truy cập dữ liệu theo phạm vi phụ trách, kế thừa các công việc/lịch hẹn đang mở, và tự động ghi nhận nhật ký chuyển giao vào dòng thời gian (Activity Timeline) và nhật ký kiểm toán (Audit Log).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - `Admissions Manager` (Trưởng nhóm tuyển sinh): Thực hiện phân công các lead thuộc đội ngũ do mình quản lý cho các tư vấn viên trong cùng team (phạm vi dữ liệu Team - T theo DEC-02).
  - `System Admin` (Quản trị viên): Có toàn quyền phân công và điều chuyển lead giữa các tư vấn viên và các team trên phạm vi toàn tổ chức (Application-wide - A).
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

Người dùng nhấn vào nút **"Phân công" (Assign)** trên dòng của một Lead chưa có người phụ trách, hoặc đánh dấu chọn nhiều Lead rồi nhấn nút **"Phân công hàng loạt" (Bulk Assign)** trên thanh công cụ của màn hình Danh sách Lead.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Truy cập màn hình Danh sách học viên tiềm năng, sử dụng bộ lọc *"Chưa phân công"* (Unassigned) để hiển thị các lead mới tiếp nhận chưa có người chăm sóc.
2. **Actor:** Đánh dấu chọn 3 học viên tiềm năng (ví dụ: *Lê Hoàng Nam, Nguyễn Thảo My, Đặng Minh Khôi*) và nhấn nút **"👤 Phân công (3 lead) ➔"** trên thanh công cụ.
3. **System:** Mở hộp thoại (Modal) *"Phân công phụ trách học viên tiềm năng"*, bao gồm:
   - Thẻ tóm tắt danh sách 3 học viên được chọn kèm khóa học quan tâm.
   - Danh sách các tư vấn viên thuộc Team do Manager quản lý kèm chỉ số tải công việc hiện tại (Workload):
     * *Lê Thị C (8 leads đang xử lý - Tải thấp, được hệ thống gợi ý ưu tiên)*
     * *Trần Văn B (19 leads đang xử lý - Tải cao)*
     * *Hoàng Anh D (13 leads đang xử lý - Tải trung bình)*
   - Ô nhập văn bản *"Ghi chú bàn giao công việc"* (Handover Note).
4. **Actor:** Chọn tư vấn viên tiếp nhận là **Lê Thị C**, nhập ghi chú bàn giao: *"Học viên mới từ chiến dịch Facebook Ads, ưu tiên liên hệ tư vấn lộ trình trước 12h trưa nay."*, và nhấn nút **"Xác nhận phân công ➔"**.
5. **System:** Kiểm tra điều kiện hợp lệ trước khi ghi nhận:
   - Xác thực tư vấn viên *Lê Thị C* vẫn đang ở trạng thái Hoạt động (`active`) và thuộc đúng team quản lý.
   - Xác thực 3 lead được chọn không bị thay đổi trạng thái hoặc bị phân công bởi quản lý khác trong cùng thời điểm.
6. **System:** Khởi tạo một giao dịch cơ sở dữ liệu nguyên tử (Atomic Database Transaction theo DEC-08):
   - Cập nhật trường `owner_id` của 3 bản ghi trong bảng `leads` về ID của *Lê Thị C*, cập nhật `updated_at = NOW()`.
   - Cập nhật quyền sở hữu các công việc tư vấn (`tasks`) và lịch hẹn (`appointments`) đang mở gắn liền với các lead này sang cho *Lê Thị C*.
   - Ghi nhận sự kiện chuyển giao vào bảng `activities` (dòng thời gian của từng lead): *"Được phân công phụ trách bởi Quản lý [Tên Manager] cho Lê Thị C. Ghi chú: Học viên mới từ chiến dịch..."*.
   - Ghi nhận sự kiện kiểm toán vào bảng `audit_logs` (Hành động: `lead:assign`, đối tượng: 3 lead IDs, người nhận: ID của *Lê Thị C*).
   - Hoàn tất giao dịch (Commit Transaction).
7. **System:** Gửi thông báo trong ứng dụng cho tư vấn viên *Lê Thị C* về 3 lead mới được tiếp nhận, hiển thị thông báo thành công: *"Đã phân công thành công 3 học viên tiềm năng cho Lê Thị C"*, đóng hộp thoại và làm mới bảng danh sách Lead với người phụ trách mới.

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
3. **System:** Hiển thị thông báo lỗi bảo mật trên giao diện: *"Bạn chỉ có thẩm quyền phân công lead cho các nhân viên thuộc đội ngũ bạn quản lý"*.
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

- **Branch point:** Bước 3 của Luồng chính (Basic Flow).
1. **Actor:** Chọn chuyển giao một lead đang ở trạng thái `Enrolled` (Đã là học viên chính thức) hoặc `Lost` (Đã đóng do thất bại).
2. **System:** Hiển thị cảnh báo nghiệp vụ: *"Học viên tiềm năng này đã ở trạng thái [Enrolled/Lost]. Việc thay đổi người phụ trách yêu cầu phải có lý do bàn giao bắt buộc"*.
3. **System:** Bắt buộc trường *"Ghi chú bàn giao công việc"* không được để trống (Required field). Nút xác nhận bị khóa cho đến khi người dùng nhập ít nhất 10 ký tự lý do.
4. **Actor:** Nhập lý do (ví dụ: *"Bàn giao chăm sóc tái tuyển sinh theo phân công ban giám đốc"*) và nhấn xác nhận.
- **Resolution:** Hệ thống ghi nhận việc chuyển giao đặc biệt kèm lý do vào Audit Log và tiếp tục Bước 6 của Luồng chính.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Trường `owner_id` của các lead được cập nhật chính xác sang tư vấn viên mới.
- Quyền truy cập dữ liệu của tư vấn viên mới được kích hoạt ngay lập tức (thuộc phạm vi sở hữu O theo DEC-02).
- Toàn bộ công việc đang mở (`pending tasks`) được bàn giao tương ứng cho người phụ trách mới.
- Ghi nhận lịch sử chi tiết vào dòng thời gian (Activity Timeline) của từng lead và bảng nhật ký kiểm toán (`audit_logs`).

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Nếu thao tác thất bại hoặc bị hủy bỏ, quyền phụ trách hiện tại của các lead được giữ nguyên.
- Không có bất kỳ thay đổi nào xảy ra đối với các công việc hay lịch hẹn liên quan.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Bảo toàn lịch sử (DEC-08):** Việc chuyển giao người phụ trách không được xóa bỏ hay thay đổi thông tin các hoạt động, cuộc gọi hoặc lịch hẹn đã hoàn thành trước đó của tư vấn viên cũ.
- **Ràng buộc phân quyền (DEC-02):** Tuyệt đối không cho phép tư vấn viên tự ý gán lại lead của mình cho người khác; quyền chuyển giao chỉ thuộc về Manager và Admin.
- **Thời gian đáp ứng:** Thao tác phân công hàng loạt tối đa 50 leads cùng lúc phải hoàn tất cập nhật trong thời gian dưới 1 giây.

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 5 | `UC-001: Đăng nhập & Xác thực` | Kiểm tra token và quyền Manager/Admin |
| Extend | Bước 6 | `UC-011: Ghi nhận hoạt động & Timeline` | Tự động ghi nhật ký bàn giao vào dòng thời gian |
| Extend | Bước 6 | `UC-004: Xem Audit Log` | Tự động ghi nhận thao tác phân công vào Audit Log |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Editable prototype asset | Prototype source |
|---|---|---|---|---|
| **UI-01** | Danh sách Leads với nút Phân công & Bộ lọc | Basic Flow Bước 1, 2 | `Assets/Prototypes/UC-LM-08/UI-01.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-02** | Hộp thoại Phân công Lead kèm Tải công việc | Basic Flow Bước 3, 4 | `Assets/Prototypes/UC-LM-08/UI-02.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-03** | Thông báo Lỗi / Xung đột trạng thái nhân sự | Alternative Flow 6.1, 6.3 | `Assets/Prototypes/UC-LM-08/UI-03.svg` | Nexus CRM Design System (Figma / Vector) |

### 10.1 UI-01 — Danh sách Leads với nút Phân công & Bộ lọc Chưa phân công (Basic Flow 1–2)
![UI-01 — Danh sách Leads và thao tác chọn phân công hàng loạt](Assets/Prototypes/UC-LM-08/UI-01.svg)

### 10.2 UI-02 — Hộp thoại Phân công phụ trách Lead kèm Tải công việc TVV (Basic Flow 3–4)
![UI-02 — Hộp thoại Phân công Lead kèm thông số tải công việc](Assets/Prototypes/UC-LM-08/UI-02.svg)

### 10.3 UI-03 — Thông báo Lỗi và Xung đột trạng thái phân công (Alternative Flow 6.1 & 6.3)
![UI-03 — Thông báo Lỗi và Xung đột phân công](Assets/Prototypes/UC-LM-08/UI-03.svg)

## 11. Open questions / glossary (optional)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Counselor Workload** | Số lượng học viên tiềm năng đang ở các trạng thái hoạt động (`New`, `Contacted`, `Consulting`, `Trial`) do tư vấn viên đó phụ trách tại thời điểm phân công. Giúp quản lý cân bằng khối lượng công việc. |
| **Explicit Handover (DEC-08)** | Quy tắc chuyển giao tường minh: Mọi sự thay đổi người phụ trách đều phải đi kèm nhật ký bàn giao; người phụ trách cũ mất quyền chỉnh sửa lead sau khi chuyển giao hoàn tất. |
