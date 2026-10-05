# Nhật ký Backend Edu CRM

## Hiện tại

- **Đang làm:** BE-07–10 đã bàn giao và push; **tiếp theo:** BE-11 khi người dùng yêu cầu.
- **Đã đạt:** BE-00–06 DONE theo bàn giao và yêu cầu push; foundation checks PASS; BE-07–10 DONE theo bàn giao và yêu cầu push; pre-push tests PASS; BE-11–58 TODO. Chưa đạt toàn backend/full-stack.
- **Đang chờ kiểm tra:** [BE-07–10 kết quả](src/specs/004-staff-identity/quickstart.md), [backend runbook](src/backend/README.md); auth suite PASS 13/13 unit +30/30 integration ×2; frontend integration/teammate review và training pending.
- **Đã push:** BE-00–06, tài liệu và Spec Kit lên `origin/feat/backend-foundation`; code commit `e9db8ae`. Commit cuối đợt push `e0aa1c4`; BE-07–10 đã push lên `origin/feat/staff-identity`, code commit `34d8305`; cập nhật log bằng commit tài liệu tiếp theo.
- **Nhánh / commit:** `feat/staff-identity`, code commit `34d8305`; upstream `origin/feat/staff-identity`, local/remote đã xác nhận trùng SHA.
- **Cần gỡ:** PA1 chưa có nội dung; DEC-03 contact exceptions, stage data mapping/draft review vẫn thuộc task sau. Host chưa có Node/npm; dependencies đã cài từ lock qua Docker, test DB đã dọn. Dev runtime cần .env hợp lệ/JWT_SECRET ≥32 ký tự và DB riêng.

## Cần nhớ

