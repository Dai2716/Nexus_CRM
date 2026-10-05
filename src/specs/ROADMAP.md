# Backend roadmap → specifications

Generated features: `001-backend-spec-workflow` (BE-02), `002-backend-api-contract` (BE-03), `003-backend-foundation` (BE-04–06), `004-staff-identity` (BE-07–10; BE-11–17 not yet implemented). Other names are planned logical destinations; assign the next free number when creating them. Feature specs/plans/tasks precede implementation; mapping does not change task acceptance.

| BE task / title | Dependencies | Artifact destination / state |
|---|---|---|
| BE-00 — Khảo sát repository và xác lập baseline | Không | [Baseline](../../docs/backend/BASELINE.md) — accepted, pre-Spec-Kit evidence |
| BE-01 — Chốt yêu cầu, quyền và các invariant | BE-00 | [Requirements](../../docs/backend/REQUIREMENTS.md) — accepted, pre-Spec-Kit evidence |
| BE-02 — Kiểm tra hoặc khởi tạo Spec Kit đúng vị trí | BE-00, BE-01 | [001 spec](001-backend-spec-workflow/spec.md) / [plan](001-backend-spec-workflow/plan.md) / [tasks](001-backend-spec-workflow/tasks.md) — generated |
| BE-03 — Thống nhất API contract và cách tổ chức backend | BE-01, BE-02 | [002 spec](002-backend-api-contract/spec.md) / [plan](002-backend-api-contract/plan.md) / [tasks](002-backend-api-contract/tasks.md) — generated |
| BE-04 — Cấu hình runtime và health checks | BE-03 | [003 spec](003-backend-foundation/spec.md) / [plan](003-backend-foundation/plan.md) / [tasks](003-backend-foundation/tasks.md) — generated |
| BE-05 — Thiết lập vòng đời DB và migration | BE-04 | [003 spec](003-backend-foundation/spec.md) / [plan](003-backend-foundation/plan.md) / [tasks](003-backend-foundation/tasks.md) — generated |
| BE-06 — Test harness và fixtures độc lập | BE-05 | [003 spec](003-backend-foundation/spec.md) / [plan](003-backend-foundation/plan.md) / [tasks](003-backend-foundation/tasks.md) — generated |
| BE-07 — Schema staff và phiên đăng nhập | BE-06 | [004 spec](004-staff-identity/spec.md) / [plan](004-staff-identity/plan.md) / [tasks](004-staff-identity/tasks.md) — generated |
| BE-08 — Đăng nhập và nhận diện người dùng hiện tại | BE-07 | [004 spec](004-staff-identity/spec.md) / [plan](004-staff-identity/plan.md) / [tasks](004-staff-identity/tasks.md) — generated |
| BE-09 — Đăng xuất và đổi mật khẩu | BE-08 | [004 spec](004-staff-identity/spec.md) / [plan](004-staff-identity/plan.md) / [tasks](004-staff-identity/tasks.md) — generated |
| BE-10 — Middleware xác thực và tài khoản inactive | BE-09 | [004 spec](004-staff-identity/spec.md) / [plan](004-staff-identity/plan.md) / [tasks](004-staff-identity/tasks.md) — generated |
| BE-11 — Permission và data scope dùng chung | BE-10, BE-01 | staff-identity — future extension of 004; not implemented |
| BE-12 — Quản lý tài khoản và hồ sơ nhân viên | BE-11 | staff-identity — future extension of 004; not implemented |
| BE-13 — Teams và membership | BE-12 | staff-identity — future extension of 004; not implemented |
| BE-14 — Audit cho mutation thành công và sự kiện auth | BE-13 | staff-identity — future extension of 004; not implemented |
| BE-15 — API đọc và lọc audit | BE-14 | staff-identity — future extension of 004; not implemented |
| BE-16 — Cấu hình hệ thống tối thiểu đã được chốt | BE-15, BE-01 | staff-identity — future extension of 004; not implemented |
| BE-17 — Bàn giao G1 và kiểm tra full stack cho PA3 | BE-16 | staff-identity — future extension of 004; not implemented |
| BE-18 — Course và program CRUD | BE-11, BE-14, BE-05 | catalog-intakes — planned (not generated) |
| BE-19 — Class intake và capacity | BE-18 | catalog-intakes — planned (not generated) |
| BE-20 — Tìm course và gợi ý bằng luật | BE-19 | catalog-intakes — planned (not generated) |
| BE-21 — Schema lead và tạo lead thủ công | BE-13, BE-14, BE-20 | lead-admissions — planned (not generated) |
| BE-22 — Lead list, detail, edit và archive | BE-21 | lead-admissions — planned (not generated) |
| BE-23 — Phân công và chuyển giao lead | BE-22 | lead-admissions — planned (not generated) |
| BE-24 — Pipeline và stage history | BE-23 | lead-admissions — planned (not generated) |
| BE-25 — Chuyển Enrolled lead thành student | BE-24 | lead-admissions — planned (not generated) |
| BE-26 — Student profile và quyền kế thừa | BE-25 | lead-admissions — planned (not generated) |
| BE-27 — Guardian records và liên kết student | BE-26 | lead-admissions — planned (not generated) |
| BE-28 — Đăng ký lớp an toàn với capacity | BE-19, BE-25 | lead-admissions — planned (not generated) |
| BE-29 — Lịch sử đăng ký và vòng đời registration | BE-28, BE-26 | lead-admissions — planned (not generated) |
| BE-30 — Tạo lịch placement test và trial class | BE-23, BE-19 | care-scheduling — planned (not generated) |
| BE-31 — Lịch theo ngày và kết quả placement/trial | BE-30 | care-scheduling — planned (not generated) |
| BE-32 — Ghi cuộc gọi, tư vấn và notes | BE-23 | care-scheduling — planned (not generated) |
| BE-33 — Tạo và chỉnh sửa follow-up tasks | BE-23, BE-32 | care-scheduling — planned (not generated) |
| BE-34 — Danh sách công việc, complete và overdue | BE-33 | care-scheduling — planned (not generated) |
| BE-35 — Timeline tổng hợp của lead | BE-24, BE-31, BE-32, BE-34 | care-scheduling — planned (not generated) |
| BE-36 — Đọc CSV và Excel an toàn | BE-22, BE-06 | lead-import — planned (not generated) |
| BE-37 — Preview và validation import | BE-36, BE-21, BE-23 | lead-import — planned (not generated) |
| BE-38 — Commit import có tính lặp an toàn | BE-37 | lead-import — planned (not generated) |
| BE-39 — Dashboard KPI cơ bản | BE-24, BE-29 | crm-reports — planned (not generated) |
| BE-40 — Báo cáo course, counselor và Lost Reasons | BE-39 | crm-reports — planned (not generated) |
| BE-41 — Dashboard cá nhân counselor | BE-40, BE-34 | crm-reports — planned (not generated) |
| BE-42 — AI provider adapter và mock có kiểm soát | BE-04, BE-06, BE-11 | email-drafts — planned (not generated) |
| BE-43 — Email draft từ ngữ cảnh lead | BE-42, BE-20, BE-22, BE-31 | email-drafts — planned (not generated) |
| BE-44 — Kiểm tra AI lỗi, quyền và chất lượng bản nháp | BE-43 | email-drafts — planned (not generated) |
| BE-45 — Tích hợp luồng tiếp nhận và chăm sóc lead | BE-17, BE-35, BE-38 | integration-handover — planned (not generated) |
| BE-46 — Tích hợp luồng thử lớp và nhập học | BE-45, BE-27, BE-29, BE-31 | integration-handover — planned (not generated) |
| BE-47 — Tích hợp báo cáo và email draft với frontend | BE-46, BE-41, BE-44 | integration-handover — planned (not generated) |
| BE-48 — Rà soát bảo mật các endpoint đã triển khai | BE-47 | integration-handover — planned (not generated) |
| BE-49 — Kiểm tra hiệu năng theo mục tiêu đã chốt | BE-48, BE-03 | integration-handover — planned (not generated) |
| BE-50 — Chuẩn bị test plan và bộ ca PA5 | BE-47 | integration-handover — planned (not generated) |
| BE-51 — Thực thi test và lập bug reports | BE-50, BE-49 | integration-handover — planned (not generated) |
| BE-52 — Đóng gói runtime và hướng dẫn khởi động sạch | BE-48, BE-51 | integration-handover — planned (not generated) |
| BE-53 — Triển khai môi trường được giao và smoke test | BE-52 | integration-handover — planned (not generated) |
| BE-54 — Diễn tập backup và phục hồi DB | BE-52 | integration-handover — planned (not generated) |
| BE-55 — Tài liệu kiến trúc và API đúng implementation | BE-17, BE-20, BE-24 | integration-handover — planned (not generated) |
| BE-56 — Regression trên bản đã tích hợp cuối | BE-51, BE-53, BE-54, BE-55 | integration-handover — planned (not generated) |
| BE-57 — Hoàn thiện bằng chứng và hồ sơ bàn giao PA5 | BE-56 | integration-handover — planned (not generated) |
| BE-58 — Bàn giao vận hành và kiểm tra kết thúc | BE-57 | integration-handover — planned (not generated) |

BE-02 local checklist IDs T001–T009 map only to BE-02, not nine additional BE tasks. Grouping does not change owners or dependency order. BE-55 can run its first documented iteration before PA4 per the contract; final handover must follow the stated gates.
