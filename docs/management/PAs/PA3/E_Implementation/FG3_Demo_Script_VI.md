# Kịch bản demo FG3 — Lead Management & Handover

**Mục tiêu:** Trình diễn trọn vẹn 8 use case UC-LM-01–08 trên ứng dụng Nexus CRM, có lời thuyết minh và kiểm tra kết quả trên giao diện.  
**Thời lượng gợi ý:** 8–10 phút.  
**Người trình bày:** [Tên người trình bày] · **Môi trường:** [URL/môi trường demo] · **Tài khoản:** Counselor, Manager (cùng team), Admin (nếu sẵn có).

> Kịch bản bám theo các thao tác đang có trong giao diện Lead Management. Chuẩn bị dữ liệu sạch trước khi quay; điều chỉnh tên mẫu nếu dữ liệu demo đã tồn tại. Không đưa dữ liệu cá nhân thật vào video.

## Chuẩn bị trước khi ghi hình

- Dùng bộ dữ liệu tổng hợp do backend seed tạo ra (hướng dẫn tại [README backend](../../../../../src/backend/README.md#demo-data-seeding)). Tài khoản: `manager@demo.vn`, `tvv@demo.vn`, `tvv2@demo.vn` (hai Counselor cùng team), và `admin@demo.vn`; mật khẩu demo được ghi trong README backend.
- Bộ seed có lead ở các trạng thái New, Contacted, Consulting, Lost, Enrolled; một lead chưa phân công; hai Counselor có workload khác nhau; lead Nguyen Minh An có task đang mở và lịch hẹn sắp tới để thử chuyển giao.
- Tạo lead mới **Nguyen Bao Demo**, số `+84900000007`, email `nguyen.bao.demo@example.test`, nguồn Facebook và ghi chú nhu cầu học IELTS. Tránh dùng thông tin liên hệ thật.
- Chuẩn bị nội dung cập nhật ghi chú “Ưu tiên gọi buổi tối”; stage chuyển từ New sang Contacted; lý do Lost mẫu “Chưa phù hợp thời điểm”.
- Nếu demo duplicate, dùng số/email đã có trong môi trường demo và chỉ xác nhận khi sẵn sàng tạo bản ghi trùng. Không bắt buộc demo nhánh này để hoàn tất use case chính.
- Mở sẵn ứng dụng ở trang Leads. Đóng các tab/thông báo không liên quan.

## Mở đầu (20 giây)

**Thao tác:** Hiển thị trang Leads.

**Thuyết minh:** “Xin chào, đây là phần demo FG3 — Lead Management & Handover của Nexus CRM. Nhóm chức năng hỗ trợ tiếp nhận lead, tra cứu và cập nhật hồ sơ, theo dõi pipeline, lưu trữ lead, tìm nhanh và bàn giao người phụ trách. Tôi sẽ lần lượt trình diễn đủ tám use case trên ứng dụng.”

## UC-LM-01 — Tạo lead (Create Lead) · 1 phút

**Thao tác:** Nhấn **Create lead**. Nhập Nguyen Bao Demo và thông tin liên hệ mẫu ở phần chuẩn bị, chọn nguồn Facebook; điền nhu cầu học IELTS và ghi chú nếu cần. Nhấn **Create lead**. Nếu cảnh báo liên hệ trùng xuất hiện, dừng lại giải thích; chỉ xác nhận nếu đó là dữ liệu demo đã chuẩn bị. Xác nhận bản ghi mới xuất hiện trong danh sách.

**Thuyết minh:** “Đầu tiên là tiếp nhận một học viên tiềm năng. Form lưu thông tin liên hệ, nguồn, khóa học quan tâm và nhu cầu học tập. Hệ thống yêu cầu tên và ít nhất một cách liên hệ; số điện thoại được kiểm tra định dạng. Nếu phát hiện liên hệ có thể trùng, cảnh báo không tiết lộ hồ sơ nào đang khớp. Tạo xong, lead được lưu và sẵn sàng cho các bước chăm sóc tiếp theo.”

**Kết quả cần chỉ ra:** Tạo thành công; lead mới có trạng thái ban đầu New. Tùy vai trò, Manager có thể chọn Counselor phụ trách ngay trên form.

## UC-LM-02 — Xem danh sách lead (View Lead List) · 1 phút

**Thao tác:** Trở về trang Leads nếu đang ở form. Lọc Stage = New, nhấn **Apply filters**; tiếp đó thử Source = Facebook hoặc nhập từ khóa một phần tên/số điện thoại trong bộ lọc danh sách. Xóa bộ lọc bằng **Clear**. Nếu đăng nhập Manager, chỉ ra bộ lọc Counselor; nếu dữ liệu đủ, chọn một người phụ trách. Cuộn xuống chỉ ra phân trang.

**Thuyết minh:** “Danh sách là điểm làm việc tổng quan. Người dùng có thể lọc theo trạng thái, nguồn, khoảng ngày tạo và từ khóa; Manager còn lọc theo Counselor trong phạm vi nhóm. Có thể đổi số dòng mỗi trang và chuyển trang. Phạm vi dữ liệu phụ thuộc quyền của tài khoản: Counselor làm việc với lead được giao, còn Manager theo dõi lead của nhóm.”

**Kết quả cần chỉ ra:** Kết quả thay đổi sau khi áp dụng filter; **Clear** khôi phục danh sách.

## UC-LM-03 — Xem chi tiết lead (View Lead Detail) · 45 giây

**Thao tác:** Mở lead Nguyễn Minh An bằng cách nhấn tên trong bảng. Chỉ ra thông tin liên hệ, nguồn, nhu cầu học tập, stage, người phụ trách và lịch sử stage/phân công nếu có.

**Thuyết minh:** “Từ danh sách, tôi mở hồ sơ chi tiết để xem đầy đủ ngữ cảnh chăm sóc. Các hành động hiển thị phụ thuộc vai trò và quyền truy cập; hệ thống kiểm tra quyền trước khi trả thông tin. Ví dụ, Counselor không thể xem lead thuộc người khác.”

**Kết quả cần chỉ ra:** Hồ sơ chi tiết tải thành công, có thông tin lead và các thao tác phù hợp với vai trò.

## UC-LM-04 — Chỉnh sửa lead (Edit Lead) · 45 giây

**Thao tác:** Nhấn **Edit lead**. Cập nhật ghi chú thành “Ưu tiên gọi buổi tối”; lưu thay đổi và xác nhận nội dung mới trên trang chi tiết. Không thay số/email trong lần demo chính để tránh cảnh báo duplicate bất ngờ.

**Thuyết minh:** “Khi có thêm thông tin sau lần trao đổi, người có quyền có thể chỉnh sửa hồ sơ. Tôi cập nhật ghi chú chăm sóc và lưu lại. Nếu thay đổi số điện thoại hoặc email, hệ thống cũng kiểm tra khả năng trùng; các trường stage và người phụ trách được quản lý qua thao tác riêng để giữ lịch sử rõ ràng.”

**Kết quả cần chỉ ra:** Ghi chú cập nhật được lưu và hiển thị sau khi quay lại chi tiết.

## UC-LM-05 — Cập nhật giai đoạn pipeline (Update Pipeline Stage) · 1 phút

**Thao tác:** Mở lead **Nguyen Minh An** đang ở New, chọn **Update stage**. Chuyển sang Contacted và xác nhận. Chỉ ra stage mới và lịch sử stage. Nếu muốn minh họa quy tắc Lost, dùng lead **Pham Duc Minh**: chọn Lost, nhập lý do bắt buộc, rồi xác nhận.

**Thuyết minh:** “Tiếp theo là cập nhật tiến độ chăm sóc. Tôi chuyển lead từ New sang Contacted. Mỗi lần chuyển stage được ghi nhận để có thể truy vết. Nếu đánh dấu Lost, người dùng phải nhập lý do. Lead Enrolled là trạng thái kết thúc nên không thể đổi stage; mở lại lead Lost về New chỉ dành cho Manager và cần lý do.”

**Kết quả cần chỉ ra:** Stage mới hiển thị; lịch sử stage phản ánh thay đổi. Không cần thực hiện nhánh Lost nếu thời lượng hạn chế.

## UC-LM-06 — Lưu trữ lead (Archive Lead) · 45 giây

**Thao tác:** Với Manager, mở lead demo **Tran Gia Bao** (Contacted). Nhấn **Archive lead**, đọc hộp xác nhận, chọn xác nhận. Quay lại danh sách và tìm lead để chỉ ra lead không còn trong danh sách hoạt động. Không lưu trữ lead Enrolled.

**Thuyết minh:** “Manager có thể lưu trữ lead cũ hoặc không còn phù hợp. Đây là lưu trữ mềm: lead được ẩn khỏi danh sách hoạt động, dữ liệu vẫn được giữ để bảo toàn tham chiếu và lịch sử. Counselor không có thao tác này; lead đã Enrolled không được lưu trữ.”

**Kết quả cần chỉ ra:** Lead rời khỏi danh sách hoạt động sau khi xác nhận. Đây là thao tác làm thay đổi dữ liệu; chỉ dùng bản ghi demo.

## UC-LM-07 — Tìm nhanh (Quick Search Lead) · 45 giây

**Thao tác:** Tại trang Leads, nhập “Minh An” vào **Quick search** và nhấn **Quick search**. Mở lead Nguyen Minh An từ kết quả; sau đó chọn **Back to filtered list** để trở về kết quả lọc thông thường.

**Thuyết minh:** “Quick Search hỗ trợ tìm nhanh lead đang hoạt động mà người dùng có quyền truy cập, theo tên, số điện thoại hoặc email. Kết quả giới hạn tối đa 20 hồ sơ. Khác với bộ lọc danh sách, đây là luồng tìm riêng để đi nhanh đến hồ sơ cần xử lý.”

**Kết quả cần chỉ ra:** Kết quả khớp truy vấn và giới hạn kết quả; điều hướng vào chi tiết hoạt động.

## UC-LM-08 — Phân công / chuyển giao lead (Assign / Reassign Leads) · 1 phút 15 giây

**Thao tác:** Đăng nhập Manager. Mở **Nguyen Minh An** (đang do `Synthetic counselor` phụ trách) và chọn **Reassign lead**. Hộp thoại hiển thị hai Counselor cùng workload hiện tại; chọn `Synthetic counselor 2` có workload thấp hơn, nhập ghi chú bàn giao như “Ưu tiên gọi về lộ trình IELTS”, rồi xác nhận. Chỉ ra số task đang mở và lịch hẹn sắp tới đã chuyển trong thông báo thành công; sau đó xem lịch sử phân công trên chi tiết lead. Đăng nhập Counselor 2 để xác nhận lead xuất hiện trong phạm vi truy cập của người nhận. Đăng nhập Admin, mở **Audit log** và chỉ ra bản ghi assign. Hai task đang mở và lịch hẹn scheduled được chuyển; task done và lịch hẹn completed vẫn thuộc Counselor cũ.

**Thuyết minh:** “Cuối cùng là bàn giao lead. Manager có thể phân công trong team; Admin có quyền trong phạm vi tổ chức. Tôi chọn lead, chọn Counselor nhận và thêm ghi chú để người tiếp nhận biết việc cần làm. Hệ thống ghi nhận thay đổi và hiển thị trạng thái gửi thông báo trong ứng dụng. Có thể phân công theo lô, tối đa 50 lead mỗi lần. Với lead Lost hoặc Enrolled, phải nhập ghi chú bàn giao đủ điều kiện.”

**Kết quả cần chỉ ra:** Workload Counselor đích thấp hơn trước khi nhận lead; thông báo cho biết số task/lịch hẹn được chuyển; chi tiết lead có assignment history mới; Audit log có action `assign`. Nếu notification có trạng thái pending, trình bày đúng trạng thái đó, không khẳng định đã gửi thành công.

## Kết thúc (20 giây)

**Thao tác:** Trở lại danh sách Leads.

**Thuyết minh:** “Như vậy, demo đã đi qua đầy đủ tám use case của FG3: tạo lead, xem danh sách, xem chi tiết, chỉnh sửa, cập nhật pipeline, lưu trữ, tìm nhanh và phân công hoặc chuyển giao. Các thao tác được giới hạn theo vai trò, còn những thay đổi quan trọng như stage và assignment có lịch sử để hỗ trợ theo dõi. Cảm ơn mọi người.”

## Checklist quay demo

- [ ] Đã thể hiện UC-LM-01 Create Lead.
- [ ] Đã thể hiện UC-LM-02 View Lead List và ít nhất một bộ lọc.
- [ ] Đã mở hồ sơ UC-LM-03 View Lead Detail.
- [ ] Đã lưu thay đổi UC-LM-04 Edit Lead.
- [ ] Đã đổi stage và chỉ ra lịch sử UC-LM-05.
- [ ] Đã trình diễn lưu trữ bằng lead demo hợp lệ UC-LM-06.
- [ ] Đã tìm và mở kết quả UC-LM-07 Quick Search.
- [ ] Đã phân công hoặc chuyển giao UC-LM-08 và chỉ ra người nhận/lịch sử.
- [ ] Không dùng dữ liệu cá nhân thật; không quay token, mật khẩu hoặc dữ liệu nhạy cảm.
- [ ] Đã rà lại âm thanh, tên gọi vai trò và thông tin môi trường trước khi nộp.

**Lưu ý phạm vi:** Bulk Import Leads không thuộc tám use case của FG3 và không nằm trong kịch bản này. Kịch bản trình bày cách vận hành giao diện; kiểm thử API/integration hiện có không thay thế cho việc xác nhận bằng video trên trình duyệt.