- Backend đã xác minh qua source: `src/backend/`, JavaScript ESM + Express + pg; Compose chọn PostgreSQL 16. Scripts/route/schema và giới hạn kiểm tra: [baseline BE-00](docs/backend/BASELINE.md). README dùng sai `cd backend`; CWD thật là `src/backend`.
- Code hiện có JWT access + refresh cookie/hash/rotation, public org signup và `org_id`; DEC-01 được duyệt: một tổ chức, giữ boundary/dữ liệu, tắt public signup trong task auth; chưa đổi code tại BE-01.
- DEC-01–12: người dùng duyệt đề xuất ngày 2026-10-04; [requirements rút gọn](docs/backend/REQUIREMENTS.md) giữ ID/task ảnh hưởng, quyền A/T/O, enrollment nguyên tử, import all-or-nothing, timezone/KPI và các giới hạn đã chốt. Chi tiết chưa có lựa chọn cụ thể vẫn ghi riêng, không tự suy ra từ approval.
- DEC-11/12 — scope settings hiện là env-only; AI Anthropic draft-only, disabled/mock/live, timeout 20s, quota 10/user/hour; giữ persistence hiện có tới task review, không tự gửi email.
- Spec Kit: CLI có sẵn `1.1.1.dev0`, Codex skills/Bash trong `src/`; constitution duy nhất `src/.specify/memory/constitution.md`. Chọn feature bằng `SPECIFY_FEATURE_DIRECTORY`, không phụ thuộc tên Git branch; `.specify/feature.json` local/ignored. [Roadmap](src/specs/ROADMAP.md) giữ đủ BE-00–58; feature 001 BE-02, 002 BE-03, 003 BE-04–06 và 004 BE-07–10 đã sinh; BE-11–17 sẽ mở rộng 004 khi được yêu cầu.
- API target v0.1.0: giữ `/api`, auth camelCase/resource snake_case; list `{data,total,page,limit}`, strict field/filter/sort allowlist; error `message/details/code/requestId`. [Contract](src/specs/002-backend-api-contract/contracts/api.md) ghi source/target và task thực hiện; auth BE-08–10 đã triển khai theo contract riêng, resource targets còn pending.
- NFR-01 APPROVED (2026-10-04): 10.000 leads synthetic, 10 requests đồng thời; p95 list/timeline ≤500ms, dashboard ≤1s, import 1.000 dòng ≤10s, AI timeout 20s/đo riêng. BE-49 ghi môi trường/commit/query count; chưa có benchmark hoặc production SLA.
- BE-04–06: Node ≥22 (đã chạy v22.23.3), PostgreSQL 16.15 qua container; config không có fallback JWT secret, health live/ready tách riêng, JSON 1 MiB, safe logs/errors/request IDs. Cookie/session BE-08–10 đã triển khai; RBAC/scope đầy đủ BE-11+ còn pending.
- DB: migration 0001 là snapshot schema cũ; version/checksum immutable, transaction/advisory lock, legacy baseline explicit/shape-check; schema.sql legacy reference. Demo seed phải opt-in dev/test, không reset password, production từ chối. Không reset/drop DB dùng chung.
- Test: `bash src/backend/scripts/test-docker.sh` (root) tạo/dọn DB riêng, unit + integration lặp lại; `npm test`/`npm run test:unit` và `npm run test:integration` (backend). Guard bắt buộc loopback *_test URL + marker, fixtures bcrypt/real login; không auth bypass/live AI. Feature 003 mapping BE-04–06 đã sinh.
- BE-07: migration 0002 giữ dữ liệu hợp lệ, email unique theo lower(trim) toàn ứng dụng; roles cố định, Manager/Counselor bắt buộc team cùng org. Session/token hash storage đã có, bridge nullable lịch sử BE-07 đã đóng bởi 0003 ở BE-08–10; session validation/revocation đã triển khai. Bootstrap env-only opt-in, password ≥12 chars/≤72 UTF-8 bytes, no-op không đổi password; demo không tạo thêm org khi có dữ liệu.
- BE-08–10: JWT15m sub/sid + active DB identity/session, refresh absolute7days/atomic rotation; logout thu hồi đúng session, đổi password thu hồi tất cả. Login10/IP/15min DB/HMAC counter (trust proxy off); Origin + CSRF marker bắt buộc với login/refresh/logout, frontend cần tích hợp. New password ≥12 chars/≤72 UTF-8 bytes; public signup đã bỏ.
- Sản phẩm: Edu CRM, 9 nhóm theo PA1; AI soạn nháp email, người dùng gửi thủ công. Student/guardian không có tài khoản đăng nhập.
- N = Thành Nhân: auth/quyền/tích hợp/test; K = Tuấn Khanh: DB/core API/validation; đây là phân công đề xuất theo PA1.
- Sau mỗi task: kiểm tra → ghi log → dừng cho người dùng chọn sửa, cộng dồn hoặc push. Chỉ push khi được yêu cầu, nhánh `<loại>/<tên-chức-năng>`; tuyệt đối không push `main`.
- Khi phát sinh quyết định quan trọng, thêm ngắn: `DEC-xx — quyết định; lý do; task ảnh hưởng`. Quyết định chưa chốt ghi pending; đổi quyết định thì giữ tham chiếu bản cũ.

## Mẫu lượt làm việc

Mỗi lượt khoảng 5–8 dòng; ghi file/lệnh thực tế, không dùng mẫu như một kết quả đã xảy ra. Nhật ký theo thứ tự thời gian; có thể đọc phần cuối để tiếp tục.

```markdown
### YYYY-MM-DD HH:mm +07:00 — BE-xx — Người phụ trách
- Đã làm: 1–3 ý về kết quả và thay đổi chính.
- File chính: path1, path2; API/migration/config đổi nếu có.
- Kiểm tra: `lệnh` (thư mục chạy) → PASS/FAIL/NOT RUN; kết quả đáng chú ý.
- Cần bạn xem: thao tác ngắn và kết quả cần thấy; vấn đề còn lại nếu có.
- Trạng thái: REVIEW/DONE/BLOCKED; đang ở nhánh nào, đã commit/chưa commit.
- Push: chưa push hoặc nhánh + commit thực tế + các task đã push.
- Tiếp theo: task nào; hoặc chờ bạn chọn sửa / làm cộng dồn / push.
```

Nếu chỉ push hoặc review, vẫn thêm lượt ngắn, không tự nhận đã code task mới. DONE không đồng nghĩa đã push; review của teammate trước merge ghi riêng nếu còn pending. Prompt/output dài giữ ở chat/evidence riêng, không lặp lại trong mỗi lượt.

## Lịch sử

