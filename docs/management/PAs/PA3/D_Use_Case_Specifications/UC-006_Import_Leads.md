# Use-Case Specification: UC-006 — Nhập danh sách Lead từ file CSV/Excel (Import Leads via CSV/Excel)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-04 (Updated per Leader Review) |
| Primary actor | Admissions Manager (Trưởng nhóm tuyển sinh), System Admin (Quản trị viên) |
| Related functional requirements | F03 (Lead Management), DEC-03, DEC-07, G3 (BE-36–38) |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Chức năng này cho phép Trưởng nhóm tuyển sinh (Manager) hoặc Quản trị viên (Admin) nhập hàng loạt hồ sơ học viên tiềm năng (leads) vào hệ thống thông qua tệp tin văn bản định dạng CSV hoặc bảng tính Microsoft Excel (`.xlsx`). Hệ thống cung cấp cơ chế tự động phân tích và đối soát cột dữ liệu (Column Mapping), kiểm tra tính hợp lệ cú pháp theo từng loại cột, phát hiện công thức ô tính không được hỗ trợ, cảnh báo các bản ghi trùng lặp với dữ liệu hiện hành, và hiển thị giao diện xem trước (Preview) trước khi thực hiện lưu dữ liệu theo nguyên tắc nguyên tử (All-or-nothing).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - `Admissions Manager` (Trưởng nhóm tuyển sinh): Thực hiện nhập lead cho đội ngũ tư vấn thuộc phạm vi team mình quản lý.
  - `System Admin` (Quản trị viên): Thực hiện nhập lead trên quy mô toàn tổ chức.
- **Supporting actors / external systems:** 
  - Parser Engine (Trình phân tích cú pháp tệp CSV/Excel không đồng bộ).
  - Database Audit Subsystem (Hệ thống ghi nhận nhật ký kiểm toán giao dịch).

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Người dùng đã đăng nhập thành công vào hệ thống và có vai trò hợp lệ là `Manager` hoặc `Admin` (Vai trò `Counselor` không có quyền thực hiện thao tác nhập hàng loạt theo DEC-02).
2. Tệp dữ liệu nguồn có định dạng hợp lệ (`.csv` mã hóa UTF-8 hoặc `.xlsx`), dung lượng tệp không vượt quá 5 MiB và chứa tối đa 1.000 dòng dữ liệu theo ràng buộc DEC-07.
3. Người dùng có danh sách các khóa học hiện hành và danh sách tư vấn viên trong tổ chức đang ở trạng thái hoạt động để tùy chọn gán phụ trách.

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Người dùng nhấn vào nút **"Nhập từ file" (Import Leads)** trên thanh công cụ của màn hình Danh sách học viên tiềm năng (Leads List).

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Nhấn nút **"Nhập từ file"** trên trang Quản lý Leads.
2. **System:** Mở hộp thoại (Modal) *"Nhập học viên tiềm năng từ file (CSV / Excel)"*, hiển thị khu vực kéo thả tệp, các điều kiện ràng buộc (tối đa 5MB, 1.000 dòng) và nút *"Tải file Excel mẫu"*.
3. **Actor:** Chọn hoặc kéo thả tệp tin hợp lệ (ví dụ: `danh_sach_lead_thang11.xlsx`, kích thước 240 KB, gồm 150 dòng dữ liệu) vào vùng tải lên.
4. **System:** Tiếp nhận tệp tin, xác thực định dạng MIME và quét cấu trúc tệp; tự động trích xuất các tiêu đề cột trong file và ánh xạ (Auto-mapping) với các trường dữ liệu tương ứng trong CRM:
   - Họ và tên học viên (`full_name`) $\longleftrightarrow$ Cột `Ho_va_ten`
   - Số điện thoại (`phone`) $\longleftrightarrow$ Cột `So_dien_thoai`
   - Email (`email`) $\longleftrightarrow$ Cột `Email`
   - Khóa học quan tâm (`interested_course_id`) $\longleftrightarrow$ Cột `Khoa_hoc`
5. **Actor:** Kiểm tra bảng ánh xạ cột hiển thị trên giao diện, xác nhận các cột tương ứng đã chính xác và nhấn nút **"Tiếp tục"**.
6. **System:** Thực hiện phân tích chuyên sâu toàn bộ dữ liệu trong bộ nhớ đệm (Temporary Preview Batch):
   - Kiểm tra các trường bắt buộc (Họ tên, Số điện thoại/Email người học).
   - Chuẩn hóa số điện thoại hợp lệ của Việt Nam về định dạng quốc tế chuẩn `+84` nhưng giữ nguyên số hiển thị (theo quy định DEC-03).
   - Kiểm tra định dạng địa chỉ email (RFC 5322).
   - Quét đối soát với cơ sở dữ liệu hiện tại trong cùng tổ chức (`org_id`) để kiểm tra nguy cơ trùng lặp số điện thoại hoặc email.
