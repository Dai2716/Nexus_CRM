# Báo Cáo Tổng Kết & Review Công Việc PA3 (Project Assignment 3)
**Học phần:** CS300 / CSC13002 — Nhập môn Công nghệ Phần mềm  
**Đồ án:** Nexus CRM — Hệ thống Quản trị Tuyển sinh & Đào tạo đa chi nhánh  
**Nhóm:** 07  
**Thành viên thực hiện:** Nguyễn Quang Huy (MSSV: `24120325` | Role: Member 2)  
**Người kiểm duyệt (Reviewer):** Trần Ngọc Trúc Ly (MSSV: `24120376` | Role: Người review toàn bộ gói nộp)  
**Trưởng nhóm (Team Leader):** Lê Duy Tài (MSSV: `24120432` | Role: Member 1)  

---

## 1. Tổng Quan Phạm Vi Công Việc Phụ Trách (Scope of Work)

Theo phân công lao động trong hợp đồng nhóm và yêu cầu đồ án PA3, sinh viên **Nguyễn Quang Huy** chịu trách nhiệm hoàn thành 2 khối lượng công việc cốt lõi:

| Hạng mục | Điểm đồ án | Trách nhiệm | Sản phẩm bàn giao |
|---|:---:|---|---|
| **Phần C: Mô hình Use Case (Use-Case Model)** | **10 điểm** | Phụ trách độc lập (100%) | [Use_Case_Model.md](C_Use_Case_Model/Use_Case_Model.md) hoàn chỉnh theo chuẩn RUP. |
| **Phần D: Đặc tả Use Case & Prototype (F06 & F07)** | **45 điểm** (chia theo thành viên) | Phụ trách toàn bộ Feature **F06** & **F07** | 6 tài liệu đặc tả chi tiết (`.md`), hệ thống bản vẽ Prototype (`.png`, `.svg`), và trang trưng bày Gallery tương tác (`Prototypes/index.html`). |

---

## 2. Chi Tiết Các Hạng Mục Đã Hoàn Thành

### 2.1. Phần C: Mô Hình Use Case Toàn Diện (Use-Case Model)
Tài liệu được soạn thảo công phu theo chuẩn quy trình **Rational Unified Process (RUP)**, đồng bộ hóa tuyệt đối với tài liệu Vision Document (PA3) và các quyết định kiến trúc (`DEC-01` đến `DEC-12`):

1. **Hệ thống Tác nhân (Actor Catalog & Scope):**
   - Định nghĩa 5 tác nhân độc lập theo phân quyền truy xuất dữ liệu:
     - `ACT-01` (Admissions Counselor): Tư vấn viên xử lý Lead được phân công (`owner_id = user.id`).
     - `ACT-02` (Admissions Manager): Trưởng bộ phận phụ trách giám sát và quản lý theo nhóm (`team_id`).
     - `ACT-03` (AI Email Service): Dịch vụ AI bên ngoài hỗ trợ soạn thảo email ngữ cảnh tạm thời.
     - `ACT-04` (Guest): Khách vãng lai đăng ký tài khoản tự phục vụ công khai.
     - `ACT-05` (System Admin): Quản trị viên phân bổ Lead trên toàn tổ chức trong `F03/UC-008`.
   - **Nguyên tắc thiết kế RUP:** Counselor và Manager là hai tác nhân độc lập, không sử dụng quan hệ kế thừa tác nhân (No Actor Generalization). Kiểm toán (Audit logging) và Dịch vụ xếp lịch được mô hình hóa là trách nhiệm nội bộ của hệ thống (System responsibility), không mô hình hóa thành Actor ngoài.

2. **Danh mục Use Case tổng thể dự án (Inventory F01–F09):**
   - Phân bổ 9 Product Features của dự án Nexus CRM thành các gói Use Case module hóa độc lập, phân định rõ quyền sở hữu và người phụ trách trong nhóm.

