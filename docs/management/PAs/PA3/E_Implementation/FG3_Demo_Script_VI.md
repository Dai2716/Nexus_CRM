# Kịch bản Demo FG3 — Lead Management & Handover (Vừa đọc vừa thao tác)

> **Hướng dẫn sử dụng:** Kịch bản này được thiết kế theo dạng **lời thoại liền mạch**. Bạn không cần học thuộc trước hay nhìn qua lại giữa hai cột thao tác/lời nói. Chỉ cần bật phần mềm quay màn hình, vừa đọc to từng câu từng chữ theo thứ tự từ trên xuống dưới, vừa dùng chuột click và gõ phím theo đúng nội dung bạn đang nói.

---

## 🛠️ Chuẩn bị 1 phút trước khi bấm quay

1. **Dữ liệu sạch:** Đã chạy seed dữ liệu mẫu (hoặc chạy `npm run db:seed:reset` ở thư mục backend).
2. **Đăng nhập sẵn:** Mở trình duyệt, đăng nhập tài khoản Manager:
   - Email: `manager@demo.vn`
   - Mật khẩu: `demo123456`
3. **Mở sẵn màn hình:** Mở sẵn trang danh sách **Leads** (`http://localhost:5173/leads`). Đóng các tab hoặc thông báo không cần thiết.
4. **Bật quay màn hình** và bắt đầu đọc từ phần dưới đây!

---

## 🎙️ NỘI DUNG QUAY DEMO

### Mở đầu

Xin chào thầy cô và các bạn, hôm nay mình xin phép demo nhóm chức năng **FG3 — Quản lý Lead và Bàn giao (Lead Management & Handover)** trên hệ thống Nexus CRM.

Hiện tại trên màn hình, mình đang ở giao diện danh sách Leads với tài khoản vai trò Manager. Sau đây mình sẽ lần lượt đi qua trọn vẹn cả 8 use case của nhóm chức năng này.

---

### UC-LM-01: Tạo lead mới (Create Lead)

Đầu tiên là use case **UC-LM-01 — Tạo lead mới**.

Trên trang danh sách Leads, mình bấm vào nút **Create lead** ở góc trên bên phải.

Hệ thống điều hướng sang form tạo lead. Bây giờ mình sẽ nhập thông tin tiếp nhận một học viên tiềm năng mới:
- Tại ô **Full name**, mình nhập: `Nguyen Bao Demo`
- Tại ô **Phone**, mình nhập số điện thoại: `0900000007`
- Tại ô **Email**, mình nhập: `nguyen.bao.demo@example.test`
- Tại ô **Source**, mình chọn nguồn là: `Facebook`
- Ở mục khóa học quan tâm, mình tích chọn một khóa học có sẵn, ví dụ: `IELTS Preparation`
- Tại ô **Learning needs**, mình ghi chú nhu cầu: `Cần tư vấn khóa học IELTS cấp tốc`
- Tại ô **Notes**, mình ghi chú thêm: `Học viên ưu tiên học ca tối sau 19h`

Sau khi đã điền đầy đủ các thông tin cần thiết, mình bấm nút **Create lead** ở cuối form để lưu.

Hệ thống đã tạo thành công và tự động chuyển về lại danh sách Leads. Chúng ta có thể thấy lead `Nguyen Bao Demo` vừa được tạo đã xuất hiện ngay ở đầu danh sách với trạng thái ban đầu là `New`.

---

### UC-LM-02: Xem danh sách và lọc lead (View Lead List)

Tiếp theo là use case **UC-LM-02 — Xem danh sách và sử dụng các bộ lọc**.

Hiện tại màn hình đang hiển thị danh sách các lead với đầy đủ các trường thông tin: Họ tên, Số điện thoại, Email, Trạng thái pipeline, Nguồn và Người phụ trách.

Bây giờ mình sẽ thử áp dụng các bộ lọc ở thanh công cụ phía trên:
- Đầu tiên, tại ô lọc **Stage**, mình chọn trạng thái là `New`, sau đó bấm nút **Apply filters**. Danh sách lập tức chỉ còn lại các lead đang ở trạng thái New.
- Tiếp theo, mình lọc kết hợp thêm nguồn: tại ô **Source**, mình chọn `Facebook`, rồi lại bấm nút **Apply filters**. Kết quả hiển thị đúng các lead vừa ở trạng thái New vừa đến từ nguồn Facebook.
- Để quay trở về danh sách đầy đủ ban đầu, mình bấm vào nút **Clear**. Toàn bộ các bộ lọc được xóa và danh sách hiển thị lại toàn bộ các lead.