### S-20261004-PREP-CONTRACT — Soạn hợp đồng ban đầu

- Đã làm: dựa trên Report PA1 SE7, ảnh cây thư mục và tài liệu PA để lập 59 task BE-00–58, phân công đề xuất và quy trình log.
- File: BACKEND_VIBECODE_CONTRACT.md, BACKEND_WORKLOG.md; không sửa code hoặc báo cáo gốc.
- Kiểm tra: ID/dependency và cấu trúc tài liệu; chưa chạy server, migration hay functional tests.
- Trạng thái: chờ người dùng xem; mọi task backend TODO; chưa có branch/commit/push trong repo.
- Cần nhớ: chưa xác minh stack/DB/code. Chat export cho AI Usage Report còn pending; không có bằng chứng test ứng dụng.
- Ghi chú: lượt này được rút gọn theo yêu cầu ngày 2026-10-04; vẫn giữ kết quả, giới hạn và trạng thái thực tế.

### S-20261004-REVISE-CONTRACT — Rút gọn theo yêu cầu người dùng

- Đã làm: rút quy tắc đầu file; giữ 59 task; chỉ đọc phần liên quan; hết task dừng cho người dùng chọn cộng dồn hay push.
- File: cập nhật hai file trên; mẫu log còn 5–8 dòng, bỏ bảng 59 dòng TODO và các trường lặp không cần thiết.
- Quy tắc Git: chỉ push khi được yêu cầu, nhánh `<loại>/<tên-chức-năng>`, không push `main`; cho phép nhiều task liên quan cộng dồn trước push.
- Kiểm tra: đối chiếu đủ task/dependency và không còn quy tắc Git cũ mâu thuẫn; không chạy test ứng dụng vì chưa có repo.
- Trạng thái: tài liệu v2.0 chờ người dùng xem; chưa commit/push hay triển khai backend.
- Tiếp theo: đặt hai file vào repo và làm BE-00.

### 2026-10-04 16:27 +07:00 — BE-00 — Codex hỗ trợ khảo sát
- Đã làm: kiểm tra Git, 19 file JS backend, package/lock, HTTP/auth/scope/CRUD, schema/migrate/seed và cấu hình; lập inventory/command map, không sửa source hay DB.
- File chính: `docs/backend/BASELINE.md`, cập nhật phần Hiện tại/Cần nhớ trong `BACKEND_WORKLOG.md`; giữ nguyên hợp đồng và lịch sử.
- Kiểm tra: root `docker compose config --quiet`, `docker compose ps`, `docker compose version` PASS (v5.5.1, không có service chạy); Python đối chiếu package/lock PASS. Root `node --version`, backend `npm run`/`npm start` FAIL (command not found).
- Cần bạn xem: baseline và các khác biệt scope/pipeline; thiếu Node/npm/node_modules/.env, DB chưa chạy; migration/seed/API/live AI NOT RUN, không cài lại project.
- Trạng thái: REVIEW trên `docs/backend-baseline` (từ `Backend`, HEAD `1befc79`); chưa commit; chỉ khảo sát có evidence, chưa tuyên bố backend/full-stack đạt.
- Push: chưa push. Các ghi nhận cũ “chưa truy cập repo” là lịch sử; checkout/nhánh hiện đã được xác minh.
- Tiếp theo: dừng tại BE-00 để người dùng chọn sửa / làm cộng dồn BE-01 / push; BE-01–58 chưa bắt đầu.