3. **Hệ thống Sơ đồ Luồng Use Case (Mermaid diagrams):**
   - *Workflow 1 (F01 & F02):* Xác thực, phân quyền JWT và quản lý hồ sơ nhân viên.
   - *Workflow 2 (F03):* Tiếp nhận, phân bổ và tìm kiếm khách hàng tiềm năng.
   - *Workflow 3 (F04 & F05):* Quản lý đường ống tuyển sinh, chương trình đào tạo & đợt mở lớp.
   - *Workflow 4 (F06):* Hành trình chăm sóc, nhật ký cuộc gọi và xếp lịch hẹn thi thử/học thử.
   - *Workflow 5 (F07):* Chuyển đổi hồ sơ học viên, ghi danh đợt mở lớp và hủy ghi danh.
   - *Workflow 6 (F08 & F09):* Báo cáo thống kê và tự động hóa soạn thảo email ngữ cảnh với AI.

4. **Ma trận bao phủ yêu cầu nghiệp vụ (FR Coverage Matrix):**
   - Đối soát chi tiết 100% các yêu cầu từ **`FR-001` đến `FR-038`**, chỉ rõ vị trí sơ đồ, tài liệu đặc tả tương ứng và tiêu chí nghiệm thu.

5. **Chuẩn hóa quan hệ Use Case (`<<include>>` và `<<extend>>`):**
   - Tuân thủ quy chuẩn RUP: Không lạm dụng quan hệ `<<include>>` cho việc xác thực (Authentication), kiểm tra dữ liệu (Validation) hay kiểm tra sĩ số (Capacity check); tất cả được định nghĩa là **Tiền điều kiện (Preconditions)** hoặc **Bước xử lý nội bộ của Hệ thống (System steps)**.

---

### 2.2. Phần D: Bộ Đặc Tả Use Case & Prototype UI (F06 & F07)

Tuân thủ nghiêm ngặt cấu trúc thư mục chuẩn của nhóm đồ án:
- Thư mục đặc tả Use Case (`.md`): `docs/management/PAs/PA3/D_Use_Case_Specifications/F06/` và `F07/`.
- Thư mục hình ảnh Prototype (`.png`, `.svg`): `docs/management/PAs/PA3/D_Use_Case_Specifications/Prototypes/F06/` và `Prototypes/F07/`.

#### Gói Feature F06: Quản Lý Hoạt Động & Tác Vụ (Activity & Task Management)
Phục vụ các yêu cầu **`FR-032`**, **`FR-033`**, **`FR-034`**, hỗ trợ tư vấn viên chăm sóc khách hàng theo quy trình:

| File Đặc Tả (.md) | Tên Use Case & Nghiệp vụ cốt lõi | Màn hình Prototype |
|---|---|---|
| [UC-001_Log_Lead_Interaction.md](D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md) | **Ghi nhận tương tác & Dòng thời gian Lead (FR-032):**<br>- Ghi chú cuộc gọi, tư vấn trực tiếp, email.<br>- Dòng thời gian hiển thị giảm dần theo thời gian thực.<br>- Kiểm tra quyền sở hữu Lead (`DEC-02`). | `Prototypes/F06/UC-001/UI-01_Lead-Interaction-Timeline.png`<br>`Prototypes/F06/UC-001/UI-ALT-01` đến `UI-ALT-05` |
| [UC-002_Manage_Follow_Up_Tasks.md](D_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md) | **Quản lý công việc theo dõi & Xử lý quá hạn (FR-033):**<br>- Tạo tác vụ nhắc việc có hạn chót và mức ưu tiên.<br>- Luồng ngoại lệ 6.1: Cảnh báo quá hạn và cho phép gia hạn/hoàn thành tác vụ (`DEC-09`). | `Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png`<br>`Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png`<br>`Prototypes/F06/UC-002/UI-ALT-01` đến `UI-ALT-07` |
| [UC-003_Schedule_Placement_and_Trial.md](D_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md) | **Xếp lịch thi thử & học thử (FR-034):**<br>- Đặt lịch hẹn kèm địa điểm/phòng học.<br>- Luồng ngoại lệ 6.1: Phát hiện và ngăn chặn trùng lịch hẹn (Lỗi 409 Conflict) (`DEC-09`). | `Prototypes/F06/UC-003/UI-01_Schedule-Placement-Test-Or-Trial-Class.png`<br>`Prototypes/F06/UC-003/UI-02_Appointment-Time-Conflict.png`<br>`Prototypes/F06/UC-003/UI-ALT-01` đến `UI-ALT-05` |

#### Gói Feature F07: Quản Lý Học Viên & Ghi Danh (Student & Enrollment Management)
Phục vụ các yêu cầu **`FR-035`**, **`FR-036`**, **`FR-037`**, chốt hồ sơ nhập học và quản lý lớp học:

