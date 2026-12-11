# PA5 — Baseline & Design Decisions (F04: Pipeline & Trial Results)

## 1. PA5 Baseline (Hiện trạng & Quy tắc nghiệp vụ chuẩn)

### 1.1. Lead Pipeline & Stage Lifecycle (F04)
- **Hiện trạng UI:** `src/frontend/src/pages/Pipeline.jsx` hiện đang gọi `/enrollments/board/all` và `/enrollments/:id/stage`. Đây là enrollment board cũ, không phải Lead Pipeline chuẩn F04 (đã được ghi nhận trong `src/specs/006-pa3-lead-management/attention.md`).
- **Lưu trữ & Lịch sử:** Theo PA3, Lead Pipeline được lưu tại `leads.status` kèm bảng history riêng.
- **Canonical Stages:** `New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, `Lost`.
  - Mọi transition phải tuân thủ ma trận chuyển trạng thái trong Vision/Spec.
  - Chuyển sang `Lost` bắt buộc có lý do (`reason`).
  - `Enrolled` là trạng thái kết thúc (terminal).
- **Quy tắc chuyển đổi Student & Enrolled:** Chuyển Lead thành Student chưa tự động chuyển stage sang `Enrolled`. Theo baseline hiện có, chỉ khi đăng ký lớp thành công (F07 registration) mới đưa Lead sang `Enrolled`; hủy registration không đưa Lead rời khỏi `Enrolled`.

### 1.2. Placement / Trial Results (F04/UC-002 & FR-026)
- **Nguồn nghiệp vụ:** Dù F04/UC-002 và FR-026 ở PA4 được đánh dấu `Planned (PA5)`, bộ tài liệu PA3 đã có đặc tả chi tiết tại `docs/management/PAs/PA3/D_Use_Case_Specifications/F04/UC-002_Trial_Result.md`. PA5 triển khai và xác minh theo đúng đặc tả này, không tự ý tạo quy tắc khác.
- **Dữ liệu kết quả:**
  - Bắt buộc: **score/outcome**, **assessed proficiency / recommended level**.
  - Tùy chọn: **instructor/evaluator comments**, **internal admissions recommendations**.
  - Score phải là số hợp lệ trong thang đo áp dụng. Do nhiều bài đánh giá dùng thang khác nhau (numeric, IELTS band, v.v.), cần lưu và hiển thị rõ `score_scale` hoặc `score_max`; không áp đặt một ngưỡng điểm chung khi chưa có quy tắc theo khóa học.
- **Tác động lên Lead Stage:** Ghi nhận result **không tự động đổi Lead stage**. Postcondition của UC-002 giữ nguyên Lead ở `Consulting` hoặc `Trial` (kết quả chỉ hỗ trợ tư vấn/chọn khóa). Dù sơ đồ Use Case Model ghi UC-002 `<<include>>` UC-001, đặc tả UC-002 quy định stage giữ nguyên và UC-001 là luồng kế tiếp (*subsequent*). Mọi thay đổi auto-transition (nếu có) phải có quyết định sửa spec riêng.

### 1.3. Appointment Lifecycle, Quyền hạn & Concurrency
- **Ràng buộc Appointment:** Result gắn với đúng Lead và đúng Appointment. Appointment phải thuộc loại `placement_test` hoặc `trial_class`, đang ở trạng thái `scheduled`, và đã đến/qua giờ bắt đầu (`start_time`).
  - Submit thành công: lưu result và chuyển appointment sang `completed` trong cùng một transaction (kèm timeline và audit).
  - Appointment `cancelled` không được nhận result; hủy appointment bắt buộc có cancellation reason theo `DEC-09`.
- **Phân quyền & Chỉnh sửa:**
  - Counselor được ghi/cập nhật result cho Lead mình sở hữu; Manager được xem/cập nhật trong team scope.
  - Đặc tả chỉ quy định *update/edit*, không quy định xóa.
- **Chống trùng lặp:** Appointment đã `completed` không tạo result mới; mở result hiện có để chỉnh sửa nếu actor có quyền. Submit lặp phải trả về conflict hoặc chuyển UI sang chế độ edit hiện trạng, tuyệt đối không tạo duplicate.

---

## 2. PA5 Design Decisions (Đề xuất M3 chờ M2/Tai review trên Jira)

> **Lưu ý quản trị:** Đây là các quyết định thiết kế đề xuất của M3 nhằm làm rõ các điểm còn mở cho bước implementation, chưa phải kết luận đã được M2/Tai phê duyệt. Cần gắn bảng này vào Jira để xin review và cập nhật lại bảng/spec theo phản hồi trước khi merge.

| Chủ đề | Quyết định đề xuất (M3) | Căn cứ (Spec / Decision) |
|---|---|---|
| **Cấu trúc kết quả** | Tối đa 1 result hiện hành cho mỗi appointment. Các trường: `score_value` (decimal), `score_scale` / `score_max`, `recommended_level`, `instructor_comments`, `admissions_recommendation`. Score + level bắt buộc; comments/recommendations tùy chọn. | UC-002 fields/validation; mỗi appointment là một buổi assessment độc lập. |
| **Score scale** | Không ép một thang điểm toàn hệ thống. Lưu score kèm nhãn/thang đo và `score_max`; từ chối số âm, giá trị không phải số, hoặc vượt `score_max`. V1 lưu `score_max` cùng result; scale catalog theo khóa học là mở rộng sau. | UC-002 yêu cầu numeric/range validation nhưng không cố định một mức max duy nhất. |
| **Role và phạm vi** | Counselor owner tạo/sửa; Manager trong team scope xem/sửa; mọi request kiểm tra scope ở server-side. | UC-002, `DEC-02`. |
| **Sửa / Xóa** | Cho phép sửa result đã ghi bởi actor có quyền; áp dụng optimistic concurrency (`updated_by`, `updated_at` / `version`) + audit log trước/sau; **không hỗ trợ hard-delete**. | UC-002 quy định *"edit existing results"* và *"record and update"*, không quy định delete; giữ audit trail để đảm bảo truy vết. |
| **Appointment lifecycle** | Chỉ `scheduled` và đã đến/qua `start_time` mới được record; lưu result + đổi `completed` trong cùng transaction. Chặn `cancelled`; không cho phép `completed` mà thiếu result. | UC-002 precondition, A4, `DEC-09`. |
| **Stage effect** | Không tự chuyển stage khi ghi result; hiển thị result làm đầu vào để nhân viên quyết định bước tiếp theo. `Enrolled` chỉ xảy ra qua F07 registration. | UC-002 postcondition, FR-026, F07 / `DEC-05`. |
| **Duplicate / Concurrency** | Tối đa 1 result hiện hành/appointment. Submit đầu tạo mới; submit lặp trả `409 Conflict` hoặc tải result hiện tại để edit. Khi edit phải gửi `version`; stale version trả `409 Conflict`. | UC-002 A4/A6; tránh tạo trùng và ghi đè im lặng. |

### Tham khảo thực hành ngành (Reference Only)
- Pipeline nên biểu diễn các sự kiện xác minh được (như buổi trial đã diễn ra), còn kết quả đánh giá có thể gồm điểm/pass-fail và outcome cần follow-up.
- Nguồn tham khảo: [SaleInline — Education CRM Pipeline](https://www.saleinline.com/en/sectors/education-crm), [EduCRM — Placement Tests and Lead Flow](https://educrm.pro/en/faq) *(chỉ mang tính tham khảo; PA3 Vision/UC là nguồn chuẩn của nhóm)*.