### 2026-10-04 16:36 +07:00 — BE-01 — Codex hỗ trợ đặc tả
- Đã làm: ghi nhận người dùng chấp nhận BE-00 và yêu cầu làm BE-01 chưa push; đối chiếu hợp đồng/source, mapping G1–G9, role/action/scope matrix, DEC-01–12 và invariant/implementation gates.
- File chính: `docs/backend/REQUIREMENTS.md`, cập nhật Hiện tại/Cần nhớ trong `BACKEND_WORKLOG.md`; không sửa source, schema hay baseline lịch sử.
- Kiểm tra: root Python kiểm tra đủ G1–G9, 12 decision rows duy nhất, local links, trạng thái/whitespace và PA1 size PASS; `git diff --check` PASS; `git diff --exit-code -- src/backend docker-compose.yml README.md docs/management/PA1_report.md` PASS (không đổi).
- Cần bạn xem: PA1_report.md chỉ là newline; quyền/graph/duplicate/enrollment/cancellation/import/time/KPI/settings/AI chi tiết pending. Đã gửi câu hỏi xác nhận đề xuất cốt lõi, chưa có phản hồi; không xem im lặng là đồng ý.
- Trạng thái: BE-00 DONE; BE-01 REVIEW, chưa chốt toàn bộ nghiệp vụ; runtime tests NOT RUN vì đây là thay đổi tài liệu và prerequisites BE-00 vẫn thiếu.
- Push: chưa commit/push, giữ nhánh `docs/backend-baseline`, HEAD `1befc79`; không tự bắt đầu task khác.
- Tiếp theo: chờ review/chốt hoặc sửa DEC của BE-01; BE-02 chỉ tiếp tục khi người dùng yêu cầu, không coi quyết định pending là contract cuối.

### 2026-10-04 16:57 +07:00 — BE-01 — Duyệt và rút gọn
- Đã làm: ghi nhận người dùng đồng ý đề xuất BE-01; rút requirements từ 2.797 xuống 1.191 từ, bỏ nội dung lặp, giữ mapping G1–G9, bảng quyền và DEC-01–12.
- File chính: `docs/backend/REQUIREMENTS.md`, cập nhật Hiện tại/Cần nhớ trong `BACKEND_WORKLOG.md`; giữ nguyên lịch sử các lượt.
- Kiểm tra: root Python kiểm tra decision IDs, mapping/link/whitespace và lịch sử PASS; `git diff --check` PASS; source/config/report không đổi. Runtime acceptance NOT RUN.
- Cần nhớ: approval chốt các đề xuất đã nêu; guardian-only/duplicate exception chưa có phương án cụ thể, stage migration và thay đổi persistence xử lý ở task liên quan. Settings env-only đã được duyệt.
- Trạng thái: BE-01 DONE theo approval người dùng; teammate review pending; backend/full-stack chưa đạt.
- Push: chưa commit/push, nhánh `docs/backend-baseline`; không mở BE-02 trong lượt này.
- Tiếp theo: BE-02 khi người dùng yêu cầu; dùng tài liệu ngắn làm nguồn quyết định.

### 2026-10-04 17:42 +07:00 — BE-02 — Codex thiết lập Spec Kit
- Đã làm: dùng CLI có sẵn 1.1.1.dev0, init Codex/sh trong src; constitution v1.0.0 từ contract/DEC, feature BE-02 có spec/plan/tasks và guide/map 59 task; không cài lại CLI hay project.
- File chính: `src/.specify/`, `src/.agents/skills/`, `src/specs/README.md`, `src/specs/ROADMAP.md`, `src/specs/001-backend-spec-workflow/`; Spec Kit skills đọc và thực hiện theo workflow, không có extension hooks.
- Lệnh thật: CWD src `specify init --here --force --non-interactive --integration codex --script sh --ignore-agent-tools`, resolve-template, create-new-feature, setup-plan, setup-tasks đều PASS; agent executable checks được bỏ qua có chủ đích.
- Kiểm tra: explicit feature `check-prerequisites.sh --json --require-tasks --include-tasks`, `bash -n` 6 scripts, Python JSON/link/placeholder/constitution/map/dependencies/task IDs PASS; missing feature exit 1 đúng kỳ vọng; assertion đếm 7 scripts FAIL, sửa thành 6 và rerun PASS; root diff checks PASS, source/config không đổi.
- Cần bạn xem: guide ngắn; 001 là feature directory, nhánh Git vẫn đúng convention. Teammate training/IDE discovery NOT RUN; CRM/runtime/full-stack tests NOT RUN; các feature tương lai chưa sinh spec.
- Trạng thái: BE-02 REVIEW, artifacts thật đã có trong src; chưa commit/push trên `docs/backend-baseline`, HEAD `1befc79`; Sync Impact Report constitution cần bỏ trước commit theo skill.
- Tiếp theo: dừng cho review/sửa hoặc tiếp BE-03; không tự bắt đầu task kế tiếp hay push.