7. **System:** Chuyển sang bước 2 *"Xem trước & Kiểm tra dữ liệu (Preview & Validation)"*, hiển thị thẻ thống kê tổng quan (150 dòng đọc được, 150 dòng hợp lệ, 0 dòng lỗi, 0 dòng trùng lặp), bảng xem trước 5 dòng tiêu biểu kèm huy hiệu `✓ Hợp lệ`, và thanh tùy chọn phân công tư vấn viên tiếp nhận.
8. **Actor:** Chọn tư vấn viên phụ trách cho đợt import (ví dụ chọn: *Lê Thị C - Team 1*) và nhấn nút **"Xác nhận nhập (150) ✓"**.
9. **System:** Khởi tạo một giao dịch cơ sở dữ liệu nguyên tử (Atomic Database Transaction):
   - Tạo 150 bản ghi mới trong bảng `leads` với trạng thái ban đầu là `New` (Mới), gán `owner_id` cho tư vấn viên đã chọn và gắn `org_id` của tổ chức.
   - Ghi nhận sự kiện vào bảng `audit_logs` (Hành động: `lead:import`, số lượng: 150 bản ghi, tệp nguồn: `danh_sach_lead_thang11.xlsx`).
   - Hoàn tất giao dịch (Commit Transaction).
10. **System:** Hiển thị thông báo thành công: *"Đã nhập thành công 150 học viên tiềm năng vào hệ thống"*, tự động đóng hộp thoại import và làm mới danh sách Leads trên màn hình chính.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Tệp tin không đúng định dạng hoặc vượt quá kích thước (Invalid File Format or Size)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 3 của Luồng chính (Basic Flow).
1. **Actor:** Chọn tải lên tệp tin không thuộc định dạng được hỗ trợ (ví dụ: `.pdf`, `.docx`, `.rar`) hoặc tệp vượt quá giới hạn 5 MiB hoặc chứa nhiều hơn 1.000 dòng dữ liệu.
2. **System:** Từ chối xử lý tệp tin, hiển thị thông báo lỗi màu đỏ tại vùng tải: *"Tệp tin không hợp lệ. Vui lòng chọn tệp .csv hoặc .xlsx có dung lượng dưới 5MB và không quá 1.000 dòng"*. Vô hiệu hóa nút *"Tiếp tục"*.
- **Resolution:** Người dùng chọn tệp tin khác hợp lệ hoặc nhấn *"Hủy"* để đóng hộp thoại và kết thúc Use Case.

### 6.2 Tệp chứa công thức hoặc nội dung ô không được hỗ trợ (Formula and Unsupported Cell Content)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 4 của Luồng chính (Basic Flow).
1. **System:** Trong quá trình phân tích nội dung các ô tính theo tiêu chuẩn kỹ thuật DEC-07, hệ thống kiểm tra các ký tự khởi đầu ô tính theo từng loại cột dữ liệu:
   - *Đối với các cột dạng văn bản (Họ tên, Ghi chú, Nguồn, Địa chỉ):* Từ chối nếu ô bắt đầu bằng các ký tự công thức Excel như `=`, `@`, hoặc bắt đầu bằng dấu `+`, `-`.
   - *Đối với cột Số điện thoại:* Cho phép chuỗi ký tự bắt đầu bằng dấu `+` nếu theo sau là mã quốc gia và các chữ số hợp lệ (ví dụ: `+84912345678`), tránh chặn nhầm số điện thoại hợp lệ của người dùng.
2. **System:** Khi phát hiện ô tính vi phạm quy tắc công thức (ví dụ: ô ghi chú chứa `=HYPERLINK(...)` hoặc họ tên bắt đầu bằng `@`), hệ thống dừng tiến trình và hiển thị thông báo: *"Tệp chứa công thức hoặc nội dung ô không được hỗ trợ: Vui lòng chuyển các ô tính về dạng văn bản thuần túy (Plain Text) trước khi tải lên"*.
- **Resolution:** Quá trình tải tệp bị dừng lại; người dùng chỉnh sửa nội dung trong file nguồn và quay lại Bước 3.

### 6.3 Tệp chứa dòng dữ liệu lỗi hoặc thiếu thông tin bắt buộc (Validation Errors)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 6 của Luồng chính (Basic Flow).
1. **System:** Phát hiện một số dòng dữ liệu không đạt yêu cầu:
   - Dòng 12: Bị trống thông tin *"Họ và tên học viên"* (trường bắt buộc).
   - Dòng 35: Số điện thoại chứa ký tự chữ (`090ABC1234`), không thể chuẩn hóa về định dạng điện thoại Việt Nam hợp lệ (vi phạm DEC-03).
