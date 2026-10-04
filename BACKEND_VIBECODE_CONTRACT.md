# Hợp đồng Backend Edu CRM

Phiên bản 2.0 · 2026-10-04 · Repository: `Nexus_CRM` · Backend: `src/backend/`.
Đặt file này và `BACKEND_WORKLOG.md` ở repository root. Giữ 59 task BE-00–58; N = Thành Nhân, K = Tuấn Khanh (owner đề xuất, có thể đổi).

## Cách làm việc

1. **Đọc vừa đủ:** đọc phần quy tắc này, “Hiện tại” và lượt gần nhất trong log; tìm đúng mục `BE-xx` rồi đọc task, quyết định và code liên quan. Không đọc lại toàn bộ roadmap/log mỗi lượt. Khi chưa rõ mới tìm thêm theo task ID.
2. **Làm tiếp đúng chỗ:** kiểm tra Git/diff hiện có; hoàn tất task đang dở hoặc chọn task tiếp theo đủ dependency. Tự xử lý việc kỹ thuật thường lệ, chỉ hỏi khi thiếu quyết định nghiệp vụ quan trọng. Giữ stack/cấu trúc hiện có; chưa đọc code thì không đoán framework/DB.
3. **Một task mỗi lượt:** làm trọn phạm vi, chạy kiểm tra cần thiết và sửa lỗi trong task. Task quá lớn thì tách `BE-xx.a/b`. Không mở rộng chức năng hoặc sửa phần không liên quan.
4. **Kiểm tra thật:** ghi lệnh và PASS/FAIL/NOT RUN; ưu tiên happy path, validation, quyền và invariant của task. Không đánh dấu đạt bằng test chưa chạy. Không sửa dữ liệu thật, làm mất thay đổi của đồng đội hay đưa secrets vào code/log.
5. **Kết thúc task:** cập nhật log ngắn, nêu cách kiểm tra và **dừng để người dùng quyết định**: sửa tiếp, làm cộng dồn task kế tiếp, hoặc push. Không tự chạy sang task khác trong cùng lượt. “Tiếp tục”/“làm cộng dồn” sau bàn giao nghĩa là người dùng chấp nhận chuyển bước; không phải yêu cầu push và không phải bằng chứng họ đã tự chạy test.
6. **Giữ tiến độ:** task đạt và được người dùng chấp nhận có thể DONE dù chưa push. Nếu cần review của teammate trước merge thì vẫn ghi review đó pending. “Backend đạt” và “full stack đạt” là hai trạng thái khác nhau.

## Quy tắc Git và push

- Làm trên nhánh dạng **`<loại>/<tên-chức-năng>`**, tên ngắn dạng kebab-case: `feat/lead-management`, `fix/login-validation`, `refactor/crm-service`, `test/lead-permissions`, `docs/backend-guide`, `chore/db-setup`.
- Kiểm tra nhánh trước khi sửa; nếu đang ở `main` thì tạo/chuyển sang nhánh chức năng phù hợp, giữ nguyên thay đổi đang có. Không ép chuyển nhánh khi có xung đột; không reset hard hoặc force push.
- **Không bao giờ push lên `main`**, kể cả đẩy từ nhánh khác sang remote `main`. Luôn xác minh nhánh đích và upstream; không chạy push mù theo upstream có sẵn. Không tự merge vào `main`.
- **Chỉ push khi người dùng yêu cầu.** Có thể cộng dồn nhiều task liên quan trên cùng nhánh. Chưa push không ngăn làm task tiếp theo sau khi người dùng đồng ý; không bắt buộc mỗi task một nhánh/commit.
- Khi được yêu cầu push: rà diff và các task đã duyệt, chạy kiểm tra phù hợp với thay đổi tích lũy, commit đúng phần được giao nếu chưa commit, rồi push nhánh chức năng. Không kèm file/việc chưa được duyệt hoặc thay đổi của người khác.
- Log rõ task nào đã push, nhánh và commit thực tế. Push lỗi thì ghi “chưa push”, không ghi thành công. Push không đồng nghĩa merge hoặc deploy.

## Quy tắc log

- Đầu log chỉ giữ task đang làm/tiếp theo, task đã đạt, các task chưa push, nhánh và blocker. Cập nhật phần này tại chỗ.
- Mỗi lượt thêm một mục khoảng **5–8 dòng**: đã làm gì, file chính, kết quả kiểm tra, điểm cần lưu ý, trạng thái và bước tiếp. Chỉ thêm dòng khi có thông tin cần thiết.
- Ghi quyết định lâu dài như DB/auth strategy, phân quyền, migration hoặc định nghĩa KPI vào “Cần nhớ”; còn lại tóm tắt trong lượt tương ứng.
- **Không xóa hết hoặc ghi đè lịch sử các lượt.** Không che lỗi/test fail. Cần đính chính thì ghi thêm; chỉ rút gọn lịch sử cũ khi người dùng yêu cầu, giữ task, thay đổi, kết quả và vấn đề còn mở.
- Prompt/output AI, terminal dài và diff đầy đủ không dán vào log; giữ ở chat/evidence riêng và trỏ tới khi cần cho báo cáo. Không bịa đường dẫn, người review hoặc bằng chứng.

## Cách dùng

Prompt đầu: `Đọc quy tắc đầu BACKEND_VIBECODE_CONTRACT.md và phần Hiện tại của BACKEND_WORKLOG.md. Làm BE-00, kiểm tra, ghi log rồi dừng.`
Lượt sau: `Tiếp tục task kế tiếp, chưa push.` hoặc `Sửa lại BE-xx theo nhận xét…` hoặc `Push các task đã duyệt lên feat/ten-chuc-nang.`
Trạng thái: **TODO → DOING → REVIEW → DONE**; **BLOCKED** nếu bị chặn. Task không xuất hiện trong danh sách đã làm mặc định TODO. Khi người dùng cho làm tiếp, ghi nhận quyết định ở lượt mới và chọn task đủ dependency.

## A — Khảo sát và nền tảng

### BE-00 — Khảo sát repository và xác lập baseline
- **Owner:** N. **Phụ thuộc:** Không.
- **Làm:** Đọc package.json/lockfile, app/server, DB scripts, auth/scope/crud và config; kiểm tra Git và route hiện có. Ghi stack, module system, scripts thật, biến môi trường theo tên, phần skeleton và phần đã chạy. Khởi tạo worklog nếu chưa có.
- **Đạt khi:** Có inventory có căn cứ và command map; thử các lệnh baseline khả dụng, ghi cả lỗi có sẵn. Không có source hoặc không có DB phải được ghi rõ.
- **Giới hạn:** Chưa cài lại project, chọn DB mới hoặc viết endpoint.