### 2026-10-04 17:55 +07:00 — BE-03 — Codex soạn API contract
- Đã làm: ghi nhận BE-02 được chấp nhận; tạo feature 002 với spec/plan/tasks, API target v0.1.0 và entry ngắn; chốt conventions/auth/error/query, resource/schema outline/source gaps, frontend dependency và routes/service/DB organization.
- File chính: `src/specs/002-backend-api-contract/`, `docs/backend/API_CONTRACT.md`, `src/specs/ROADMAP.md`, `BACKEND_WORKLOG.md`; giữ source/backend/frontend/config nguyên trạng.
- Kiểm tra: Spec Kit create-new-feature/setup-plan/setup-tasks/check-prerequisites PASS; lần ghi spec đầu FAIL do lặp prefix src ở CWD src, sửa CWD và ghi lại PASS. Python link/JSON/examples/IDs/roadmap/dependencies/route evidence PASS; diff checks PASS.
- Cần nhớ: người dùng duyệt NFR-01 trong lượt này; source-present không đồng nghĩa acceptance. Cookie marker/session revocation, strict paging/errors và stage/enrollment target do task tương ứng triển khai; frontend review pending.
- Trạng thái: BE-03 REVIEW; speckit-analyze read-only: 6 FR/7 tasks, coverage 100%, không có critical/constitution conflict hay task unmapped; runtime/API/benchmark NOT RUN.
- Push: chưa commit/push, nhánh `docs/backend-baseline`, HEAD `1befc79`; chưa làm BE-04.
- Tiếp theo: dừng để review/sửa hoặc tiếp BE-04 runtime/health checks; giữ yêu cầu chưa push.

### 2026-10-04 18:02 +07:00 — BE-04 — Runtime/health
- Đã làm: người dùng chấp nhận BE-03 và cho làm cộng dồn BE-04–06; validate config/secret, JSON 1 MiB, request ID, allowlisted logs/errors, live/ready timeout và graceful server/pool shutdown.
- File chính: backend config/settings/env, app/server, pool, middleware request/error/audit logger, .env.example và tests/unit; không thêm CRM use case.
- Kiểm tra: `docker run ... node:22-bookworm-slim npm ci` PASS từ lockfile; CWD backend `node --test tests/unit/*.test.js` PASS 10/10; real PostgreSQL readiness/shutdown smoke PASS trong container riêng không publish port/mount volume dùng chung.
- Cần nhớ: Node chạy qua container, host vẫn chưa có Node; cookie/session/field validation nghiệp vụ thuộc BE-07+; readiness hiện kiểm tra kết nối DB, không khẳng định migrations đã đủ.
- Trạng thái: BE-04 backend checks đạt, acceptance cuối REVIEW; user đã cho phép chuyển BE-05 trong lượt này. Spec Kit checklist 4/4, coverage 6 FR/10 tasks, không có constitution conflict; không có extension hooks.
- Push: chưa commit/push; chuyển nhánh `feat/backend-foundation` từ `docs/backend-baseline`, giữ toàn bộ thay đổi trước đó.
- Tiếp theo: BE-05 migration; không có UI/live AI/benchmark evidence.

### 2026-10-04 18:08 +07:00 — BE-05 — DB lifecycle/migrations
- Đã làm: initial migration snapshot giữ schema cũ, ledger/checksum/advisory lock và transaction từng version; baseline DB cũ phải explicit và kiểm tra shape; không tự reset/drop; seed dev/test explicit, repeat không reset password.
- File chính: backend db/migrations/0001, migration-runner/migrate, seed-service/seed, schema reference và README; chưa thêm bảng nghiệp vụ mới ngoài ledger.
- Kiểm tra: container DB riêng, CWD backend `npm run db:migrate` PASS (0001), lần hai PASS (already current); Node/pg probe PASS clean/replay/preserve rows/concurrent/failed SQL rollback/recovery/checksum/legacy adoption và seed repeat/password preservation/production rejection.
- Cần nhớ: migration thất bại giữ version đã commit trước đó; chỉ sửa file chưa apply, thêm migration mới khi đã apply; ledger rỗng có thể còn sau lần đầu lỗi. Guard test DB/fixtures và reusable suites tiếp tục ở BE-06.
- Trạng thái: BE-05 checks đạt, acceptance cuối REVIEW; không đụng DB dùng chung; schema.sql chỉ còn legacy reference.
- Push: chưa commit/push trên `feat/backend-foundation`; container test riêng không mount volume pgdata.
- Tiếp theo: BE-06 test runner/guard/fixtures, giữ evidence backend khác full-stack/live AI.

