# Read backend contract

> Read file BACKEND_VIBECODE_CONTRACT.md for start working

<details><summary>1 previous message</summary>

> I’ll read `BACKEND_VIBECODE_CONTRACT.md` and check for repository instructions before starting any backend work.
</details>

Read [BACKEND_VIBECODE_CONTRACT.md](./BACKEND_VIBECODE_CONTRACT.md) and the current/latest worklog entries.

I’ll follow the contract: one task per turn, preserve existing changes, run relevant checks, update the log, then stop. Push only when requested; never to `main`.

Current state: **BE-00 is next**, branch is `Backend`, and both documents are untracked. No files changed.

> okay, begin next step to work

<details><summary>3 previous messages</summary>

> I’ll start BE-00: inspect the backend, verify the available baseline commands, and record the findings in the worklog. I’ll stop after this task and leave everything unpushed.
>
> The backend already has Express/PostgreSQL routes for auth, CRM, reports, audit, and AI drafts. The README uses the wrong working directory and describes features that differ from the contract, including public organization signup and multi-tenant behavior.
>
> Runtime checks are limited: Node/npm are unavailable, backend dependencies and `.env` are absent, and Compose shows no running database service. I’ll record those limits and the existing code gaps without changing application code in BE-00.
>
> <details><summary>Created a file, edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+17 -7)
> - Wrote `./docs/backend/BASELINE.md` (+93 -0)
>
> </details>
</details>

BE-00 is complete and ready for review.

- Created [backend baseline]( /home/ptnhan/HCMUS/Nexus_CRM/docs/backend/BASELINE.md) and updated [worklog](./BACKEND_WORKLOG.md).
- Verified Express/ESM, PostgreSQL configuration, routes, schema, and existing gaps.
- Compose validation passed. Runtime checks could not run: Node/npm and dependencies are missing; no Compose DB is running.
- Branch: `docs/backend-baseline`. No application code changed, committed, or pushed.

Stopped after BE-00. Next task is **BE-01: requirements, permissions, and invariants**.

> baseline khá ổn, nhưng cũng chưa cần push liền ngay bây giờ, làm tiếp BE-01

<details><summary>5 previous messages</summary>

> Mình sẽ làm BE-01, đối chiếu PA1 với code để lập use case, ma trận quyền và các invariant. Các quyết định nghiệp vụ chưa đủ căn cứ sẽ được ghi rõ là pending; mình sẽ cập nhật worklog rồi dừng, chưa push.
>
> BE-01: PA1_report.md trong repo đang rỗng. Bạn xác nhận các đề xuất nghiệp vụ sau được không: (1) Admin toàn hệ thống, Manager trong team, Counselor theo lead được giao; chỉ Admin/Manager phân công, import và xem lead chưa gán trong phạm vi; (2) Enrolled phải tạo student + đăng ký lớp trong cùng transaction, đăng ký còn hiệu lực chiếm chỗ, hủy trả chỗ; (3) import all-or-nothing; timezone Asia/Ho_Chi_Minh. Nếu cần sửa, ghi theo số; các quy tắc chi tiết khác mình sẽ đưa vào tài liệu để bạn review.
> - Đồng ý cả 4 đề xuất
> - Chưa chốt, giữ pending
>
> <details><summary>Created a file</summary>
>
> - Wrote `./docs/backend/REQUIREMENTS.md` (+112 -0)
>
> </details>
>
> `PA1_report.md` trong repo hiện chỉ có một dòng trống, nên chưa thể xác minh báo cáo gốc. Mình đã lập tài liệu từ hợp đồng và code, gồm mapping G1–G9, ma trận quyền, 12 mục quyết định và các ca kiểm tra invariant.
>
> Các đề xuất về quyền, stage, enrollment, duplicate và KPI được đánh dấu pending để bạn review; chưa có endpoint hay migration nào thay đổi theo các đề xuất này.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+16 -5)
>
> </details>
</details>