### BE-01 — Chốt yêu cầu, quyền và các invariant
- **Owner:** K. **Phụ thuộc:** BE-00.
- **Làm:** Lập mapping G1–G9 sang use cases; chốt các quyết định trong Ghi chú nghiệp vụ cuối file dựa trên nguồn và repo. Viết role/action/scope matrix; quy tắc stage, duplicate, enrollment/capacity, KPI. Ghi câu hỏi còn mở và đánh dấu task bị ảnh hưởng.
- **Đạt khi:** Mỗi nhóm chức năng có actor, đầu vào, đầu ra và điều kiện lỗi; quy tắc chưa rõ có ID quyết định, không lẫn với yêu cầu PA1 đã chốt.
- **Giới hạn:** Không yêu cầu người dùng quyết định những chi tiết kỹ thuật có thể tự giải quyết.

### BE-02 — Kiểm tra hoặc khởi tạo Spec Kit đúng vị trí
- **Owner:** N. **Phụ thuộc:** BE-00, BE-01.
- **Làm:** Kiểm tra Spec Kit đã tồn tại chưa; dùng workflow/version thực tế để thiết lập trong /src. Bổ sung constitution phù hợp scope và mapping task này sang specs/plans/tasks; ghi cách khởi tạo spec của từng feature trước khi code.
- **Đạt khi:** Artifacts được sinh hoặc cập nhật thật trong /src, không có hai bản constitution mâu thuẫn. Lệnh/tool đã dùng và training còn thiếu được ghi đúng.
- **Giới hạn:** Không bịa artifacts đã sinh hoặc coi hợp đồng này thay thế Spec Kit.

### BE-03 — Thống nhất API contract và cách tổ chức backend
- **Owner:** K. **Phụ thuộc:** BE-01, BE-02.
- **Làm:** Lập OpenAPI hoặc định dạng contract sẵn có: URL/version, ID, pagination, filtering/sort allowlist, errors, auth, timezone. Chốt cách routes gọi logic/DB theo repo; ghi resource/schema dự kiến, frontend dependency và NFR có số đo do nhóm duyệt.
- **Đạt khi:** Có ví dụ success/error và quy tắc 401/403/404/409 nhất quán; frontend có thể hiểu và góp ý; đánh dấu endpoint planned và implemented riêng.
- **Giới hạn:** Không tạo hàng loạt endpoint rỗng hay đổi framework.

### BE-04 — Cấu hình runtime và health checks
- **Owner:** N. **Phụ thuộc:** BE-03.
- **Làm:** Hoàn thiện env.js, app.js, server.js và .env.example: validate config, startup/shutdown, error handler, request ID, log redaction, body limit. Tách liveness và readiness DB theo cấu trúc hiện tại.
- **Đạt khi:** Thiếu cấu hình cần thiết fail rõ; app boot được; DB lỗi làm readiness fail mà không lộ credentials; đóng server/pool sạch.
- **Giới hạn:** Chỉ nền tảng HTTP; không thêm nghiệp vụ CRM.

### BE-05 — Thiết lập vòng đời DB và migration
- **Owner:** K. **Phụ thuộc:** BE-04.
- **Làm:** Kiểm tra pool/migrate/schema/seed; thiết lập versioned migrations bằng engine đang dùng. Phân biệt schema mới, nâng schema có dữ liệu, seed dev/test và production. Chặn reset/drop tự động ngoài test DB.
- **Đạt khi:** Migrate DB sạch thành công; chạy lần hai không phá dữ liệu; migration lỗi có hành vi phục hồi được ghi rõ; không sửa migration đã áp dụng dùng chung.
- **Giới hạn:** Không tạo toàn bộ bảng nghiệp vụ ngay trong một task.

### BE-06 — Test harness và fixtures độc lập
- **Owner:** N. **Phụ thuộc:** BE-05.
- **Làm:** Thiết lập test runner phù hợp dependency hiện có; tạo test DB guard, fixtures synthetic và helper request/auth. Ghi scripts chính xác cho unit/integration, cleanup và CWD. Có baseline health/error test.
- **Đạt khi:** Test chạy lặp lại ổn định; không đụng DB dùng chung; fixture không chứa dữ liệu thật; baseline failure được phân biệt với lỗi task.
- **Giới hạn:** Không xây framework test tùy biến hoặc mock toàn bộ DB.

## B — Identity và quản trị G1

### BE-07 — Schema staff và phiên đăng nhập
- **Owner:** K. **Phụ thuộc:** BE-06.
- **Làm:** Tạo migration nền tảng users/roles, teams/membership đủ cho scope và session/token storage theo auth strategy đã chốt; constraints tài khoản, password hash, active state. Tạo admin/bootstrap và fixtures nhiều role qua cơ chế an toàn.
- **Đạt khi:** Account unique theo chuẩn hóa đã chốt; DB không lưu plaintext password; seed dev chạy lại không sinh trùng hoặc reset password thật; rollback không mất dữ liệu ngoài test.
- **Giới hạn:** Chưa triển khai login controller hoặc public registration.

### BE-08 — Đăng nhập và nhận diện người dùng hiện tại
- **Owner:** N. **Phụ thuộc:** BE-07.
- **Làm:** Hoàn thiện login, session/token issuance và endpoint người dùng hiện tại nếu frontend cần. Kiểm tra password bằng thư viện hiện có; giới hạn login; lỗi credential thống nhất; response không trả hash.
- **Đạt khi:** Đúng/sai mật khẩu, inactive user, input lỗi, không tồn tại, quá giới hạn đều đúng contract; phiên hợp lệ trả đúng identity; test không dựa vào auth bypass.
- **Giới hạn:** Không thêm social login, MFA hay forgot-password ngoài scope.

### BE-09 — Đăng xuất và đổi mật khẩu
- **Owner:** N. **Phụ thuộc:** BE-08.
- **Làm:** Implement logout/revoke và change password có xác thực mật khẩu cũ; rotation/revocation/expiry theo auth strategy. Làm rõ phiên nào còn hiệu lực sau thay đổi; xử lý refresh nếu hệ thống đã chọn dùng refresh.
- **Đạt khi:** Logout khiến phiên mục tiêu không dùng được; mật khẩu cũ không login sau đổi; session/token hết hạn bị chặn; không để password trong audit/log.
- **Giới hạn:** Không gọi logout thành công nếu chỉ xóa token ở frontend mà server vẫn coi phiên cần revoke là hợp lệ.