| File Đặc Tả (.md) | Tên Use Case & Nghiệp vụ cốt lõi | Màn hình Prototype |
|---|---|---|
| [UC-001_Convert_Lead_To_Student.md](D_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md) | **Chuyển đổi Lead thành Học viên & Hồ sơ Phụ huynh (FR-035):**<br>- Chuyển Lead từ trạng thái `Enrolled` sang `students`.<br>- Chuẩn hóa số điện thoại VN (+84) (`DEC-03`).<br>- Liên kết mối quan hệ phụ huynh / người giám hộ. | `Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student.png`<br>`Prototypes/F07/UC-001/UI-ALT-01` đến `UI-ALT-05` |
| [UC-002_Enroll_Class_Intake.md](D_Use_Case_Specifications/F07/UC-002_Enroll_Class_Intake.md) | **Đăng ký đợt mở lớp & Kiểm tra sức chứa (FR-036):**<br>- Chọn đợt mở lớp phù hợp.<br>- Kiểm tra sức chứa theo thời gian thực ($\text{occupancy} < \text{capacity}$) trong transaction nguyên tử (`DEC-05`, `DEC-06`).<br>- Luồng ngoại lệ 6.1: Từ chối khi lớp đầy.<br>- Luồng ngoại lệ 6.2: Ngăn chặn ghi danh trùng lặp (409 Conflict). | `Prototypes/F07/UC-002/UI-01_Class-Enrollment-Form.png`<br>`Prototypes/F07/UC-002/UI-ALT-01` đến `UI-ALT-06` |
| [UC-003_Cancel_Class_Registration.md](D_Use_Case_Specifications/F07/UC-003_Cancel_Class_Registration.md) | **Hủy ghi danh lớp học có lý do bắt buộc (FR-037):**<br>- Giới hạn quyền chỉ cho Admissions Manager & Admin.<br>- Bắt buộc nhập lý do hủy ghi danh tối thiểu 10 ký tự.<br>- Tự động hoàn trả 1 suất học về cho đợt tuyển sinh và ghi log kiểm toán (`DEC-06`). | `Prototypes/F07/UC-003/UI-01_Cancel-Registration-Dialog.png`<br>`Prototypes/F07/UC-003/UI-ALT-01` đến `UI-ALT-05` |

---

### 2.3. Báo Cáo Sử Dụng AI (AI Usage Declaration)