Ngoài ra, vì mình đang đăng nhập với quyền Manager, hệ thống còn cung cấp thêm bộ lọc theo **Counselor** trong nhóm để mình dễ dàng quản trị theo từng nhân viên tư vấn. Ở phía cuối trang cũng có thanh phân trang để điều chỉnh số dòng hiển thị và chuyển trang linh hoạt.

---

### UC-LM-03: Xem chi tiết hồ sơ lead (View Lead Detail)

Bây giờ chúng ta sang use case **UC-LM-03 — Xem chi tiết hồ sơ lead**.

Từ bảng danh sách, mình bấm trực tiếp vào tên của lead **Nguyen Minh An**.

Màn hình chi tiết của lead Nguyễn Minh An mở ra. Tại đây, hệ thống gom nhóm thông tin rất trực quan và rõ ràng:
- Khối **Lead** hiển thị trạng thái hiện tại, nguồn tiếp nhận, ngày tạo và người tạo.
- Khối **Contact** hiển thị đầy đủ số điện thoại, email và thông tin người giám hộ.
- Khối **Admissions context** cho biết khóa học quan tâm, nhu cầu học tập và các ghi chú tư vấn.
- Khối **Assignment** cho biết người đang trực tiếp phụ trách là `Synthetic counselor`.
- Đặc biệt ở phía dưới có hai bảng lịch sử cực kỳ quan trọng là **Stage history** ghi lại tiến trình thay đổi giai đoạn và **Assignment history** ghi lại lịch sử bàn giao.

Mọi nút thao tác hiển thị trên màn hình đều được kiểm soát chặt chẽ theo đúng phân quyền của tài khoản đang đăng nhập.

---

### UC-LM-04: Chỉnh sửa thông tin lead (Edit Lead)

Tiếp tục với use case **UC-LM-04 — Chỉnh sửa thông tin lead**.

Vẫn tại trang chi tiết của Nguyễn Minh An, mình bấm vào nút **Edit lead** ở góc trên bên phải.

Giao diện chỉnh sửa mở ra. Giả sử sau khi trao đổi thêm với phụ huynh, mình cần cập nhật lại thông tin:
- Mình cuộn xuống ô **Notes**, và bổ sung thêm nội dung: `Ưu tiên gọi vào buổi tối sau 19h`.

Sau đó, mình bấm nút **Save changes** ở cuối trang để lưu thay đổi.

Hệ thống thông báo thành công và chuyển về lại trang chi tiết. Nhìn vào mục Notes trong khối Admissions context, chúng ta thấy ghi chú mới `Ưu tiên gọi vào buổi tối sau 19h` đã được cập nhật ngay lập tức.

Lưu ý rằng những thông tin quan trọng như trạng thái pipeline và người phụ trách sẽ không sửa tùy tiện ở form này mà được quản lý qua các quy trình riêng để lưu vết lịch sử.

---

### UC-LM-05: Cập nhật giai đoạn pipeline (Update Pipeline Stage)

Bây giờ là use case **UC-LM-05 — Cập nhật giai đoạn pipeline**.

Hồ sơ của Nguyễn Minh An hiện đang ở giai đoạn `new`. Sau khi đã liên hệ được với học viên, mình sẽ tiến hành chuyển giai đoạn:
- Ở phần thao tác nhanh phía trên, tại ô **Move to stage**, mình chọn chuyển sang giai đoạn `contacted`.
- Sau đó, mình bấm nút **Update stage**.

Trạng thái của lead lập tức chuyển sang `contacted`.

Bây giờ mình cuộn xuống phần **Stage history**: một dòng lịch sử mới toanh vừa được hệ thống tự động ghi nhận, thể hiện rõ việc chuyển từ `new` sang `contacted`, có đầy đủ thời gian chính xác và tên người thực hiện thay đổi.

Hệ thống cũng có quy tắc ràng buộc rất chặt chẽ: nếu chọn chuyển sang trạng thái `lost`, người dùng bắt buộc phải nhập lý do mất lead; còn nếu lead đã đạt trạng thái `enrolled` thì đây là trạng thái kết thúc, không thể tự ý chuyển lùi lại.

---

### UC-LM-06: Lưu trữ lead (Archive Lead)

Tiếp theo là use case **UC-LM-06 — Lưu trữ lead**.

Trước hết, mình bấm vào liên kết **← Back to leads** ở góc trên để quay lại danh sách chính.

Để minh họa tính năng lưu trữ, mình tìm và bấm mở lead demo tên là **Tran Gia Bao**.