### BE-10 — Middleware xác thực và tài khoản inactive
- **Owner:** N. **Phụ thuộc:** BE-09.
- **Làm:** Áp middleware xác thực thống nhất cho routes private; server lấy identity tin cậy, không nhận role từ client. Kiểm tra revoked/expired sessions và trạng thái tài khoản. Cập nhật response lỗi.
- **Đạt khi:** Thiếu, giả mạo, hết hạn, revoked và inactive đều bị từ chối; public health/login vẫn đúng; nếu dùng cookie, có cấu hình cookie và CSRF strategy đúng kiến trúc.
- **Giới hạn:** Chưa triển khai mọi scope resource; không coi CORS là authorization.

### BE-11 — Permission và data scope dùng chung
- **Owner:** N. **Phụ thuộc:** BE-10, BE-01.
- **Làm:** Hoàn thiện middleware/helpers quyền và scope.js theo matrix. Định nghĩa quyền action, team/owner scoping, protected fields và cách áp scope vào query/mutation/child resources. Thêm fixtures hai team, counselor khác owner.
- **Đạt khi:** Tests ma trận cho allowed/denied và mặc định deny; đổi ID/resource hoặc truyền role/owner trái phép không vượt scope; helper không thể bị bỏ qua bằng filter query.
- **Giới hạn:** Các endpoint mới vẫn phải tự được kiểm tra quyền, không xem helper là bằng chứng đủ.

### BE-12 — Quản lý tài khoản và hồ sơ nhân viên
- **Owner:** N. **Phụ thuộc:** BE-11.
- **Làm:** Admin tạo/list/edit/deactivate staff; hỗ trợ hồ sơ cá nhân theo spec. Whitelist trường self-edit; xử lý role change, session invalidation, bảo vệ admin cuối và tài khoản đang được tham chiếu theo quyết định đã chốt.
- **Đạt khi:** Admin được phép, Manager/Counselor bị chặn các thao tác admin; self-edit không nâng role; deactivate có hiệu lực; tài khoản trùng trả lỗi đúng.
- **Giới hạn:** Không hard-delete lịch sử người dùng, không mở public signup.

### BE-13 — Teams và membership
- **Owner:** K. **Phụ thuộc:** BE-12.
- **Làm:** Thêm migration nếu cần; CRUD/active state team, gán manager và counselor theo model đã chốt. Validate staff active, membership, quyền chuyển nhóm; xác định tác động đến scope của dữ liệu có sẵn.
- **Đạt khi:** Thêm/bỏ thành viên đúng; team ngoài phạm vi không truy cập được; membership mâu thuẫn bị chặn; thay membership không gây rò dữ liệu hoặc orphan ownership.
- **Giới hạn:** Không âm thầm chuyển toàn bộ lead của nhân viên; việc đó phải theo quy tắc BE-23.

### BE-14 — Audit cho mutation thành công và sự kiện auth
- **Owner:** N. **Phụ thuộc:** BE-13.
- **Làm:** Tạo audit storage/service; ghi actor, action, target, timestamp, request ID và thay đổi đã lọc nhạy cảm. Gắn vào auth/users/teams đã có; cung cấp cách gọi trong transaction cho module sau. Tách sự kiện thất bại khỏi mutation thành công.
- **Đạt khi:** Rollback không có audit giả thành công; auth event đúng loại; password/token không xuất hiện; endpoint nghiệp vụ không cho client sửa actor hay audit.
- **Giới hạn:** Chưa xây dashboard audit hoặc ghi toàn bộ request body.

### BE-15 — API đọc và lọc audit
- **Owner:** N. **Phụ thuộc:** BE-14.
- **Làm:** Implement audit list/detail cần thiết, pagination và filter actor/action/entity/time trong audit.routes.js; cấp quyền theo matrix, tối thiểu Admin. Thiết kế index cho query thực tế.
- **Đạt khi:** Người không có quyền không đọc được; filter/date/page nhất quán; không có API sửa/xóa audit cho staff thường; dữ liệu nhạy cảm đã được lược bỏ.
- **Giới hạn:** Không thêm search engine hoặc log analytics ngoài scope.

### BE-16 — Cấu hình hệ thống tối thiểu đã được chốt
- **Owner:** K. **Phụ thuộc:** BE-15, BE-01.
- **Làm:** Implement đúng các trường settings đã có use case được duyệt, hoặc ghi nhóm đã làm rõ phạm vi thành cấu hình môi trường. Validate allowlist/type; quyền đọc/ghi và audit. Không nhận key tùy ý.
- **Đạt khi:** Admin đổi trường được phép; role khác bị chặn; giá trị lỗi bị từ chối; settings không lộ secret và không âm thầm đổi diễn giải dữ liệu cũ.
- **Giới hạn:** Nếu chưa chốt fields thì BLOCKED phần này; không tự invent settings chỉ để đủ G1.

### BE-17 — Bàn giao G1 và kiểm tra full stack cho PA3
- **Owner:** N. **Phụ thuộc:** BE-16.
- **Làm:** Bàn giao auth/users/teams/permissions/audit/settings API, fixtures và ví dụ cho frontend. Chạy một vòng workflow G1 với UI khi sẵn có; đối chiếu spec/plan/tasks, ghi lỗi tích hợp nhỏ trong scope.
- **Đạt khi:** Backend acceptance G1 có evidence; demo UI thực tế hoặc ghi rõ FRONTEND_PENDING. Chỉ đánh dấu mốc PA3 đạt khi toàn nhóm chức năng đã end-to-end.
- **Giới hạn:** Không tự code toàn bộ frontend; không tuyên bố PA3 xong từ Postman.

## C — Catalog và admissions core G2–G5

### BE-18 — Course và program CRUD
- **Owner:** K. **Phụ thuộc:** BE-11, BE-14, BE-05.
- **Làm:** Tạo schema/migration và API course/program đúng model: level, duration, tuition, needs và visibility. Validate dữ liệu; apply permissions; audit mutation; tránh xóa course đã được tham chiếu.
- **Đạt khi:** Tạo/sửa/ẩn/xem đúng; phí hoặc thời lượng sai bị chặn; counselor chỉ có quyền đã chốt; course ẩn không bị dùng sai trong đăng ký mới.
- **Giới hạn:** Không thêm môn học, giáo viên, nội dung học hoặc thu học phí.

### BE-19 — Class intake và capacity
- **Owner:** K. **Phụ thuộc:** BE-18.
- **Làm:** Tạo schema/API intake: course, start date, schedule, capacity, trạng thái hiển thị. Trả thông tin chỗ trống theo nguồn registration sẽ tích hợp; chốt cách khóa/cập nhật capacity.
- **Đạt khi:** FK/date/capacity hợp lệ; không giảm capacity dưới số chỗ đang chiếm; class khác course hoặc bị ẩn xử lý đúng. Trước BE-28, occupancy chỉ được tính từ dữ liệu thật hiện có, không ghi giả.
- **Giới hạn:** Chưa xây quy trình đăng ký và không làm lịch học LMS.