BE-01 đã lập xong tài liệu, đang **REVIEW**:

- [REQUIREMENTS.md](./docs/backend/REQUIREMENTS.md): mapping G1–G9, ma trận quyền, 12 mục quyết định và invariant.
- [WORKLOG](./BACKEND_WORKLOG.md): ghi BE-00 DONE, tiến độ và các điểm pending.

Kiểm tra cấu trúc/liên kết tài liệu PASS. Chưa sửa code, commit hay push.

**Cần chốt nghiệp vụ:** PA1 trong repo đang rỗng; các đề xuất quyền, enrollment, import và timezone vẫn pending trong câu hỏi đã gửi. Mình dừng tại BE-01 để bạn review.

> Đồng ý với đề xuất của bạn, nhưng yêu cầu quá dài quá nhiều đọc không hết được requirement

<details><summary>2 previous messages</summary>

> Mình sẽ ghi nhận bạn duyệt các đề xuất BE-01 và rút gọn `REQUIREMENTS.md` thành bản dễ đọc: phạm vi, bảng quyền và các quy tắc đã chốt. Những mục chưa có nội dung cụ thể, như fields của settings, sẽ được ghi ngắn riêng.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+16 -7)
>
> </details>
</details>

Đã rút [REQUIREMENTS.md](./docs/backend/REQUIREMENTS.md) xuống **còn khoảng 43% độ dài**, giữ bảng quyền và các quy tắc chính.

Đã ghi nhận bạn duyệt đề xuất, cập nhật **BE-01 DONE** trong worklog. Kiểm tra tài liệu PASS; chưa commit/push.

Bước tiếp theo: **BE-02 — thiết lập Spec Kit**.

> tiếp theo

<details><summary>6 previous messages</summary>

> Mình sẽ làm BE-02: kiểm tra Spec Kit hiện có, thiết lập trong `src/`, rồi ghi cách dùng và mapping với roadmap backend. Mình sẽ kiểm tra artifacts, cập nhật worklog và dừng, chưa push.
>
> <details><summary>Searched the web</summary>
>
> Searched the web for `site.github.com/github/spec-kit specify init --here --ai codex`
>
> </details>
>
> Spec Kit CLI `1.1.1.dev0` đã có sẵn; mình đã khởi tạo thành công trong `src/` bằng templates đi kèm phiên bản này. Mình sẽ dùng các skill Spec Kit vừa sinh để viết constitution và bộ spec/plan/tasks cho BE-02, đồng thời giữ hướng dẫn sử dụng ngắn gọn.
>
> Đã có constitution v1.0.0 và spec/plan cho BE-02. Script của phiên bản này chọn feature bằng đường dẫn riêng, nên không cần đổi nhánh Git sang tên đánh số; mình vẫn giữ `docs/backend-baseline`.
>
> Mình đang thêm task list và mapping đủ BE-00–58. Các feature tương lai sẽ được ghi là “planned”, chưa coi là đã sinh spec hay đã triển khai.
>
> Kiểm tra đã PASS: có một constitution duy nhất, mapping đủ 59 task với dependency khớp hợp đồng, và spec/plan/tasks nằm đúng trong `src/`. Khi thử đường dẫn feature không tồn tại, script báo lỗi rõ như mong đợi.
>
> Chưa thay đổi source backend/frontend. Phần teammate tập dùng workflow và việc IDE nhận diện các skill vẫn được ghi là chưa kiểm chứng.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+14 -4)
>
> </details>
</details>

BE-02 đã xong, đang **REVIEW**:

- Khởi tạo Spec Kit trong `src/`, constitution v1.0.0.
- Sinh spec/plan/tasks BE-02 và mapping đủ 59 task.
- Kiểm tra tooling PASS; chưa đổi code hay push.