2. **System:** Chuyển sang màn hình xem trước kèm biểu ngữ cảnh báo màu đỏ: *"Dữ liệu chưa đủ điều kiện nhập: Phát hiện 2 dòng bị lỗi định dạng"*.
3. **System:** Đánh dấu đỏ các ô bị lỗi tại bảng chi tiết, hiển thị lý do lỗi cụ thể và cung cấp nút *"Tải báo cáo dòng lỗi (.xlsx)"*.
4. **System:** Thực thi nguyên tắc toàn vẹn **All-or-nothing (DEC-07)**: Vô hiệu hóa nút *"Xác nhận nhập"* (hiển thị trạng thái khóa: *"Không thể nhập (Còn 2 lỗi)"*).
- **Resolution:** Người dùng tải tệp báo cáo lỗi về máy, chỉnh sửa các dòng lỗi trong file nguồn, nhấn *"Tải lại tệp khác"* để quay lại Bước 3 của Luồng chính.

### 6.4 Cảnh báo trùng lặp thông tin học viên tiềm năng (Duplicate Detection)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 6 của Luồng chính (Basic Flow).
1. **System:** Phát hiện dòng 68 trong tệp có số điện thoại `0918223344` trùng khớp với một Lead đã tồn tại trong cơ sở dữ liệu (`Nguyễn Hải - Trạng thái: Đang tư vấn`).
2. **System:** Đánh dấu dòng 68 bằng nhãn cảnh báo màu vàng: *"⚠️ Trùng SĐT với Lead đang tồn tại trong hệ thống"*.
3. **System:** Hiển thị hộp tùy chọn xử lý:
   - `[☑ Tự động bỏ qua các dòng trùng lặp khi lưu]`: Hệ thống chỉ lưu các dòng mới hợp lệ và bỏ qua dòng trùng, không làm gián đoạn đợt import.
   - Tuyệt đối không hỗ trợ tùy chọn tự động ghi đè (overwrite) dữ liệu cũ nhằm tránh mất mát lịch sử tương tác trước đó (DEC-03).
4. **Actor:** Chọn đánh dấu tích vào ô *"Tự động bỏ qua các dòng trùng lặp khi lưu"*. Nút xác nhận đổi thành *"Xác nhận nhập (149 bản ghi mới)"*.
- **Resolution:** Người dùng tiếp tục với Bước 8 của Luồng chính, các bản ghi trùng lặp được ghi nhận riêng vào báo cáo hoàn thành.

### 6.5 Phiên xem trước hết hạn hoặc mất đồng bộ dữ liệu (Stale Preview / Session Expired)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Branch point:** Bước 8 của Luồng chính (Basic Flow).
1. **Actor:** Để màn hình xem trước quá lâu (vượt quá 15 phút) hoặc phiên đăng nhập của người dùng hết hạn.
2. **System:** Khi nhấn *"Xác nhận nhập"*, hệ thống kiểm tra mã băm checksum của phiên xem trước không còn hợp lệ trong bộ nhớ đệm (Cache Expired theo DEC-07).
3. **System:** Hiển thị màn hình cảnh báo hết hạn phiên làm việc: *"Phiên làm việc xem trước dữ liệu đã hết hạn (Quá 15 phút). Vui lòng tải lại tệp tin để đảm bảo tính toàn vẹn dữ liệu"*.
- **Resolution:** Người dùng nhấn nút *"🔄 Tải lại tệp và kiểm tra lại"* để quay lại Bước 2.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Các bản ghi Lead mới được tạo thành công trong cơ sở dữ liệu với trạng thái ban đầu là `New`, đúng tổ chức (`org_id`) và được gán chính xác người phụ trách (`owner_id`).
- Dữ liệu số điện thoại được chuẩn hóa an toàn theo định dạng E.164 (+84).
- Ghi nhận đầy đủ thông tin đợt nhập (thời gian, người thực hiện, tên file, số lượng bản ghi) vào `audit_logs`.
- Giao diện người dùng tự động làm mới để hiển thị các học viên tiềm năng vừa được nhập.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- Nếu quá trình nhập gặp bất kỳ lỗi nào hoặc người dùng hủy thao tác, toàn bộ giao dịch được Rollback: Không có bất kỳ bản ghi rác hay bản ghi không hoàn chỉnh nào được lưu vào cơ sở dữ liệu.
- Dữ liệu hiện có của tổ chức được bảo toàn nguyên vẹn.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Hiệu năng (NFR-01):** Quá trình đọc, kiểm tra hợp lệ và sinh dữ liệu xem trước cho tệp 1.000 dòng phải hoàn thành trong thời gian không quá 10 giây.
- **Bảo mật & Toàn vẹn (DEC-07):** Bắt buộc từ chối các ô tính chứa công thức Excel; chỉ chấp nhận một sheet dữ liệu đầu tiên, các sheet ẩn hoặc macro bị bỏ qua hoàn toàn.
- **Quyền hạn dữ liệu (DEC-02):** Manager chỉ có quyền nhập và gán người phụ trách cho các tư vấn viên thuộc đội ngũ (Team) mà mình quản lý.

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 4, 6 | `UC-001: Đăng nhập & Xác thực` | Xác thực danh tính phiên làm việc và quyền Manager/Admin |
| Extend | Bước 8 | `UC-007: Phân công Lead` | Tự động phân công tư vấn viên tiếp nhận ngay trong quá trình nhập |
| Extend | Bước 9 | `UC-004: Xem Audit Log` | Tự động sinh nhật ký kiểm toán ghi nhận đợt import |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Bộ ảnh Prototype bao phủ toàn diện cả Luồng chính (Basic Flow) và tất cả các Luồng thay thế/ngoại lệ (Alternative Flows 6.1 – 6.5) theo đúng yêu cầu đánh giá của PA3.