### BE-20 — Tìm course và gợi ý bằng luật
- **Owner:** K. **Phụ thuộc:** BE-19.
- **Làm:** Thêm search/filter theo level, nhu cầu, lịch và visibility; pagination/sort. Implement rule-based suggestions có lý do ngắn và fallback khi thiếu thông tin theo rules được chốt.
- **Đạt khi:** Kết quả filter giao nhau đúng, sort ổn định, không có match trả danh sách rỗng/hướng dẫn đúng; suggestion không giới thiệu lớp đã đầy nếu rule cấm.
- **Giới hạn:** Không dùng LLM cho rule-based suggestions và không gọi đây là tính năng AI chính.

### BE-21 — Schema lead và tạo lead thủ công
- **Owner:** K. **Phụ thuộc:** BE-13, BE-14, BE-20.
- **Làm:** Thêm lead, contact info, source, proficiency, learning needs, course interests và ownership theo model. Xây service chuẩn hóa/duplicate dùng chung cho create/import. Default stage New và scope nguồn tạo theo matrix.
- **Đạt khi:** Happy path, thiếu thông tin bắt buộc, phone/email trùng và hai request đồng thời được xử lý; user không thể tự gán trái phép team/owner/stage; không lộ lead ngoài scope qua lỗi duplicate.
- **Giới hạn:** Chưa triển khai import, chuyển stage hay conversion.

### BE-22 — Lead list, detail, edit và archive
- **Owner:** K. **Phụ thuộc:** BE-21.
- **Làm:** Implement lead list/detail/update và delete/archive nếu được duyệt; search/filter theo source/level/needs/course/stage/owner; pagination. Reuse duplicate service, audit và query scope.
- **Đạt khi:** List/count/detail/update cùng scope; update không ghi đè protected fields; dữ liệu trùng được kiểm tra như create; archive bảo toàn lịch sử và xử lý links.
- **Giới hạn:** Không cho generic update sửa trực tiếp stage hoặc owner.

### BE-23 — Phân công và chuyển giao lead
- **Owner:** K. **Phụ thuộc:** BE-22.
- **Làm:** API assign/reassign cho Admin/Manager đúng team; validate counselor active/membership. Quyết định cập nhật task/appointment ownership khi chuyển giao được thể hiện rõ trong service, audit và transaction.
- **Đạt khi:** Giao sai team/inactive bị chặn; ownership mới có hiệu lực; chủ cũ mất quyền theo rule; concurrent assignment dùng conflict/version hoặc chiến lược nhất quán được test.
- **Giới hạn:** Không tự thêm thuật toán auto-assignment hoặc gửi thông báo.

### BE-24 — Pipeline và stage history
- **Owner:** K. **Phụ thuộc:** BE-23.
- **Làm:** Implement controlled transition service và API xem stage/history; đủ sáu stage. Enforce Lost Reason và bảng chuyển; lưu actor, time, from/to/reason trong transaction với lead update. Route mọi thay đổi stage qua service này.
- **Đạt khi:** Lost thiếu reason fail; chuyển hợp lệ tạo đúng một history; invalid/concurrent/retry không sinh lịch sử sai; lead ngoài scope bị chặn; Chỉ mở public transition sang Enrolled khi đã đủ điều kiện nghiệp vụ. Nếu cần registration nguyên tử, hoàn tất transition primitive ở đây, giữ public transition đó bị chặn cho đến BE-28 và ghi acceptance G4 còn chờ BE-28.
- **Giới hạn:** Không cho client sửa lịch sử, tự thêm stage hoặc bypass bằng PATCH lead.

### BE-25 — Chuyển Enrolled lead thành student
- **Owner:** K. **Phụ thuộc:** BE-24.
- **Làm:** Tạo migration student liên kết lead và conversion service. Chỉ mở API độc lập nếu BE-01 cho phép; nếu cần registration nguyên tử thì đây là primitive nội bộ nhận transaction, endpoint tổng thể thuộc BE-28. Validate eligibility theo nghĩa Enrolled đã chốt; chuyển dữ liệu cần thiết; tái sử dụng student khi phù hợp; transaction và idempotency chống tạo trùng.
- **Đạt khi:** Lead chưa đủ điều kiện bị chặn; gọi lặp/đồng thời chỉ tạo một student hợp lệ; DB lỗi rollback sạch; scope và audit đúng. Nếu rule yêu cầu registration cùng transaction, test primitive trong transaction ở task này; đánh dấu task chuẩn bị DONE sau review, nhưng chức năng conversion end-to-end chỉ đạt sau BE-28. Không tạo dependency ngược BE-25 → BE-28.
- **Giới hạn:** Không tạo tài khoản đăng nhập cho student hoặc sao chép dữ liệu guardian tùy ý.

### BE-26 — Student profile và quyền kế thừa
- **Owner:** K. **Phụ thuộc:** BE-25.
- **Làm:** API student list/detail/update contact; trả liên kết lead và lịch sử enrollment qua query riêng hoặc reference. Áp scope qua ownership đã chốt, handle reassign/archive và trường bảo vệ.
- **Đạt khi:** Lead chủ sở hữu thay đổi thì quyền student theo rule; user ngoài scope không đọc/sửa được; contact invalid bị chặn; không mất liên kết nguồn khi sửa.
- **Giới hạn:** Không mở API student self-service hoặc bảng điểm.

### BE-27 — Guardian records và liên kết student
- **Owner:** K. **Phụ thuộc:** BE-26.
- **Làm:** Tạo guardian và quan hệ student–guardian; thêm/sửa/link/unlink theo use cases. Chốt primary contact/relationship nếu cần; validate dữ liệu và bảo vệ dữ liệu dùng chung.
- **Đạt khi:** Một guardian liên kết nhiều student không làm lộ student khác scope; link trùng bị chặn; unlink không xóa người giám hộ của student khác; update được audit.
- **Giới hạn:** Không tạo tài khoản guardian hoặc mở toàn bộ danh bạ cho counselor.

### BE-28 — Đăng ký lớp an toàn với capacity
- **Owner:** K. **Phụ thuộc:** BE-19, BE-25.
- **Làm:** Tạo registration/enrollment schema và service/API theo rule đã chốt; kiểm tra student/intake/course/status; giữ uniqueness và seat capacity bằng transaction/locking hoặc DB mechanism phù hợp. Tích hợp quy tắc Enrolled của BE-25 nếu cần.
- **Đạt khi:** Hai request giành chỗ cuối chỉ một thành công; lặp request không tạo hai registration; class đầy/ẩn và student ngoài scope bị chặn; lỗi giữa chừng rollback registration và seat.
- **Giới hạn:** Không dùng count-then-insert không bảo vệ race; không thêm payment.

