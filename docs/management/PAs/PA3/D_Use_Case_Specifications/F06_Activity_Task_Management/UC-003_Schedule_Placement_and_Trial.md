# Use-Case Specification: UC-003 — Xếp lịch Thi thử & Học thử (Schedule Placement Test & Trial Class)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-06: Activity & Task Management (F06), FR-04: Admission Pipeline Management (F04) |

---

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Use case này cho phép Tư vấn viên tuyển sinh hoặc Quản lý điều phối lịch kiểm tra trình độ đầu vào (Placement Test) hoặc buổi học thử (Trial Class) cho khách hàng tiềm năng. Hệ thống tự động kiểm tra tính hợp lệ của khoảng thời gian hẹn, ngăn chặn tình trạng trùng lặp lịch hẹn của cán bộ coi thi hoặc học viên theo quy tắc `DEC-09`, đồng thời ghi nhận sự kiện vào dòng thời gian của Lead.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Primary actor:** 
  - **Admissions Counselor (`ACT-01`):** Xếp lịch thi thử hoặc học thử cho các lead do mình phụ trách (`O`).
  - **Admissions Manager (`ACT-02`):** Điều phối lịch kiểm tra hoặc chỉ định cán bộ coi thi trong phạm vi đội ngũ (`T`).
- **Supporting actors / external systems:**
  - **Audit Subsystem (`ACT-06`):** Lưu vết lịch sử tạo hoặc hủy lịch hẹn kiểm tra.

---

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Nhân sự đã đăng nhập vào Nexus CRM với phiên làm việc hợp lệ (`UC-001`).
2. Bản ghi Lead đang ở giai đoạn phù hợp trong đường ống tuyển sinh (thông thường là `Consulting` hoặc `Trial`).

---

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Khách hàng tiềm năng đồng ý tham gia làm bài kiểm tra năng lực đầu vào hoặc đăng ký tham gia một buổi học thử để trải nghiệm phương pháp giảng dạy.

---

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** Tại màn hình Chi tiết Lead, người dùng nhấn nút **Xếp lịch thi/học thử** [UI-01].
2. **System:** Hiển thị hộp thoại **Xếp lịch Thi thử & Học thử (Placement / Trial Modal)** [UI-01], tự động liên kết tên học viên và khóa học quan tâm.
3. **Actor:** Chọn Loại lịch hẹn (*Placement Test* hoặc *Trial Class*), chọn Ngày xếp lịch, Giờ bắt đầu, Giờ kết thúc, Phòng học/phòng thi và Cán bộ coi thi/Tư vấn viên phụ trách [UI-01].
4. **System:** Xác thực các điều kiện thời gian và xung đột theo quy tắc `DEC-09`:
   - Giờ kết thúc phải lớn hơn giờ bắt đầu (`end_time > start_time`).
   - Kiểm tra cán bộ phụ trách và học viên không có bất kỳ lịch hẹn nào khác đang ở trạng thái `SCHEDULED` bị trùng lặp thời gian trong cùng ngày.
5. **System:** Lưu bản ghi lịch hẹn vào bảng `appointments` với trạng thái `SCHEDULED`. Tự động tạo một mốc sự kiện mới trên Dòng thời gian tương tác của Lead, đồng thời tạo một công việc nhắc nhở tư vấn viên gọi điện trước giờ thi. Use case kết thúc thành công.

---

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Xung đột trùng lặp thời gian lịch hẹn (409 Conflict - Overlapping Schedule)
- **Branch point:** Bước 4 của luồng cơ bản.
1. **System:** Phát hiện cán bộ coi thi hoặc học viên đã có một lịch hẹn khác đang ở trạng thái `SCHEDULED` có khoảng thời gian giao nhau $\ge 1$ phút.
2. **System:** Từ chối tạo lịch hẹn, trả về mã lỗi `409 Conflict`, hiển thị hộp thoại cảnh báo **Xung đột lịch hẹn: Trùng thời gian** [UI-02] kèm chi tiết khung giờ và người phụ trách bị trùng lặp.
3. **Actor:** Nhấn **Chọn khung giờ khác**, điều chỉnh lại giờ hẹn hoặc chọn cán bộ khác và gửi lại.
- **Resolution:** Quay lại Bước 3 của luồng cơ bản.

### 6.2 Khoảng thời gian bắt đầu và kết thúc không hợp lệ
- **Branch point:** Bước 4 của luồng cơ bản.
1. **System:** Phát hiện giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu (`end_time <= start_time`).
2. **System:** Hiển thị thông báo lỗi tại chân trường nhập giờ: *"Giờ kết thúc phải lớn hơn giờ bắt đầu."*
3. **Actor:** Chỉnh lại giờ kết thúc hợp lệ.
- **Resolution:** Quay lại Bước 3 của luồng cơ bản.

---

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- Lịch hẹn được xác nhận, bảo đảm không bị trùng lặp giờ của nhân sự hoặc học viên.
- Sự kiện xuất hiện trên dòng thời gian và lịch làm việc của tư vấn viên.

### Minimal guarantee / failure outcome
- Không có lịch hẹn ảo nào được tạo nếu xảy ra xung đột thời gian hoặc lỗi hệ thống.

---

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **DEC-09 (Appointment Invariants):** Không được phép xếp lịch hẹn trùng lặp (không cho phép overlap) cho cùng một cán bộ coi thi hoặc cùng một học viên. Việc hoàn thành một bài test hoặc buổi học thử không tự động chuyển trạng thái học viên sang `Enrolled` (kết quả thi chỉ là thông tin ngữ cảnh phục vụ tư vấn nhập học).

---

## 9. Extension points and related use cases
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Include | Bước 1 | `UC-001: Staff Authentication & Session Management` | Kiểm tra quyền hạn phiên làm việc |
| Extend | Bước 5 | `UC-001: Log Lead Interaction & Timeline` | Tự động ghi nhận mốc sự kiện xếp lịch vào timeline của Lead |

---

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Hộp thoại Xếp lịch Thi thử & Học thử (Placement/Trial Modal) | Basic Flow Bước 1, 2, 3, 5 | `../Assets/Prototypes/F06/UC-003/UI-01.svg` | Nexus CRM Design System (Vector SVG) |
| **UI-02** | Thông báo Xung đột lịch hẹn trùng giờ (409 Conflict) | Alternative Flow 6.1 | `../Assets/Prototypes/F06/UC-003/UI-02.svg` | Nexus CRM Design System (Vector SVG) |

![UI-01 — Hộp thoại Xếp lịch Thi thử & Học thử](../Assets/Prototypes/F06/UC-003/UI-01.svg)

![UI-02 — Thông báo Xung đột lịch hẹn trùng giờ](../Assets/Prototypes/F06/UC-003/UI-02.svg)

---

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Placement Test** | Bài thi đánh giá năng lực ngôn ngữ/học thuật đầu vào nhằm xếp học viên vào đúng cấp độ khóa học phù hợp. |