Bạn chỉ cần đọc [hướng dẫn ngắn](./src/specs/README.md). Setup dùng CLI có sẵn và [workflow chính thức của Spec Kit](https://github.github.com/spec-kit/).

Bước tiếp theo: **BE-03 — thống nhất API contract**.

> tiếp

<details><summary>7 previous messages</summary>

> Mình sẽ làm BE-03: chốt quy ước API và cách tổ chức backend theo code hiện có, kèm ví dụ success/error và phân biệt endpoint đã có với endpoint dự kiến. Mình sẽ giữ tài liệu ngắn, cập nhật Spec Kit/worklog rồi dừng, chưa push.
>
> BE-03 cần mục tiêu hiệu năng để đo ở BE-49. Bạn có duyệt mức đề xuất cho môi trường test synthetic: 10.000 leads, 10 request đồng thời; p95 list/timeline ≤500ms, dashboard ≤1s, import 1.000 dòng ≤10s; AI đo riêng với timeout 20s? Nếu chưa chốt mình sẽ ghi NFR pending, không coi là SLA.
> - Duyệt mục tiêu đề xuất
> - Để NFR pending
>
> **BE-03 cần mục tiêu hiệu năng để đo ở BE-49. Bạn có duyệt mức đề xuất cho môi trường test synthetic: 10.000 leads, 10 request đồng thời; p95 list/timeline ≤500ms, dashboard ≤1s, import 1.000 dòng ≤10s; AI đo riêng với timeout 20s? Nếu chưa chốt mình sẽ ghi NFR pending, không coi là SLA.**
>
> Duyệt mục tiêu đề xuất
>
> Đã ghi nhận bạn duyệt mục tiêu hiệu năng. Mình sẽ đưa các số này vào NFR để BE-49 đo trên dữ liệu synthetic; chúng là mục tiêu đã chốt, chưa phải kết quả benchmark.
>
> Contract sẽ giữ prefix `/api` và cách đặt tên field hiện có để giảm thay đổi frontend. Những khác biệt về lỗi, phân trang, pipeline và enrollment sẽ được ghi rõ để triển khai ở task tương ứng.
>
> Bản contract đã có các quy ước API, bảng resource và ghi chú thay đổi frontend. Mình đang dùng skill `speckit-analyze` để rà tính nhất quán giữa spec, plan và tasks, sau đó kiểm tra ví dụ JSON và đối chiếu route với source.
>
> Bạn sẽ có một link ngắn trong `docs/backend/API_CONTRACT.md`; tài liệu chi tiết nằm trong feature Spec Kit để tra cứu khi cần.
>
> Rà soát Spec Kit không thấy xung đột cần sửa. Cả 6 yêu cầu đều có task thực hiện:
>
> | Yêu cầu | Tasks |
> |---|---|
> | FR-001: quy ước API | T003, T006 |
> | FR-002: paging/filter/sort | T003, T006 |
> | FR-003: auth/errors | T003, T006 |
> | FR-004: resource/frontend mapping | T004, T006, T007 |
> | FR-005: tổ chức backend | T002, T005, T006 |
> | FR-006: NFR | T005, T006, T007 |
>
> Có 7 tasks, coverage 100%, không có task bỏ sót hoặc vi phạm constitution. Ví dụ JSON, liên kết tài liệu và đối chiếu các route chính đều PASS. Đây là kiểm tra tài liệu; API/runtime và benchmark chưa chạy.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+16 -5)
>
> </details>
</details>

BE-03 đã hoàn tất bản tài liệu, đang **REVIEW**.

[API_CONTRACT.md](./docs/backend/API_CONTRACT.md) dẫn tới quy ước API, auth/errors, phân trang, resource và NFR bạn đã duyệt.

Kiểm tra tài liệu PASS. Chưa đổi endpoint, chạy benchmark, commit hay push.

Tiếp theo: **BE-04 — runtime và health checks**.

> tiếp tục tới hết BE-06

<details><summary>8 previous messages</summary>