### BE-29 — Lịch sử đăng ký và vòng đời registration
- **Owner:** K. **Phụ thuộc:** BE-28, BE-26.
- **Làm:** API lịch sử theo student/course/intake; hoàn thiện registration counts/available seats trong catalog. Nếu cancellation được duyệt, implement cancel và quy tắc trả chỗ, tránh hard-delete lịch sử.
- **Đạt khi:** History đúng thứ tự/scope; enrollment counts không tính sai registration đã hủy; cancel lặp không tăng chỗ nhiều lần; giảm capacity không làm dữ liệu bất hợp lệ.
- **Giới hạn:** Hủy đăng ký là nhánh có điều kiện theo BE-01, không mặc định thêm refund.

## D — Lịch, tương tác và import G3 G6 G7

### BE-30 — Tạo lịch placement test và trial class
- **Owner:** K. **Phụ thuộc:** BE-23, BE-19.
- **Làm:** Schema/API tạo appointment cho lead, counselor và loại placement/trial, course/intake nếu áp dụng; Scheduled mặc định. Validate thời gian, timezone, liên kết và xung đột theo rule đã duyệt.
- **Đạt khi:** Tạo đúng múi giờ; tham chiếu sai scope bị chặn; khoảng giờ lỗi/trùng bị xử lý nhất quán; nếu cấm booking trùng thì hai request đồng thời cũng không vượt rule.
- **Giới hạn:** Không tích hợp Google Calendar hoặc tự gửi reminder.

### BE-31 — Lịch theo ngày và kết quả placement/trial
- **Owner:** K. **Phụ thuộc:** BE-30.
- **Làm:** API lịch theo ngày/staff, update/reschedule, Completed/Cancelled, results và comments. Đặt trường kết quả theo loại appointment và quyết định xử lý khi lead reassigned.
- **Đạt khi:** Lọc ngày ở ranh giới timezone đúng; trạng thái/kết quả sai bị chặn; lịch ngoài scope không lộ; completed/cancelled được audit và chuyển trạng thái đúng rule.
- **Giới hạn:** Không tự đưa lead lên Enrolled chỉ vì completed trial.

### BE-32 — Ghi cuộc gọi, tư vấn và notes
- **Owner:** K. **Phụ thuộc:** BE-23.
- **Làm:** Tạo activity schema/service/API cho calls, consultations, notes theo lead; actor/time/type/content có validation, giới hạn độ dài và quy tắc sửa/xóa đã chốt.
- **Đạt khi:** Lead hợp lệ có activity; sai scope bị chặn; actor không bị giả mạo; plain text/escaping contract tránh lưu rồi render HTML nguy hiểm; mutation có audit cần thiết.
- **Giới hạn:** Không biến activity thành audit log thay thế hoặc ghi âm cuộc gọi.

### BE-33 — Tạo và chỉnh sửa follow-up tasks
- **Owner:** N. **Phụ thuộc:** BE-23, BE-32.
- **Làm:** Tạo task schema/API với lead, assignee, deadline, priority, status; validate assignment theo quyền/team và xử lý reassignment như BE-23 đã chốt.
- **Đạt khi:** Tạo/sửa đúng; deadline/priority lỗi và assignee ngoài scope bị chặn; không cho user tạo task để xem lead của người khác; owner/actor đúng.
- **Giới hạn:** Không thêm notifications, scheduler hoặc recurring tasks.

### BE-34 — Danh sách công việc, complete và overdue
- **Owner:** N. **Phụ thuộc:** BE-33.
- **Làm:** API task list/filter theo người phụ trách, status, priority, due date; complete/reopen nếu được duyệt. Tính overdue dựa trên deadline và trạng thái chưa hoàn thành, không duy trì cờ dễ lệch.
- **Đạt khi:** Boundary deadline/timezone đúng; completed không overdue; complete lặp có kết quả nhất quán; counselor chỉ thấy task và dữ liệu lead thuộc scope phù hợp.
- **Giới hạn:** Không dùng cron chỉ để gắn cờ overdue.

### BE-35 — Timeline tổng hợp của lead
- **Owner:** N. **Phụ thuộc:** BE-24, BE-31, BE-32, BE-34.
- **Làm:** Tạo read model/API timeline cho interaction và sự kiện tuyển sinh đã được duyệt; hợp nhất activity, stage, appointment/task nếu spec yêu cầu. Thống nhất timestamp, type, ID và pagination ổn định.
- **Đạt khi:** Không trùng/mất entry giữa các trang trong dataset test; thứ tự hòa timestamp ổn định; chỉ hiện sự kiện user được phép đọc; không trả dữ liệu audit nhạy cảm.
- **Giới hạn:** Không dựng event bus hoặc event-sourcing architecture.

### BE-36 — Đọc CSV và Excel an toàn
- **Owner:** K. **Phụ thuộc:** BE-22, BE-06.
- **Làm:** Tạo parser/import adapter dùng thư viện thực tế: CSV encoding/headers và Excel .xlsx. Giới hạn bytes/rows/sheets và lỗi định dạng; template cột, mapping có kiểm soát. Không evaluate công thức hay macro.
- **Đạt khi:** Đọc file mẫu CSV/.xlsx hợp lệ; sai header, rỗng, quá lớn, định dạng giả và cell bất thường trả lỗi có row/column; không ghi DB.
- **Giới hạn:** Parser chỉ tạo dữ liệu trung gian; .xls cũ chưa thuộc baseline.

### BE-37 — Preview và validation import
- **Owner:** K. **Phụ thuộc:** BE-36, BE-21, BE-23.
- **Làm:** Xây preview endpoint/service: chuẩn hóa, row errors, duplicate trong file/DB, scope và proposed assignment. Chốt all-or-nothing hoặc partial policy có căn cứ; định danh preview/checksum và quyền sở hữu batch.
- **Đạt khi:** Preview không tạo lead; duplicate ngoài quyền chỉ báo đủ để xử lý, không lộ contact; row counts/errors nhất quán; batch người khác không truy cập được.
- **Giới hạn:** Không tự merge contact/overwrite record đang có.