### 2026-10-04 18:24 +07:00 — BE-06 — Isolated test harness/bàn giao cộng dồn
- Đã làm: Node built-in test runner, guarded test URL + PostgreSQL marker, synthetic fixture hai team/roles, HTTP/real login helper/cleanup; Docker script tự tạo/dọn instance riêng; cập nhật runbook/root README và feature 003.
- File chính: backend tests/{unit,integration,helpers}, tests/run.js, scripts/test-docker.sh, package/lock engines/scripts, README/.env.example, .dockerignore và Spec Kit evidence/roadmap; không đổi frontend/Compose DB.
- Kiểm tra: root `bash src/backend/scripts/test-docker.sh` PASS (12 unit, 10 integration, 10 integration lần hai); backend Docker `npm test` PASS 12/12; real unreachable DB ready503/live200 PASS; `node --check` 33 JS files, Bash syntax, package/lock/snapshot/link/map/diff checks PASS.
- Lỗi giữ lại: lượt script đầu FAIL 11/12 unit do test gửi SIGTERM hai lần; sửa test gửi một lần, rerun PASS. Link check đầu thiếu evidence.md đang soạn, tạo file rồi rerun PASS. Không có test CRM/full-stack/live AI/NFR benchmark trong lượt này.
- Trạng thái: BE-04–06 implementation/verification hoàn tất, REVIEW; 6 FR/10 tasks coverage 100%, không constitution conflict/hook; auth/RBAC/CRM task sau chưa được coi đạt. Test schemas/fixture residue =0; container của lượt/script đã được dọn.
- Push: chưa commit/push, `feat/backend-foundation`, HEAD `1befc79`; giữ các tài liệu/thay đổi đã làm từ trước và không sửa dữ liệu thật.
- Tiếp theo: dừng tại BE-06 theo yêu cầu; chờ review/sửa hoặc BE-07 schema staff/session, không tự đi tiếp.

### 2026-10-04 19:12 +07:00 — BE-04–06 — Pre-push verification
- Đã làm: theo yêu cầu đếm/giải thích Spec Kit và test trước push; 56 file trong .agents/.specify/specs (41 Markdown), 55 shareable, feature.json local ignored; không coi toàn bộ là CLI tự sinh.
- Lỗi giữ lại: script đầu FAIL 11/12 unit ở SIGTERM; phát hiện startup log được emit trước signal handler, khác lỗi test gửi hai tín hiệu ở lượt trước. Sửa server.js đăng ký handler trước khi báo server_started.
- Kiểm tra: Docker Node targeted SIGTERM regression PASS 10/10; root `bash src/backend/scripts/test-docker.sh` rerun PASS 12 unit, 10 integration, 10 integration lần hai; exit 0.
- File chính: `src/backend/src/server.js`, evidence feature 003 và worklog; không thay đổi nghiệp vụ hay bắt đầu task mới.
- Rà diff: `git diff --check`, frontend/Compose preservation, Bash syntax, package/lock/initial snapshot PASS; .env/node_modules/feature.json ignored; container test đã được dọn.
- Trạng thái: pre-push foundation verification PASS; full-stack/live AI/NFR vẫn NOT RUN; lịch sử FAIL được giữ trong evidence.
- Push: chưa commit/push trên `feat/backend-foundation`; chỉ thực hiện khi người dùng yêu cầu.