> Mình sẽ làm lần lượt BE-04 → BE-06: runtime/health, migration DB, rồi test harness. Mình sẽ kiểm tra và ghi log từng task; yêu cầu này cho phép làm cộng dồn đến BE-06, chưa push.
>
> Máy chưa có Node/npm, nên mình dùng container Node 22 để cài đúng lockfile và chạy kiểm tra. PostgreSQL test sẽ là container riêng, không mount volume của Compose hiện có.
>
> Mình cũng đã lập spec/plan/tasks chung cho BE-04–06. Phạm vi này chỉ gồm nền tảng runtime, vòng đời DB và test harness.
>
> BE-04 đã qua 10 kiểm tra runtime, cùng một smoke test readiness trên PostgreSQL thật. App hiện validate cấu hình, giới hạn JSON 1 MiB, trả request ID/error code, tách live/ready và đóng HTTP/pool khi shutdown; log không ghi body, query URL hay lỗi DB thô.
>
> Mình chuyển sang BE-05: migration có version/checksum, và cơ chế baseline riêng cho DB cũ thay vì tự coi schema hiện có là tương thích.
>
> BE-05 đã kiểm tra trên DB riêng: migrate mới/chạy lại, bảo toàn dữ liệu, khóa khi migrate đồng thời, rollback khi SQL lỗi, phát hiện checksum thay đổi và baseline schema cũ tương thích đều PASS. Seed chạy lại giữ nguyên password; production từ chối seed demo.
>
> Mình đang đưa các kiểm tra này vào bộ integration test tái sử dụng, kèm guard xác minh DB test trước khi tạo hoặc xóa fixture.
>
> Bộ test hiện có 11 unit test và 10 integration test đều PASS, gồm đăng nhập bằng bcrypt/JWT thật và cleanup fixture. Guard kiểm tra URL test riêng cùng marker trong PostgreSQL; sai marker thì từ chối thao tác fixture.
>
> Mình đang bổ sung kiểm tra tín hiệu SIGTERM thực tế, rồi sẽ chạy lại các suite để xác nhận tính lặp lại và cập nhật hướng dẫn chạy ngắn.
>
> Kiểm tra SIGTERM mới phát hiện lỗi trong test: nó gửi lại SIGTERM khi nhận thêm log, khiến process bị kết thúc bằng tín hiệu. Mình đã sửa test để chỉ gửi một lần và đang chạy lại script từ DB test mới. Lần FAIL này sẽ được giữ trong evidence/worklog.
>
> BE-06 đã chạy thành công từ DB mới: **12/12 unit**, **10/10 integration**, rồi **10/10 integration lần hai** trên cùng DB. `npm test` cũng PASS khi chạy lại; kiểm tra kết nối DB lỗi thực tế trả ready 503 nhưng live vẫn 200.
>
> Script `test-docker.sh` tự tạo và dọn container của nó. Mình đang hoàn tất evidence/worklog và rà diff cuối trước khi bàn giao.
>
> <details><summary>Edited a file</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+18 -6)
>
> </details>
</details>

Đã hoàn tất **BE-04 → BE-06**, sẵn sàng review:

- Runtime/config, health live/ready, shutdown và log/error an toàn.
- Migration version/checksum, baseline DB cũ và seed có guard.
- Test harness với DB riêng: **12 unit + 10 integration PASS**, chạy lặp lại PASS.

Chạy kiểm tra bằng:

```bash
bash src/backend/scripts/test-docker.sh
```

Đã cập nhật [hướng dẫn](./src/backend/README.md) và worklog. Test container đã dọn; chưa commit/push trên `feat/backend-foundation`.

Dừng tại BE-06. Tiếp theo là **BE-07**.

> tóm tắt lại từ BE00 đến BE06 đã làm được những gì, nói ngắn gọn xúc tích thôi, có cần test trước khi push không, tôi thấy sản sinh hơi nhiều file md mới, điều này có cần thiết để push tất cả lên?

Từ **BE-00 đến BE-06**:

- **BE-00:** khảo sát code, stack và lỗi nền có sẵn.
- **BE-01:** chốt phạm vi, quyền và quy tắc nghiệp vụ.
- **BE-02:** thiết lập Spec Kit và mapping roadmap.
- **BE-03:** soạn API contract, chốt mục tiêu hiệu năng.
- **BE-04:** validate config, health checks, shutdown, log/error an toàn.
- **BE-05:** migration có version/checksum, bảo toàn DB cũ, seed có guard.
- **BE-06:** test harness dùng DB riêng; **12 unit + 10 integration PASS**, chạy lặp lại PASS.

**Có cần test trước push?** Có, theo hợp đồng. Bộ kiểm tra đã chạy; trước push cần rà diff và chạy kiểm tra phù hợp với phần commit.

**Có cần push tất cả file MD?** Không chỉ vì chúng được sinh ra. Nên giữ code/tests, contract/worklog, requirements/API, constitution và spec/plan/tasks liên quan. Templates và skills Spec Kit giúp teammate tái dùng workflow; tài liệu phụ có thể gộp nếu trùng nội dung.

Số file tăng chủ yếu do scaffolding Spec Kit. Trước push nên rà gọn, nhưng giữ đủ artifacts Spec Kit mà hợp đồng yêu cầu. **Hiện chưa commit/push.**

> được, giờ cần 2 chuyện, thứ nhất là giải thích cho tôi speckit đã tạo được bao nhiêu file, chưc năng của tụi nó chủ yếu để làm gì, và thứ 2 là test trước khi push

<details><summary>3 previous messages</summary>

> Mình sẽ đếm các file Spec Kit theo chức năng, rồi chạy bộ test trước push và rà diff. Lượt này mình chưa commit/push.
>
> Đếm được **56 file trong 3 thư mục Spec Kit**, gồm 41 file Markdown; một file state local đã được Git ignore.
>
> Test trước push vừa FAIL ở SIGTERM. Lần này có race trong code: app báo `server_started` trước khi đăng ký handler shutdown. Mình sẽ sửa thứ tự đó, kiểm tra riêng SIGTERM rồi chạy lại toàn bộ suite; không bỏ qua ca lỗi.
>
> <details><summary>Edited 2 files</summary>
>
> - Wrote `./BACKEND_WORKLOG.md` (+10 -1)
> - Wrote `./src/specs/003-backend-foundation/evidence.md` (+10 -0)
>
> </details>
</details>

Hiện có **56 file liên quan Spec Kit**, gồm **41 file Markdown**:

| Nhóm | Số file | Chức năng |
|---|---:|---|
| `src/.agents/` | 10 | Skills hướng dẫn AI viết spec, lập plan/tasks, phân tích và triển khai |
| `src/.specify/` | 21 | Templates, scripts, cấu hình workflow và constitution |
| `src/specs/` | 25 | Yêu cầu, kế hoạch, task list, API contract và evidence cho các việc đã làm |

Trong đó **30 file là scaffolding**, **25 file tài liệu được mình viết theo workflow**, **1 file state local**. File `feature.json` đã được ignore, nên có **55 file có thể đưa vào Git**.

Các file MD phục vụ AI, phối hợp nhóm và truy vết yêu cầu; backend không cần chúng để chạy. `spec.md` nói **làm gì**, `plan.md` nói **làm thế nào**, `tasks.md` ghi **việc cần thực hiện**.

**Test trước push đã hoàn tất:**

- Phát hiện và sửa race giữa startup log và handler SIGTERM.
- Regression SIGTERM: **10/10 PASS**.
- Unit: **12/12 PASS**.
- Integration: **10/10 PASS**, chạy lần hai cũng PASS.
- Rà diff PASS; test container đã dọn.

Đã ghi [evidence](./src/specs/003-backend-foundation/evidence.md). **Chưa commit/push.**

> vậy giờ có thể  push theo quy trình an toàn chưa?

<details><summary>3 previous messages</summary>