Vì đang đăng nhập với quyền Manager, ở phần thao tác mình có nút **Archive lead**. Mình bấm vào nút **Archive lead** này.

Một hộp thoại xác nhận hiện ra. Hệ thống giải thích rõ ràng đây là thao tác lưu trữ mềm: lead sẽ được ẩn khỏi danh sách làm việc thông thường để tránh làm rối mắt, nhưng toàn bộ dữ liệu và lịch sử vẫn được bảo toàn nguyên vẹn trong hệ thống.

Mình bấm **OK** (hoặc nút xác nhận) trên hộp thoại.

Hệ thống báo đã lưu trữ thành công. Bây giờ mình bấm **← Back to leads** để quay lại danh sách. Chúng ta quan sát thấy lead `Tran Gia Bao` đã hoàn toàn không còn xuất hiện trong danh sách lead hoạt động nữa.

---

### UC-LM-07: Tìm nhanh lead (Quick Search Lead)

Bây giờ chúng ta sang use case **UC-LM-07 — Tìm nhanh lead**.

Ngay tại màn hình danh sách Leads, ở thanh công cụ phía trên có ô **Quick search**.

Mình nhấp vào ô này và gõ từ khóa: `Minh An`, rồi bấm nút **Quick search**.

Hệ thống lập tức lọc ra kết quả tìm nhanh khớp chính xác với `Nguyen Minh An`. Tính năng Quick Search này tìm kiếm cực kỳ tiện lợi trên cả ba trường: Họ tên, Số điện thoại hoặc Email, và trả về nhanh tối đa 20 kết quả liên quan nhất.

Từ kết quả tìm kiếm, mình có thể click trực tiếp vào tên **Nguyen Minh An** để truy cập thẳng vào hồ sơ chi tiết.

Sau khi xem xong, mình bấm nút **Back to filtered list** để thoát khỏi chế độ tìm nhanh và quay lại danh sách bộ lọc ban đầu.

---

### UC-LM-08: Phân công và bàn giao lead (Assign / Reassign Lead)

Và cuối cùng là use case **UC-LM-08 — Phân công và bàn giao lead**.

Từ danh sách, mình bấm mở lại hồ sơ của lead **Nguyen Minh An**.

Hiện tại ở khối Assignment, lead này đang được giao cho `Synthetic counselor` phụ trách. Mình sẽ thực hiện bàn giao học viên này sang cho một bạn tư vấn viên khác bằng cách bấm vào nút **Reassign lead** ở phía trên.

Hộp thoại bàn giao hiện ra. Điểm rất hay là hệ thống hiển thị luôn danh sách các Counselor trong nhóm cùng với khối lượng công việc hiện tại (workload) của từng bạn.
- Nhìn vào đây, mình thấy `Synthetic counselor 2` đang có ít lead hơn, nên mình sẽ chọn phân công cho `Synthetic counselor 2` để cân bằng tải cho nhóm.
- Tại ô ghi chú bàn giao (**Handover note**), mình nhập: `Học viên cần tư vấn gấp lộ trình IELTS ca tối, nhờ bạn hỗ trợ sớm`.

Sau đó, mình bấm nút xác nhận **Reassign**.

Hệ thống thông báo bàn giao lead thành công! Điều đặc biệt là hệ thống tự động chuyển toàn bộ các công việc đang mở và lịch hẹn sắp tới của lead này sang cho Counselor mới tiếp quản.

Bây giờ mình cuộn xuống phần **Assignment history** ở cuối trang: hệ thống đã ghi nhận một dòng lịch sử bàn giao mới, thể hiện rõ việc chuyển từ `Synthetic counselor` sang `Synthetic counselor 2`, ghi rõ ngày giờ, người thực hiện và đúng nguyên văn ghi chú bàn giao mà mình vừa nhập.

---

### Kết thúc

Bây giờ mình bấm vào **← Back to leads** để quay trở lại giao diện chính.

Như vậy, mình đã vừa trình diễn trọn vẹn cả 8 use case thuộc nhóm chức năng **FG3 — Quản lý Lead và Bàn giao** trên hệ thống Nexus CRM: từ tạo mới lead, xem danh sách và lọc đa tiêu chí, xem chi tiết hồ sơ, chỉnh sửa thông tin, cập nhật giai đoạn pipeline, lưu trữ lead, tìm kiếm nhanh cho đến bàn giao công việc kèm lưu vết lịch sử đầy đủ.

Cảm ơn thầy cô và các bạn đã chú ý theo dõi phần demo này!