### BE-38 — Commit import có tính lặp an toàn
- **Owner:** K. **Phụ thuộc:** BE-37.
- **Làm:** Implement commit theo policy đã chốt với batch size nhỏ có giới hạn; revalidate quyền/duplicates lúc commit; chống replay bằng batch identity/idempotency; audit batch và trả tổng success/error.
- **Đạt khi:** Commit lặp không nhân đôi lead; dữ liệu đổi sau preview được phát hiện; mất quyền sau preview bị chặn; rollback hoặc partial result đúng policy và test concurrency.
- **Giới hạn:** Không xây background job queue nếu file giới hạn xử lý đồng bộ đủ dùng.

## E — Báo cáo và AI G8 G9

### BE-39 — Dashboard KPI cơ bản
- **Owner:** K. **Phụ thuộc:** BE-24, BE-29.
- **Làm:** Implement new leads theo thời gian, counts by stage và conversion theo định nghĩa DEC đã chốt. Query aggregation trong scope, zero denominator, date boundaries; có fixture tính tay để đối chiếu.
- **Đạt khi:** Expected/actual khớp dataset biết trước; data ngoài team không ảnh hưởng kết quả; không đếm trùng do joins; denominator 0 không gây lỗi.
- **Giới hạn:** Không gọi conversion là win probability hoặc dự đoán AI.

### BE-40 — Báo cáo course, counselor và Lost Reasons
- **Owner:** K. **Phụ thuộc:** BE-39.
- **Làm:** Implement enrollments by course, lost reason summary và counselor assigned/outcome comparison; thống nhất giai đoạn thời gian, current owner hay owner-at-event và registration status.
- **Đạt khi:** Số tổng và chi tiết đối chiếu được; reassigned/reopened/cancelled không bị tính sai theo DEC; filter và role scope giữ nguyên trên mọi endpoint.
- **Giới hạn:** Không thêm doanh thu thực thu khi chưa có nghiệp vụ thanh toán.

### BE-41 — Dashboard cá nhân counselor
- **Owner:** N. **Phụ thuộc:** BE-40, BE-34.
- **Làm:** Expose personal results, upcoming/overdue tasks và follow-up liên quan bằng endpoints/composition phù hợp; reuse query semantics, không hardcode một dashboard trả toàn bộ tổ chức.
- **Đạt khi:** Đổi counselor ID trong request không xem được người khác; counts khớp task list/detail; empty state rõ; manager scope được phân biệt với counselor.
- **Giới hạn:** Không sao chép business rules KPI sang một implementation khác.

### BE-42 — AI provider adapter và mock có kiểm soát
- **Owner:** N. **Phụ thuộc:** BE-04, BE-06, BE-11.
- **Làm:** Implement adapter theo provider/SDK thực tế đã chọn: config server-side, schema subject/body, timeout, giới hạn input/output và lỗi provider. Tạo mock deterministic chỉ cho test/dev rõ nhãn; bật/tắt AI rõ ràng.
- **Đạt khi:** Không có key thì endpoint AI báo chưa khả dụng trong khi CRM vẫn chạy; mock có nhãn và không được coi là live; key không vào response/log; timeout/schema error được kiểm tra.
- **Giới hạn:** Chưa gọi AI với dữ liệu lead thật; không tự cài provider khác khi chưa có quyết định.

### BE-43 — Email draft từ ngữ cảnh lead
- **Owner:** N. **Phụ thuộc:** BE-42, BE-20, BE-22, BE-31.
- **Làm:** Implement draft API nhận lead ID, purpose, language, tone và lựa chọn context có whitelist. Server tự lấy lead/course/schedule trong scope, gửi tối thiểu cần thiết; prompt không bịa học phí/lịch. Trả subject/body để frontend sửa/copy; regenerate dùng cùng flow.
- **Đạt khi:** Đủ consultation, appointment confirmation, trial reminder, follow-up; đúng language/tone contract; thiếu context có xử lý rõ; user ngoài scope bị chặn trước provider call.
- **Giới hạn:** Không tự gửi email, không cần lưu draft vào DB nếu chưa có use case.

### BE-44 — Kiểm tra AI lỗi, quyền và chất lượng bản nháp
- **Owner:** N. **Phụ thuộc:** BE-43.
- **Làm:** Test input quá dài, prompt injection trong notes, provider fail/timeout/rate limit, malformed output và quota per-user. Kiểm tra context synthetic biết trước; chạy smoke live giới hạn khi có cấu hình được phép; human review nội dung.
- **Đạt khi:** Dữ liệu lead không trở thành chỉ dẫn cấp hệ thống; output không thực thi hành động; không bịa thông tin quan trọng; failure không giả success; live evidence tách khỏi mock, chưa chạy thì NOT RUN.
- **Giới hạn:** Không tuyên bố loại bỏ hoàn toàn prompt injection; không gửi email hay contact thật để test.

## F — Tích hợp, kiểm thử và bàn giao

### BE-45 — Tích hợp luồng tiếp nhận và chăm sóc lead
- **Owner:** N. **Phụ thuộc:** BE-17, BE-35, BE-38.
- **Làm:** Bàn giao API và fixtures cho frontend; chạy flow tạo/import → assign → contact/consult → note/task → timeline bằng UI và DB. Kiểm tra auth, error mapping và quyền khi đổi tài khoản.
- **Đạt khi:** Lead được lưu thật, owner đúng, lịch sử/task hiển thị đúng; counselor khác bị chặn; FE chưa sẵn thì ghi backend pass riêng và full-stack pending.
- **Giới hạn:** Chỉ sửa integration defects trong flow này; lỗi lớn tách BUG task.

### BE-46 — Tích hợp luồng thử lớp và nhập học
- **Owner:** K. **Phụ thuộc:** BE-45, BE-27, BE-29, BE-31.
- **Làm:** Chạy appointment → result → course suggestion → stage Enrolled theo rule → student/guardian → registration/history. Test intake gần đầy và một rollback để kiểm tra dữ liệu liên quan.
- **Đạt khi:** Student không trùng, registration/capacity/history nhất quán, guardian đúng scope; có evidence UI/API/DB, không dùng fixture để giả thao tác thành công.
- **Giới hạn:** Không thêm payment hoặc tự thay stage semantics để demo dễ hơn.

### BE-47 — Tích hợp báo cáo và email draft với frontend
- **Owner:** N. **Phụ thuộc:** BE-46, BE-41, BE-44.
- **Làm:** Chạy manager reports và counselor personal dashboard trên dữ liệu flow trước; generate/edit/regenerate/copy email draft ở UI. Đối chiếu số liệu và thông tin course/appointment trong email.
- **Đạt khi:** KPI khớp dữ liệu đã tạo; role đổi đúng phạm vi; provider fail có UI state rõ; edit/copy không kích hoạt gửi mail; mock/live được ghi đúng.
- **Giới hạn:** Không tự bổ sung draft persistence chỉ vì UI đang giữ draft local.