### 2026-10-04 21:07 +07:00 — Push BE-00–06 — Codex
- Đã làm: ghi nhận yêu cầu push an toàn; rà diff/phạm vi và remote origin, chỉ đích `refs/heads/feat/backend-foundation` (nhánh mới trên remote).
- File chính: code/config/test/runbook BE-04–06, tài liệu BE-00–03 và 55 file Spec Kit chia sẻ; bỏ Sync Impact Report tạm khỏi constitution trước commit.
- Kiểm tra: pre-push suite gần nhất PASS 12/12 unit, 10/10 integration ×2; SIGTERM regression 10/10; không có thay đổi code sau suite. Diff/ignore và frontend/Compose preservation PASS.
- Trạng thái: BE-00–06 DONE theo yêu cầu bàn giao/push; teammate review trước merge pending, BE-07–58 TODO.
- Push: BE-00–06 thành công lên `origin/feat/backend-foundation`, commit `e9db8ae9a53b22d10840b85dda09b8c121dfd59a`; `git ls-remote` xác nhận SHA trùng local. Cập nhật log bằng commit tài liệu tiếp theo. Không merge/deploy.
- Tiếp theo: BE-07 khi người dùng yêu cầu; teammate review trước merge vẫn pending.

### 2026-10-04 21:28 +07:00 — BE-07 — Codex hỗ trợ schema staff/session
- Đã làm: migration 0002 cho normalized account uniqueness, bcrypt/hash/time constraints, team cùng org và session/backfill; bootstrap admin transaction/opt-in/no-reset, demo guard và inactive multi-role fixture.
- File chính: `src/backend/src/db/migrations/0002_staff_identity.sql`, `bootstrap-service.js`/`bootstrap.js`, seed/tests/runbook; `src/specs/004-staff-identity/` có spec/plan/tasks và kết quả ngắn trong quickstart, không thêm evidence trùng.
- Kiểm tra: root `bash src/backend/scripts/test-docker.sh` trước code FAIL 7 ca mới đúng kỳ vọng (unit 12/12, integration 10/17); sau code PASS 12/12 +17/17 ×2; bổ sung rollback/CLI/expired/inactive/blank-name → cuối PASS 12/12 +18/18 ×2, exit 0.
- Kiểm tra khác: Spec Kit create/setup/prerequisites PASS sau sửa prefix CWD khi ghi tasks; checklist 4/4, 5 FR/9 tasks coverage 100%, không conflict/hook; diff/snapshot/auth-controller/frontend/Compose/link preservation PASS, containers dọn hết.
- Cần bạn xem: migration DB cũ lỗi nếu duplicate/invalid membership/hash, không tự sửa dữ liệu; `npm run db:bootstrap` dùng env opt-in theo runbook. Session enforcement/login controller/public signup removal chưa làm (BE-08–10); teammate/full-stack review pending.
- Trạng thái/Push: BE-07 REVIEW trên `feat/staff-identity` từ `e0aa1c4`; chưa commit/push BE-07, BE-00–06 vẫn đã push; không sửa controller hoặc 0001.
- Tiếp theo: dừng tại BE-07; BE-08 khi người dùng yêu cầu, không tự mở task mới hoặc push.

### 2026-10-05 06:56 +07:00 — BE-08 — Codex hoàn thiện login/identity
- Đã làm: ghi nhận người dùng chấp nhận BE-07 và cho phép làm cộng dồn đến BE-10; mở rộng feature004, login strict/normalized/real bcrypt, session/token transaction, /me allowlist; bỏ public registration.
- File chính: auth.service/routes/security, migration0003 (backfill/NOT NULL refresh session + DB login limiter10/socket-IP/15min HMAC), auth tests/helpers và contract feature004.
- Kiểm tra: new cookie-policy unit trước code FAIL do thiếu module (12/13); first implementation PASS13/13unit +26/26integration ×2; final cumulative suite PASS13/13unit +30/30integration ×2.
- Cần xem: rate dùng socket IP vì trust proxy off, không dựa X-Forwarded-For; uniform credential401, validation400, rate429/Retry-After; atomic issuance failure rollback đã kiểm tra.
- Trạng thái/Push: BE-08 DONE để chuyển bước theo scope người dùng; chưa commit/push BE-07–10 trên feat/staff-identity, HEAD e0aa1c4.
- Tiếp theo: BE-09 trong lượt cộng dồn đã được yêu cầu; không tự merge/deploy.