Tuân thủ nghiêm ngặt quy chế trung thực học thuật của môn học, toàn bộ hoạt động tham vấn và trợ giúp từ công cụ AI đã được khai báo chính thức tại [AI_Usage_Report.md](F_Reports/AI_Usage_Report.md):
- **Log ID:** `PA3-AI-55` (Thành viên: Nguyễn Quang Huy).
- **Công cụ & Model:** ChatGPT / OpenAI (GPT-6).
- **Mục tiêu:** Tạo form mẫu đặc tả thiết kế Prototype UI/UX (User Story, UI Components, Validations, Acceptance Criteria) và gợi ý trường dữ liệu phân rã cho F06 và F07.
- **Đóng góp của sinh viên:** Sinh viên trực tiếp định hướng phạm vi đồ án Nexus CRM, đối soát với các quyết định kiến trúc (`DEC-02`, `DEC-05`, `DEC-06`, `DEC-09`), cấu trúc lại Use Case theo chuẩn RUP và trực tiếp hoàn thiện hệ thống Prototype.
- **Minh chứng phiên làm việc:** [Shared Chat Transcript](https://chatgpt.com/share/6aeefa8e-f9d8-83ec-91d0-3c8f50320138) (Evidence ID: để trống).

---

## 3. Đối Soát Tính Chuẩn Xác Kỹ Thuật (Architectural Compliance)

Các tài liệu đặc tả và thiết kế màn hình Prototype đều tuân thủ 100% các quyết định kỹ thuật đã phê duyệt của nhóm (`src/specs/006-pa3-lead-management/` và `Changes.md`):

1. **Kiến trúc Multi-tenancy (`DEC-01`):** Mọi thao tác truy xuất dữ liệu trong cả F06 và F07 đều được ràng buộc bảo mật với tenant hiện hành (`org_id`).
2. **Quy tắc phân vai dữ liệu (`DEC-02`):** Counselor chỉ thao tác trên đối tượng thuộc quyền sở hữu của mình (`owner_id = user.id`), Manager phụ trách đội nhóm, Admin quản trị toàn hệ thống.
3. **Chuẩn hóa thông tin liên lạc (`DEC-03`):** Trường số điện thoại của học viên và phụ huynh bắt buộc qua bộ lọc Regex chuẩn hóa định dạng quốc gia Việt Nam (+84xxxxxxxxx).
4. **Bảo toàn sức chứa lớp học (`DEC-05`, `DEC-06`):** Đăng ký lớp học thực thi lệnh kiểm tra $\text{occupancy} < \text{capacity}$ bên trong transaction nguyên tử cấp cơ sở dữ liệu (`SELECT ... FOR UPDATE`), ngăn chặn triệt để tình trạng race condition ghi danh vượt sĩ số tối đa.
5. **Không chồng chéo lịch hẹn (`DEC-09`):** Cơ chế xếp lịch kiểm tra khoảng thời gian bắt đầu và kết thúc (`start_time`, `end_time`), chặn trùng lặp ca thi/ca học.

---

## 4. Danh Mục Files Đã Bàn Giao & Vị Trí Trong Git

Tất cả các tài nguyên đã được đồng bộ và tổ chức ngăn nắp trên nhánh Git **`docs/pa3-usecase-specs`**:

```text
Nexus_CRM/
├── docs/management/PAs/PA3/
│   ├── C_Use_Case_Model/
│   │   └── Use_Case_Model.md                     <-- Mô hình Use Case hoàn chỉnh (Phần C)
│   ├── D_Use_Case_Specifications/
│   │   ├── F06/                                  <-- 3 file đặc tả Use Case F06
│   │   │   ├── UC-001_Log_Lead_Interaction.md
│   │   │   ├── UC-002_Manage_Follow_Up_Tasks.md
│   │   │   └── UC-003_Schedule_Placement_and_Trial.md
│   │   ├── F07/                                  <-- 3 file đặc tả Use Case F07
│   │   │   ├── UC-001_Convert_Lead_To_Student.md
│   │   │   ├── UC-002_Enroll_Class_Intake.md
│   │   │   └── UC-003_Cancel_Class_Registration.md
│   │   └── Prototypes/                           <-- Hệ thống Prototype PNG & SVG
│   │       ├── F06/                              <-- UI và alternative states F06
│   │       ├── F07/                              <-- UI và alternative states F07
│   │       ├── index.html                        <-- Gallery xem toàn bộ Prototype tương tác
│   │       └── review-states.html
│   ├── F_Reports/
│   │   ├── PA3_Review_Report_NguyenQuangHuy.md   <-- File báo cáo tổng kết này (trong F_Reports)
│   │   ├── AI_Usage_Report.md                    <-- Đã bổ sung log PA3-AI-55
│   │   └── Weekly_Reports/
│   └── PA3_Review_Report_NguyenQuangHuy.md       <-- File báo cáo tổng kết này (trong thư mục gốc PA3)
```

---

## 5. Tình Trạng Git & Các Bước Tiếp Theo (Action Items)

1. **Commit tài liệu:** Ghi nhận commit đồng bộ hóa Part C, Part D và khai báo AI:
   ```cmd
   git add docs/management/PAs/PA3/
   git commit -m "docs(pa3): align use-case model, F06/F07 specifications, prototype links, and AI usage report"
   ```
2. **Cập nhật lên GitHub:** Đẩy nhánh tài liệu lên remote repository:
   ```cmd
   git push origin docs/pa3-usecase-specs
   ```
3. **Mở Pull Request:** Truy cập đường link [Tạo Pull Request trên GitHub](https://github.com/Dai2716/Nexus_CRM/pull/new/docs/pa3-usecase-specs) để gửi Trưởng nhóm (Lê Duy Tài) và Người review (Trần Ngọc Trúc Ly) duyệt và merge vào nhánh `main`.
4. **Nghiệm thu PA3:** Khối lượng công việc phần C (10 điểm), phần D (F06 & F07) và phần F (AI Usage) của bạn đã đạt độ hoàn thiện 100%, sẵn sàng xuất báo cáo PDF khi nhóm tổng hợp nộp bài.