> Có. Mình sẽ rà diff và xác minh remote/nhánh đích, commit phần BE-00–06 đã kiểm tra, rồi push `feat/backend-foundation`. Bộ test vừa PASS; mình sẽ chạy lại nếu phát hiện thay đổi code mới.
>
> Context compaction
>
> Source: automatic
> Status: completed
>
> Remote đã xác minh, nhánh `feat/backend-foundation` chưa tồn tại trên GitHub. Mình đang commit phần BE-00–06 đã kiểm tra; `.env`, dependencies và trạng thái Spec Kit cục bộ được loại khỏi commit.
</details>

Đã push an toàn BE-00–06 lên [feat/backend-foundation](https://github.com/Dai2716/Nexus_CRM/tree/feat/backend-foundation).

- Test PASS: **12/12 unit**, **10/10 integration × 2 lần**.
- Commit code: `e9db8ae`; commit cập nhật log: `e0aa1c4`.
- SHA local khớp remote, working tree sạch.
- Không đưa `.env`/dependencies lên; chưa merge `main` hay deploy.

Tiếp theo là **BE-07**.

> tiếp theo làm BE07

<details><summary>6 previous messages</summary>

> Mình sẽ đọc phạm vi BE-07 và code auth hiện có, triển khai phần cần thiết, chạy test rồi cập nhật worklog.
>
> BE-07 chỉ làm schema staff/session và bootstrap admin; login controller thuộc BE-08. Mình sẽ dùng workflow Spec Kit cho bước này và giữ tài liệu ngắn, tập trung vào thay đổi DB và bằng chứng test.
>
> Schema cũ đã có users, teams và refresh tokens. Mình sẽ thêm migration để chống trùng email sau `trim + lowercase`, kiểm tra staff thuộc đúng team/org và bổ sung session storage. Nếu dữ liệu cũ không hợp lệ, migration sẽ dừng và rollback để review.
>
> Bootstrap admin sẽ cần bật rõ ràng, không có mật khẩu mặc định; chạy lại không đổi mật khẩu tài khoản đã có. Login/logout vẫn giữ phạm vi cho BE-08–10.
>
> Spec/plan/tasks BE-07 đã rà xong: 5 yêu cầu đều có task kiểm tra, không thấy xung đột với constitution. Có một bước chuyển tiếp được ghi rõ: tokens cũ sẽ được gắn session, còn controller cũ vẫn chạy đến khi BE-08 thay cách cấp token.
>
> Bộ test đã PASS **12 unit và 17 integration, integration chạy lại 2 lần**. Các ca mới kiểm tra email trùng, team khác org, giữ nguyên dữ liệu/token cũ và bootstrap đồng thời không tạo trùng.
>
> Mình đang bổ sung ca lỗi khi ghi admin để xác minh rollback cả organization, cùng kiểm tra CLI không in credentials.
>
> BE-07 đã PASS **12/12 unit và 18/18 integration × 2 lần**, gồm rollback khi ghi admin và giữ nguyên tokens đã hết hạn/thu hồi. Container test đã được dọn.
>
> Mình đang cập nhật runbook và worklog để bàn giao BE-07. Nhánh hiện tại là `feat/staff-identity`; chưa commit/push.
</details>

Đã triển khai **BE-07**, sẵn sàng review:

- Migration staff/team: chống trùng email chuẩn hóa, kiểm tra password hash và team cùng org.
- Bổ sung session storage, giữ nguyên dữ liệu/token cũ hợp lệ.
- Bootstrap admin cần opt-in; chạy lại không đổi mật khẩu.
- Test PASS: **12/12 unit, 18/18 integration × 2 lần**.

Đã cập nhật [worklog](./BACKEND_WORKLOG.md). Chưa commit/push; login và thực thi session sẽ làm ở **BE-08–10**.

> tiếp tục tới BE10 luôn

<details><summary>4 previous messages</summary>

> Mình sẽ làm tiếp BE-08 đến BE-10: login và nhận diện người dùng, logout/đổi mật khẩu, rồi kiểm tra session và tài khoản inactive. Sau đó mình chạy test toàn bộ phần auth, cập nhật worklog và bàn giao.
>
> Mình giữ JWT access 15 phút và refresh cookie 7 ngày theo contract. Logout sẽ thu hồi đúng session; đổi mật khẩu thu hồi tất cả session của tài khoản. Middleware sẽ đọc role/team hiện tại từ DB.
>
> Login/refresh/logout sẽ yêu cầu `Origin` và `X-CSRF-Protection: 1`. Mình dùng giới hạn mặc định 10 lần login/IP trong 15 phút, lưu bộ đếm trong DB để áp dụng thống nhất giữa các process.
>
> BE-08–10 đã triển khai và PASS **13 unit, 26 integration × 2 lần**. Test đã xác nhận refresh đồng thời chỉ có một request thành công, logout chặn access token cũ, đổi mật khẩu thu hồi mọi session và role/team lấy từ DB.
>
> Mình đang kiểm tra thêm lỗi khi tạo session và race giữa login/refresh với thu hồi session, rồi hoàn tất tài liệu bàn giao.
>
> Bộ test cuối đã PASS **13/13 unit và 30/30 integration × 2 lần**, gồm các ca race và rollback bổ sung. Mình đang chốt worklog; BE-11 về permission/data scope sẽ là bước tiếp theo.
>
> Frontend cần thêm header CSRF cho login/refresh/logout để dùng contract mới. Phần frontend chưa được sửa hay kiểm thử trong lượt này.
</details>

Đã hoàn tất implementation **BE-08–10**:

- **BE-08:** login, giới hạn đăng nhập, `/me`; bỏ public signup.
- **BE-09:** refresh nguyên tử, logout thu hồi session, đổi mật khẩu thu hồi tất cả session.
- **BE-10:** kiểm tra JWT/session/account hiện tại từ DB; cấu hình cookie và CSRF.

Test PASS **13/13 unit, 30/30 integration × 2 lần**, gồm race và rollback.

Đã cập nhật worklog; **chưa commit/push**. Frontend cần thêm header CSRF. Bước tiếp theo: **BE-11 — permission và data scope**.

> check xem trên repo đã có push mới nào từ backend chưa

<details><summary>1 previous message</summary>

> Mình sẽ kiểm tra các nhánh backend trên remote và so với mốc push gần nhất.
</details>

Đã kiểm tra trực tiếp remote: **chưa có push backend mới** so với lần trước.

- `feat/backend-foundation` vẫn ở `e0aa1c4` — BE-00–06.
- `main` vẫn ở `1befc79`.
- **BE-07–10 đang ở local**, chưa commit/push; remote chưa có nhánh `feat/staff-identity`.

> test lại lần cuối những gì đã làm được từ BE7-BE10 rồi push lên nhánh theo quy định và theo các bước an toàn

<details><summary>2 previous messages</summary>

> Mình sẽ chạy lại bộ test BE-07–10, rà diff và file nhạy cảm, rồi commit/push lên `feat/staff-identity`. Sau push mình sẽ kiểm tra SHA local khớp remote và cập nhật worklog.
>
> Lần test cuối đã PASS **13/13 unit và 30/30 integration × 2 lần**, exit 0; container test đã được dọn. Diff và các file được ignore đã kiểm tra xong. Remote chưa có `feat/staff-identity`; mình sẽ push rõ đích nhánh này, không merge hay deploy.
</details>

Đã test lại và push an toàn **BE-07–10** lên [feat/staff-identity](https://github.com/Dai2716/Nexus_CRM/tree/feat/staff-identity).

- PASS **13/13 unit, 30/30 integration × 2 lần**.
- Commit code: `34d8305`; cập nhật worklog: `183aa66`.
- SHA local khớp remote, working tree sạch.
- Không push/merge `main`, chưa deploy.

Frontend cần tích hợp header CSRF trước kiểm thử full-stack.