| Screen ID | Screen name | Flow step(s) / branch | Screenshot path | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Tải tệp & Ánh xạ cột dữ liệu | Basic Flow Bước 2, 3, 4, 5 | `../Assets/Prototypes/UC-006/UI-01.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-02** | Xem trước dữ liệu & Xác nhận nhập (Hợp lệ) | Basic Flow Bước 7, 8 | `../Assets/Prototypes/UC-006/UI-02.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-03** | Xem trước khi có Lỗi định dạng & Cảnh báo trùng | Alternative Flow 6.3, 6.4 | `../Assets/Prototypes/UC-006/UI-03.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-04** | Từ chối tệp tải lên (Sai định dạng, Quá 5MB, Chứa công thức) | Alternative Flow 6.1, 6.2 | `../Assets/Prototypes/UC-006/UI-04.svg` | Nexus CRM Design System (Figma / Vector) |
| **UI-05** | Cảnh báo hết hạn phiên làm việc xem trước dữ liệu | Alternative Flow 6.5 | `../Assets/Prototypes/UC-006/UI-05.svg` | Nexus CRM Design System (Figma / Vector) |

### 10.1 UI-01 — Hộp thoại Tải tệp & Ánh xạ cột dữ liệu (Basic Flow 2–5)
![UI-01 — Hộp thoại Tải tệp và Đối soát cột dữ liệu](../Assets/Prototypes/UC-006/UI-01.svg)

### 10.2 UI-02 — Màn hình Xem trước dữ liệu hợp lệ & Tùy chọn phân công (Basic Flow 7–8)
![UI-02 — Màn hình Xem trước dữ liệu hợp lệ và phân công tư vấn viên](../Assets/Prototypes/UC-006/UI-02.svg)

### 10.3 UI-03 — Màn hình Cảnh báo lỗi dữ liệu và Trùng lặp SĐT (Alternative Flow 6.3 & 6.4)
![UI-03 — Màn hình Cảnh báo lỗi dữ liệu và trùng lặp](../Assets/Prototypes/UC-006/UI-03.svg)

### 10.4 UI-04 — Màn hình Từ chối tệp tải lên: Sai định dạng hoặc chứa công thức (Alternative Flow 6.1 & 6.2)
![UI-04 — Từ chối tệp tải lên do sai định dạng hoặc chứa công thức](../Assets/Prototypes/UC-006/UI-04.svg)

### 10.5 UI-05 — Màn hình Cảnh báo phiên xem trước hết hạn (Alternative Flow 6.5)
![UI-05 — Hết hạn phiên xem trước dữ liệu](../Assets/Prototypes/UC-006/UI-05.svg)

## 11. Open questions / glossary (optional)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **All-or-nothing (DEC-07)** | Nguyên tắc nhập dữ liệu: Một đợt nhập chỉ được commit vào cơ sở dữ liệu khi toàn bộ dòng dữ liệu được kiểm tra là hợp lệ. Nếu có lỗi cú pháp, toàn bộ đợt nhập bị tạm dừng để người dùng sửa đổi. |
| **E.164 Phone Normalization (DEC-03)** | Cơ chế chuẩn hóa số điện thoại: Mọi số điện thoại di động Việt Nam (bắt đầu bằng 09, 08, 07, 03, 05) được tự động chuyển về định dạng chuẩn quốc tế `+84...` nhằm tránh trùng lặp do cách nhập khác nhau. |
