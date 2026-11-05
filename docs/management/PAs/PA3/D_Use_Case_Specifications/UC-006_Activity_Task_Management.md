# Use-Case Specification: UC-006 — Quản lý Hoạt động & Công việc theo dõi (Activity & Task Management)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`), System Admin (`ACT-03`) |
| Related functional requirements | FR-06: Activity & Task Management (F06), FR-04: Admission Pipeline Management (F04) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này cho phép Tư vấn viên tuyển sinh (Counselor) và Quản lý (Manager) ghi nhận toàn diện lịch sử tương tác với khách hàng tiềm năng (cuộc gọi, ghi chú tư vấn, email trao đổi), thiết lập và theo dõi các công việc nhắc nhở tiếp theo (follow-up tasks), và điều phối lịch kiểm tra đầu vào (Placement Test) hoặc học thử (Trial Class). Mọi hoạt động được tổng hợp vào dòng thời gian (Activity Timeline) thời gian thực, đảm bảo tính liên tục trong công tác chăm sóc học viên, ngăn ngừa bỏ quên lead, và tự động cảnh báo các công việc quá hạn theo quy tắc bất biến `DEC-09`.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Trực tiếp ghi nhật ký tương tác, tạo và hoàn thành task, xếp lịch thi thử/học thử cho các lead thuộc phạm vi sở hữu của mình (`O`).
  - **Admissions Manager (`ACT-02`):** Xem dòng thời gian, phân công hoặc đôn đốc task cho các tư vấn viên trong đội ngũ thuộc quyền quản lý (`T`).
  - **System Admin (`ACT-03`):** Toàn quyền xem và giám sát hoạt động trên toàn hệ thống (`A`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Tự động ghi nhật ký kiểm toán cho các thao tác sửa đổi ghi chú và gia hạn task quá hạn.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Người dùng đã đăng nhập thành công vào Nexus CRM với phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Lead mục tiêu đang tồn tại trong hệ thống và người dùng có quyền truy cập phù hợp theo quy tắc phân quyền dữ liệu `DEC-02` (Counselor: lead do mình phụ trách; Manager: lead thuộc đội ngũ; Admin: toàn trường).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Tư vấn viên mở màn hình chi tiết của một Lead để ghi lại nội dung vừa gọi điện tư vấn, tạo một lịch hẹn nhắc nhở chăm sóc lại, hoặc xếp lịch thi thử sau khi học viên đồng ý tham gia kiểm tra trình độ.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Phân đoạn 1: Ghi nhận nhật ký tương tác (Call / Consultation Note)
1. **Actor:** Tư vấn viên truy cập màn hình Chi tiết Lead, cuộn đến khu vực **Dòng thời gian tương tác (Activity Timeline)** [UI-01].
2. **System:** Hệ thống tải và hiển thị danh sách các mốc tương tác theo thứ tự thời gian giảm dần (mới nhất ở trên), bao gồm: loại hoạt động, thời gian ghi nhận (múi giờ `Asia/Ho_Chi_Minh`), người thực hiện và nội dung tóm tắt.
3. **Actor:** Chọn loại tương tác (Cuộc gọi / Gặp trực tiếp / Ghi chú), nhập nội dung tóm lược kết quả tư vấn vào ô ghi nhận nhanh và nhấn **Lưu ghi chú** [UI-01].
4. **System:** Kiểm tra tính hợp lệ của văn bản (không để trống, tối đa 2.000 ký tự). Lưu bản ghi vào bảng `interactions`, tự động gắn nhãn người tạo và cập nhật ngay vào dòng thời gian mà không cần tải lại trang.

### Phân đoạn 2: Tạo công việc nhắc nhở theo dõi (Follow-up Task)
5. **Actor:** Nhấn nút **+ Tạo công việc theo dõi** ở góc phải màn hình [UI-01].
6. **System:** Hiển thị hộp thoại **Tạo công việc theo dõi (Follow-up Task Modal)** [UI-02], tự động điền Người thực hiện là tư vấn viên hiện tại.
7. **Actor:** Nhập tiêu đề công việc (ví dụ: *"Gọi điện xác nhận lịch thi Placement Test"*), chọn mức độ ưu tiên (Cao / Trung bình / Thấp), chọn hạn chót hoàn thành (Ngày & Giờ) và nhập hướng dẫn chi tiết [UI-02].
8. **System:** Kiểm tra hạn chót: thời gian phải ở tương lai (`deadline > now`). Lưu công việc vào danh sách `tasks` với trạng thái `PENDING`, hiển thị thẻ công việc ở cột bên phải màn hình Chi tiết Lead [UI-01].

### Phân đoạn 3: Xếp lịch kiểm tra đầu vào / Học thử (Placement Test / Trial Class)
9. **Actor:** Nhấn nút **Xếp lịch thi/học thử** trên thanh công cụ của Lead.
10. **System:** Hiển thị hộp thoại **Xếp lịch Thi thử & Học thử** [UI-03], tự động liên kết tên học viên và khóa học quan tâm.
11. **Actor:** Chọn loại lịch hẹn (*Placement Test* hoặc *Trial Class*), chọn ngày hẹn, giờ bắt đầu và giờ kết thúc, phòng thi/phòng học và cán bộ phụ trách [UI-03].
12. **System:** Xác thực quy tắc thời gian `DEC-09`:
    - Giờ kết thúc phải lớn hơn giờ bắt đầu (`end_time > start_time`).
    - Kiểm tra cán bộ phụ trách và học viên không bị trùng lịch hẹn với bất kỳ lịch hẹn nào khác đang ở trạng thái `SCHEDULED` trong cùng khoảng thời gian.
13. **System:** Lưu lịch hẹn vào bảng `appointments`, tạo một sự kiện mốc trên Dòng thời gian [UI-01], đồng thời tạo một task nhắc nhở chuẩn bị cho tư vấn viên. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Xung đột trùng lặp lịch hẹn (409 Conflict - Overlapping Schedule)
- **Branch point:** Bước 12 của luồng cơ bản.
1. **System:** Phát hiện cán bộ coi thi hoặc học viên đã có một lịch hẹn khác trùng lặp về mặt thời gian (chồng lấn từ 1 phút trở lên).
2. **System:** Từ chối tạo lịch hẹn, hiển thị hộp thoại cảnh báo **Xung đột lịch hẹn (409 Conflict)** [UI-05], nêu rõ người phụ trách, khung giờ đang bị trùng và thông tin lead bị trùng.
3. **Actor:** Nhấn **Chọn khung giờ khác**, thay đổi giờ hẹn hoặc chọn cán bộ khác và gửi lại.
- **Resolution:** Quay lại Bước 11 của luồng cơ bản.

### 6.2 Xử lý và gia hạn công việc quá hạn (Overdue Task Handling)
- **Branch point:** Khi hệ thống quét định kỳ hoặc khi người dùng mở danh sách công việc.
1. **System:** Phát hiện một công việc chưa hoàn thành (`status == 'PENDING'`) có thời hạn chót nhỏ hơn thời gian hiện tại (`deadline < now`). Hệ thống tự động chuyển trạng thái hiển thị sang `OVERDUE` và gắn cờ đỏ cảnh báo trên màn hình [UI-01].
2. **Actor:** Nhấn vào thẻ công việc quá hạn để xử lý.
3. **System:** Hiển thị hộp thoại **Cảnh báo: Công việc đã quá hạn** [UI-04] kèm thông tin số giờ trễ hạn.
4. **Actor:** Chọn một trong hai phương án:
   - *Phương án A:* Chọn **Gia hạn thời gian**, nhập thời hạn mới ở tương lai và nhấn **Lưu gia hạn**.
   - *Phương án B:* Nhập kết quả xử lý thực tế và nhấn **Đánh dấu đã hoàn thành**.
5. **System:** Cập nhật hạn chót mới (hoặc trạng thái `COMPLETED`), ghi nhận sự kiện vào dòng thời gian và nhật ký kiểm toán.
- **Resolution:** Kết thúc luồng thay thế.

### 6.3 Hạn chót công việc không hợp lệ (Invalid Deadline in the Past)
- **Branch point:** Bước 8 của luồng cơ bản.
1. **System:** Phát hiện ngày/giờ hạn chót do người dùng nhập nhỏ hơn hoặc bằng thời gian hiện tại.
2. **System:** Hiển thị thông báo lỗi ngay dưới ô nhập liệu: *"Hạn chót công việc phải là thời gian ở tương lai."*
3. **Actor:** Điều chỉnh lại ngày/giờ phù hợp và nhấn lại nút xác nhận.
- **Resolution:** Quay lại Bước 7 của luồng cơ bản.

### 6.4 Truy cập hoặc thao tác ngoài phạm vi dữ liệu (403 Forbidden)
- **Branch point:** Bất kỳ bước nào khi người dùng gửi yêu cầu.
1. **System:** Phát hiện tư vấn viên cố gắng tạo ghi chú hoặc giao việc cho một lead không thuộc quyền quản lý của mình (không phải owner và không cùng team).
2. **System:** Chặn thao tác, trả về mã lỗi `403 Forbidden`, hiển thị thông báo: *"Bạn không có quyền thao tác trên hồ sơ học viên này."*
- **Resolution:** Kết thúc use case tại điểm lỗi.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Nhật ký tương tác hoặc ghi chú tư vấn được lưu trữ vĩnh viễn, gắn kèm thời gian chính xác và danh tính người tạo.
- Công việc nhắc nhở được kích hoạt, hiển thị trên lịch làm việc cá nhân của tư vấn viên và gửi cảnh báo khi gần đến hạn.
- Lịch thi/học thử được ghi nhận hợp lệ, bảo đảm không trùng lặp thời gian với bất kỳ lịch hẹn nào khác của nhân sự hoặc học viên.

### Minimal guarantee / failure outcome
- Nếu có lỗi xung đột lịch hẹn hoặc lỗi phân quyền, không có bản ghi rác nào được lưu vào cơ sở dữ liệu. Dòng thời gian giữ nguyên trạng thái nhất quán ban đầu.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-09 (Time & Work Management):** Mọi mốc thời gian lưu trữ theo chuẩn UTC và chuyển đổi chính xác sang múi giờ `Asia/Ho_Chi_Minh` (GMT+7) khi hiển thị. Khoảng thời gian lịch hẹn phải thỏa mãn `end_time > start_time`.
- **Bảo toàn dữ liệu (No Hard Delete):** Các ghi chú tương tác và lịch sử công việc không được phép xóa cứng (hard-delete) khỏi hệ thống nhằm bảo đảm khả năng kiểm toán khi có khiếu nại tuyển sinh.

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1, 6, 10 | `UC-001: Staff Authentication & Session Management` | Bắt buộc xác thực danh tính và kiểm tra token hợp lệ trước khi truy cập |
| Extend | Bước 1 | `UC-008: Manage Admission Pipeline` | Khi lead chuyển sang giai đoạn `Trial`, hệ thống gợi ý kích hoạt xếp lịch thi/học thử |
| Extend | Bước 3 | `UC-013: Generate AI Contextual Email Draft` | Cho phép trích xuất nội dung ghi chú tư vấn làm ngữ cảnh để AI soạn thảo email |
| Extend | Bước 4, 13 | `UC-014: View System Audit Trail` | Tự động ghi nhật ký kiểm toán cho các thao tác sửa đổi hoặc xếp lịch |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Chi tiết Lead & Dòng thời gian tương tác (Timeline Feed) | Basic Flow Bước 1, 2, 3, 4 | `../Assets/Prototypes/UC-006/UI-01.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-02** | Hộp thoại Tạo công việc theo dõi (Follow-up Task Modal) | Basic Flow Bước 5, 6, 7, 8 | `../Assets/Prototypes/UC-006/UI-02.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-03** | Hộp thoại Xếp lịch Thi thử & Học thử (Placement/Trial Modal) | Basic Flow Bước 9, 10, 11, 12, 13 | `../Assets/Prototypes/UC-006/UI-03.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-04** | Hộp thoại Cảnh báo & Gia hạn công việc quá hạn (Overdue Alert) | Alternative Flow 6.2 | `../Assets/Prototypes/UC-006/UI-04.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-05** | Thông báo Xung đột lịch hẹn trùng giờ (409 Conflict) | Alternative Flow 6.1 | `../Assets/Prototypes/UC-006/UI-05.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Chi tiết Lead & Dòng thời gian tương tác](../Assets/Prototypes/UC-006/UI-01.svg)

![UI-02 — Hộp thoại Tạo công việc theo dõi](../Assets/Prototypes/UC-006/UI-02.svg)

![UI-03 — Hộp thoại Xếp lịch Thi thử & Học thử](../Assets/Prototypes/UC-006/UI-03.svg)

![UI-04 — Hộp thoại Cảnh báo & Gia hạn công việc quá hạn](../Assets/Prototypes/UC-006/UI-04.svg)

![UI-05 — Thông báo Xung đột lịch hẹn trùng giờ](../Assets/Prototypes/UC-006/UI-05.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Overdue Task** | Công việc chưa hoàn thành (`status != 'COMPLETED'`) có thời hạn chót nhỏ hơn thời gian hiện tại của hệ thống. |
| **Appointment Overlap** | Tình trạng hai lịch hẹn của cùng một tư vấn viên hoặc cùng một học viên có khoảng thời gian giao nhau $\ge 1$ phút. Hệ thống chặn theo quy tắc `DEC-09`. |