### BE-48 — Rà soát bảo mật các endpoint đã triển khai
- **Owner:** N. **Phụ thuộc:** BE-47.
- **Làm:** Kiểm tra theo routes thật: IDOR/cross-team, nested resources, mass assignment, SQL injection, pagination/body/upload limits, secrets và auth lifecycle. Review CORS/cookie/CSRF theo kiến trúc; tra dependency risk nếu có dữ liệu/công cụ phù hợp.
- **Đạt khi:** Có test âm tính cho read/write/report/import/AI; không lộ PII/secret trong error/log. Lỗi tìm thấy có BUG ID, reproduction, mức độ và task sửa; không scan hệ thống ngoài quyền.
- **Giới hạn:** Task rà soát không gộp mọi remediation lớn; tách task con và chặn release khi còn lỗi nghiêm trọng.

### BE-49 — Kiểm tra hiệu năng theo mục tiêu đã chốt
- **Owner:** K. **Phụ thuộc:** BE-48, BE-03.
- **Làm:** Đo lead list, timeline, dashboard và import giới hạn trên synthetic dataset có kích thước công khai; ghi môi trường, concurrency, p95 và query count theo NFR. Sửa index/N+1 cụ thể nếu có bằng chứng.
- **Đạt khi:** Có số đo trước/sau thật; pagination bounded; timeout/pool hành xử ổn; AI latency đo riêng. Nếu thiếu NFR thì ghi giả định cần chốt, không invent SLA của báo cáo.
- **Giới hạn:** Không benchmark bên ngoài hoặc thêm cache/queue chỉ để làm kiến trúc phức tạp.

### BE-50 — Chuẩn bị test plan và bộ ca PA5
- **Owner:** N. **Phụ thuộc:** BE-47.
- **Làm:** Phối hợp toàn nhóm chọn ít nhất 5 use cases đã đặc tả, mỗi use case ít nhất 10 ca có giá trị; đảm bảo có AI feature. Review/refine test sinh bởi Spec Kit; ghi preconditions, data, steps, expected, owner, entry/exit criteria.
- **Đạt khi:** Tổng tối thiểu 50 functional cases ở cấp ứng dụng, không phải đếm 50 assertions; mapping use case → cases rõ; gồm happy path, invalid, permissions, boundary và alternatives thực tế.
- **Giới hạn:** Chưa điền PASS cho ca chưa chạy; backend cases không tự thay tất cả UI functional tests.

### BE-51 — Thực thi test và lập bug reports
- **Owner:** N. **Phụ thuộc:** BE-50, BE-49.
- **Làm:** Chạy bộ ca theo môi trường đã ghi, lưu execution date, actual result và Pass/Fail. Mỗi failed case gắn BUG ID, steps, expected/actual, severity/status. Sửa bug thành task nhỏ, rerun ca liên quan và giữ kết quả cũ.
- **Đạt khi:** Summary số ca pass/fail theo feature khớp evidence; có Bug Report cả khi vòng cuối xanh; người review hiểu expected results. Nếu quá nhiều ca, chia BE-51.a/b theo use case.
- **Giới hạn:** Không fabricate bugs, execution dates hoặc trải nghiệm cá nhân cho reflective report.

### BE-52 — Đóng gói runtime và hướng dẫn khởi động sạch
- **Owner:** K. **Phụ thuộc:** BE-48, BE-51.
- **Làm:** Tạo/cập nhật runbook và deployment package phù hợp host/stack đã chốt; cấu hình env, start/build/migrate/seed, ports, health. Docker chỉ dùng nếu dự án chọn. Thử từ checkout và DB sạch.
- **Đạt khi:** Người khác chạy theo README được; không phụ thuộc file local chưa commit; secrets không trong package; production không tự seed accounts mẫu hoặc drop DB.
- **Giới hạn:** Chưa tự provision dịch vụ trả phí hoặc deploy công khai.

### BE-53 — Triển khai môi trường được giao và smoke test
- **Owner:** N. **Phụ thuộc:** BE-52.
- **Làm:** Triển khai vào môi trường nhóm đã cấp quyền, config secret ngoài repo, migration có kiểm soát, HTTPS/CORS/cookie theo deployment thực. Smoke login, một CRM mutation, report và AI nếu có cấu hình.
- **Đạt khi:** Ghi commit/version, environment, migration, smoke results và rollback plan; web frontend gọi API được. Chưa có host/credential/ủy quyền thì BLOCKED deployment, vẫn giữ package đã hoàn tất.
- **Giới hạn:** Không coi local health check là bằng chứng đã deploy; không dùng tài khoản trả phí/production chưa được giao.

### BE-54 — Diễn tập backup và phục hồi DB
- **Owner:** K. **Phụ thuộc:** BE-52.
- **Làm:** Viết hướng dẫn backup/restore phù hợp DB, phạm vi dữ liệu và quyền truy cập; thực hành với synthetic DB riêng. Ghi quan hệ với migration versions và cách rollback deployment không gây mất dữ liệu.
- **Đạt khi:** Restore ra DB riêng, so record counts/relationships và chạy critical smoke; backup không chứa secret trong repo; thời gian và giới hạn thực tế được ghi.
- **Giới hạn:** Không restore đè DB dùng chung hoặc production để thử nghiệm.

### BE-55 — Tài liệu kiến trúc và API đúng implementation
- **Owner:** K. **Phụ thuộc:** BE-17, BE-20, BE-24.
- **Làm:** Cập nhật backend contribution cho C4 context/container/component, deployment diagram Mermaid, ERD khi cần, API contract và env/runbook. Ghi external AI provider, DB và auth theo code; phối hợp frontend cho phần toàn hệ thống.
- **Đạt khi:** Mỗi component/endpoint implemented có code tương ứng; planned được phân biệt; tài liệu tiếng Anh, author/reviewer/editor thật hoặc pending. Chạy lần đầu trước PA4 và cập nhật sau feature/deployment đổi.
- **Giới hạn:** Không chờ cuối dự án mới vẽ kiến trúc, không viết sơ đồ công nghệ chưa dùng.

### BE-56 — Regression trên bản đã tích hợp cuối
- **Owner:** N. **Phụ thuộc:** BE-51, BE-53, BE-54, BE-55.
- **Làm:** Chạy lại các ca critical sau merge/deploy: auth/scope, lead→student→registration, import replay, dashboard, AI. Kiểm tra migration trên dữ liệu có sẵn và frontend contract; sửa bằng task bug riêng khi cần.
- **Đạt khi:** Critical suites xanh trên đúng commit/môi trường; không regression capacity/permissions; final AI live status rõ. Dependency deployment chưa đạt thì final gate chưa DONE.
- **Giới hạn:** Không chạy vô hạn mọi test sau thay đổi tài liệu; chỉ mở rộng kiểm tra khi có rủi ro cụ thể.