### 2026-10-05 06:56 +07:00 — BE-09 — Codex hoàn thiện session/password lifecycle
- Đã làm: refresh rotation nguyên tử trong cùng absolute7-day session; ordered locks user→session→token; logout idempotent thu hồi đúng session/access, đổi password verify old + revoke tất cả trong một transaction.
- File chính: auth.service.js, auth.routes.js, integration/auth.test.js, contracts/auth.md; strict oldPassword/newPassword, new password12chars/72UTF-8bytes; success204/re-login.
- Kiểm tra: final Docker suite PASS13/13unit +30/30integration ×2; one-winner refresh, replacement/hash-revocation rollback, concurrent refresh/logout/stale-password login và expiry đều PASS.
- Cần xem: cookie clearing không phải bằng chứng revoke; test gọi lại /me/private/refresh sau mutation đã bị401. Sai mật khẩu cũ/input lỗi không đổi state; secret/hash không đi vào response/log.
- Trạng thái/Push: BE-09 DONE để chuyển BE-10 theo scope đã duyệt; chưa commit/push, giữ lịch sử BE-07 và hai migration trước.
- Tiếp theo: BE-10 trong lượt cộng dồn; permission/account-admin flows BE-11–13 chưa làm.

### 2026-10-05 06:56 +07:00 — BE-10 — Codex hoàn thiện trusted authentication
- Đã làm: middleware JWT HS256/issuer/audience/sub/sid + DB current active user/session; không lấy role/team từ JWT/client. Cookie Origin/CSRF marker và secure policy, allowlisted /me, shared private guard/health public.
- File chính: middleware/auth.js, auth.security/routes.js, unit/integration tests; cập nhật runbook/contract/roadmap/feature004 tại chỗ, không tạo feature/evidence mới.
- Kiểm tra: root bash src/backend/scripts/test-docker.sh cuối PASS13/13unit +30/30integration ×2 exit0; forged/expired/legacy/wrong-owner/revoked/inactive/deleted token, stale role downgrade, tất cả private groups, CSRF/CORS/cookie và log redaction PASS.
- Kiểm tra khác: feature prerequisites, checklist4/4, FR001–011→T001–018 coverage100%/không constitution conflict/hook; diff/links/immutable0001–0002/lock/frontend/Compose preservation PASS; DB test containers dọn hết.
- Cần xem: FE cần X-CSRF-Protection:1 cho login/refresh/logout; FE integration/full-stack/live AI/NFR benchmark NOT RUN. Sessionless JWT cũ cần re-login; resource permission/scope BE-11+ còn pending.
- Trạng thái/Push: BE-10 REVIEW; BE-07–09 DONE theo chuyển bước; chưa commit/push BE-07–10, branch feat/staff-identity HEAD e0aa1c4.
- Tiếp theo: dừng để bàn giao; BE-11 khi người dùng yêu cầu.

### 2026-10-05 17:13 +07:00 — Pre-push BE-07–10 — Codex
- Đã làm: ghi nhận yêu cầu test lần cuối và push; rà diff/source/tests/fixtures/runbook/feature004, xác minh origin và đích refs/heads/feat/staff-identity chưa tồn tại trên remote.
- Kiểm tra: root `bash src/backend/scripts/test-docker.sh` PASS13/13 unit +30/30 integration ×2, exit0; schema/bootstrap/hash/token/identity/CSRF/race/rollback cases đều PASS; containers test đã dọn.
- Kiểm tra khác: git diff --check, immutable0001/frontend/Compose preservation, feature prerequisites/links/checklist18tasks, package-lock và ignore .env/node_modules/feature.json PASS. Không đổi code sau test.
- File chính: phạm vi BE-07–10 và tài liệu đi kèm, không có thay đổi của teammate hoặc credentials thật trong commit; FE CSRF integration và full-stack review vẫn pending.
- Trạng thái: BE-07–10 DONE theo yêu cầu bàn giao/push; branch feat/staff-identity, code commit34d8305; BE-11–58 TODO.
- Push: BE-07–10 thành công lên origin/feat/staff-identity, code commit `34d8305acaf96f62d1716aa1591e411dfedad829`; git ls-remote xác nhận SHA trùng local và upstream đúng nhánh. Commit tài liệu tiếp theo ghi kết quả; không merge/main/deploy.
- Tiếp theo: BE-11 khi người dùng yêu cầu; frontend/teammate review trước merge vẫn pending.