### BE-57 — Hoàn thiện bằng chứng và hồ sơ bàn giao PA5
- **Owner:** K. **Phụ thuộc:** BE-56.
- **Làm:** Lập traceability G1–G9 → use cases → Spec Kit tasks → endpoints → tests/evidence. Tổng hợp contribution, AI usage, unresolved issues; cập nhật tài liệu PA liên quan và Changes.md đúng mỗi PA. Kiểm tra package không có secrets/dependencies/build rác.
- **Đạt khi:** Có đủ code, specs/plans/tasks/generated tests, test plan/cases/results/bugs và AI usage evidence; tài liệu nộp English Markdown + PDF theo yêu cầu; nhóm chịu trách nhiệm tạo/kiểm tra bản PDF.
- **Giới hạn:** Worklog hỗ trợ báo cáo nhưng không tự biến thành báo cáo hoàn chỉnh hay chứng cứ người review đã làm việc.

### BE-58 — Bàn giao vận hành và kiểm tra kết thúc
- **Owner:** N. **Phụ thuộc:** BE-57.
- **Làm:** Nhờ teammate chạy setup/runbook, thực hiện ba luồng demo và giải thích auth/scope/transaction/AI. Chốt bug còn lại, người phụ trách, cách rollback và vị trí tài liệu; cập nhật phần Hiện tại cuối và quyết định kết thúc.
- **Đạt khi:** Không còn task bắt buộc TODO/BLOCKED; 9 nhóm có evidence; mỗi backend owner giải thích được phần mình làm; không có lời khẳng định DONE nếu chỉ có mock hoặc thiếu frontend.
- **Giới hạn:** Không xóa worklog sau khi hoàn thành và không thay đổi lịch sử contribution.

## Ghi chú nghiệp vụ — chỉ đọc khi task liên quan

**Nguồn:** Report PA1 SE7, ảnh cây thư mục và PA2–PA5. Đây là hợp đồng làm việc nội bộ; chưa xác minh mã nguồn. BE-00 kiểm tra stack và scripts thật, BE-01 chốt các điểm nghiệp vụ còn thiếu.

| Nhóm | Phạm vi theo PA1 |
|---|---|
| G1 | Auth, staff profiles/accounts, Admin/Manager/Counselor, teams, permissions, audit, system settings cần làm rõ |
| G2 | Courses/programs, level/duration/tuition, intakes/schedule/capacity, tìm kiếm/lọc, gợi ý bằng luật |
| G3 | Lead/contact/source/level/needs, Excel/CSV import, chống trùng, phân công, chuyển student |
| G4 | New → Contacted → Consulting → Trial → Enrolled; Lost có lý do; lịch sử stage. Đây là trình tự minh họa, bảng chuyển hợp lệ phải chốt ở BE-01 |
| G5 | Student, guardian links, lịch sử đăng ký course/intake |
| G6 | Placement/trial scheduling; Scheduled/Completed/Cancelled; kết quả và nhận xét |
| G7 | Calls/consultations/notes, timeline, tasks/deadline/priority/complete/overdue |
| G8 | New leads theo thời gian, stage counts, conversion, enrollments/course, Lost Reasons, counselor/team/personal results |
| G9 | AI tạo subject/body email theo lead/course/schedule, purpose/language/tone; sửa/tạo lại/copy, gửi thủ công |

**Không tự thêm:** public signup, student/guardian login, AI Win Probability, tự gửi email, thanh toán, LMS, multi-tenant hoặc tích hợp lịch/mail ngoài scope.

BE-01 cần làm rõ, ghi quyết định ngắn vào “Cần nhớ” hoặc spec liên quan:

- Quyền theo role, team, owner và resource con; ai được xem lead chưa phân công, đổi owner/team, nhập file và đọc báo cáo. Admin toàn hệ thống/Manager theo team/Counselor theo lead được giao là đề xuất cần xác nhận.
- Chuẩn hóa phone/email và xử lý duplicate; dữ liệu trùng ngoài scope không được làm lộ thông tin. Xóa/archive và xử lý nhân viên inactive phải bảo toàn lịch sử.
- Bảng chuyển stage và nghĩa Enrolled; conversion, student và registration có cùng transaction hay tách bước. Nếu phải nguyên tử, BE-24/25 chuẩn bị service nội bộ, BE-28 hoàn thiện endpoint tổng thể; không tạo dependency vòng.
- Registration nào chiếm chỗ, uniqueness và hủy đăng ký; tránh vượt capacity khi hai request đồng thời. Guardian dùng chung không được làm lộ student khác quyền.
- Timezone và trùng lịch; định nghĩa conversion/date range/owner attribution; system settings cụ thể. Không tự coi enrollment là thanh toán.
- Import CSV/.xlsx, giới hạn file/rows, preview/commit và all-or-nothing hay partial. AI provider, context tối thiểu, timeout/limits; mock không thay thế live evidence.

Chuẩn kỹ thuật áp dụng ở task liên quan: validation/field allowlist; query có tham số; scope trên cả read/write/count/AI; transaction và ràng buộc DB cho invariant; audit không ghi thành công trước commit; không lộ secrets/PII. Không tự đổi stack hoặc biến `crud.js` thành API tùy ý chọn bảng/cột.

## Các mốc của môn học — đọc khi chuẩn bị bàn giao

- **PA2:** kế hoạch/vision, Jira và Spec Kit trong `/src`; gắn roadmap vào specs/plans/tasks thật, không coi file này thay Spec Kit.
- **PA3:** một nhóm full stack. Đề xuất G1 với BE-00–17; có UI + API + DB, video và use cases/prototypes.
- **PA4:** thêm hai nhóm full stack. Đề xuất G2 và G4 với dependency tương ứng; nếu Enrolled cần registration thì G4 còn phụ thuộc BE-28. Làm BE-55 phiên đầu trước PA4 rồi cập nhật tiếp.
- **PA5:** đủ G1–G9; ít nhất 5 use cases × 10 functional cases, gồm kiểm tra AI; test results/bug reports/evidence thật. Không đợi PA5 mới bắt đầu G5–G9.
- Tài liệu nộp dùng English Markdown + PDF theo PA; ghi người làm/review/edit thật và AI usage. Giữ prompt/output ở evidence riêng. Chỉ hoàn tất khi code, test, tài liệu và demo khớp nhau; mock hoặc backend test không thay full-stack demo.
