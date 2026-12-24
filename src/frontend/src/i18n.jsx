import { createContext, useContext, useEffect, useState } from 'react';

const translations = {
  'Dashboard': 'Tổng quan', 'Admissions pipeline': 'Quy trình tuyển sinh', 'Leads': 'Khách hàng tiềm năng',
  'Create lead': 'Tạo khách hàng tiềm năng', 'Name, phone, or email': 'Tên, số điện thoại hoặc email',
  'Filter the lead list': 'Lọc danh sách khách hàng', 'Stage': 'Giai đoạn', 'All stages': 'Tất cả giai đoạn',
  'New': 'Mới', 'Contacted': 'Đã liên hệ', 'Consulting': 'Đang tư vấn', 'Trial': 'Học thử', 'Enrolled': 'Đã đăng ký', 'Lost': 'Không theo học',
  'Source': 'Nguồn', 'All sources': 'Tất cả nguồn', 'Walk-in': 'Đến trực tiếp', 'Referral': 'Giới thiệu', 'Phone Call': 'Gọi điện', 'Other': 'Khác',
  'Created from': 'Tạo từ ngày', 'Created through': 'Đến ngày', 'Counselor': 'Tư vấn viên', 'All Counselors': 'Tất cả tư vấn viên',
  'Apply filters': 'Áp dụng bộ lọc', 'Clear': 'Xóa', 'Quick search (up to 20 matches)': 'Tìm nhanh (tối đa 20 kết quả)',
  'Search accessible active leads': 'Tìm khách hàng đang hoạt động bạn có quyền xem', 'Quick search': 'Tìm nhanh',
  'Back to filtered list': 'Quay lại danh sách đã lọc', 'Loading leads…': 'Đang tải khách hàng…',
  'Showing at most 20 quick-search matches.': 'Hiển thị tối đa 20 kết quả tìm nhanh.', 'Assign selected': 'Phân công mục đã chọn',
  'Clear selection': 'Bỏ chọn tất cả', 'Select': 'Chọn', 'Name': 'Tên', 'Phone': 'Điện thoại', 'Email': 'Email',
  'Created': 'Ngày tạo', 'Edit': 'Chỉnh sửa', 'Rows per page': 'Số dòng mỗi trang', 'Previous': 'Trước', 'Next': 'Tiếp',
  'Close': 'Đóng', 'Assign to': 'Phân công cho', 'Choose a Counselor': 'Chọn tư vấn viên',
  'Handover note': 'Ghi chú bàn giao', 'Cancel': 'Hủy', 'Done': 'Hoàn tất', 'Edit lead': 'Chỉnh sửa khách hàng tiềm năng',
  'Reassign lead': 'Phân công lại', 'Request team handover': 'Yêu cầu chuyển Lead sang nhóm khác',
  'Destination team': 'Nhóm đích', 'Choose a destination team': 'Chọn nhóm đích',
  'Loading destination teams…': 'Đang tải danh sách nhóm đích…',
  'No active destination teams available.': 'Không có nhóm đích nào đang hoạt động.',
  'Unable to load destination teams.': 'Không thể tải danh sách nhóm đích.',
  'Handover note (optional)': 'Ghi chú bàn giao (không bắt buộc)',
  'Send handover request': 'Gửi yêu cầu chuyển nhóm', 'Sending request…': 'Đang gửi yêu cầu…',
  'The handover request is pending. This Lead stays in its current team until the destination Manager approves.': 'Yêu cầu chuyển nhóm đang chờ xử lý. Lead vẫn ở nhóm hiện tại cho đến khi Quản lý nhóm đích duyệt.',
  'Unable to submit handover request. Please check the destination and try again.': 'Không thể gửi yêu cầu chuyển nhóm. Hãy kiểm tra nhóm đích và thử lại.',
  'Move to stage': 'Chuyển sang giai đoạn', 'Choose a stage': 'Chọn giai đoạn',
  'Reason': 'Lý do', 'Update stage': 'Cập nhật giai đoạn', 'Archive lead': 'Lưu trữ khách hàng tiềm năng',
  'Lead': 'Khách hàng tiềm năng', 'Last updated': 'Cập nhật lần cuối',
  'Created by': 'Người tạo', 'Contact': 'Liên hệ', 'Guardian': 'Phụ huynh', 'Guardian phone': 'Điện thoại phụ huynh',
  'Guardian email': 'Email phụ huynh', 'Admissions context': 'Thông tin tuyển sinh', 'Courses': 'Khóa học',
  'Learning needs': 'Nhu cầu học tập', 'Notes': 'Ghi chú', 'Assignment': 'Phân công', 'Team': 'Nhóm',
  'Stage history': 'Lịch sử giai đoạn', 'Assignment history': 'Lịch sử phân công', 'No stage history recorded.': 'Chưa có lịch sử giai đoạn.',
  'No handovers recorded.': 'Chưa có lịch sử bàn giao.', 'Full name': 'Họ và tên', 'Guardian name': 'Tên phụ huynh',
  'Owner': 'Người phụ trách', 'Select a Counselor': 'Chọn tư vấn viên', 'Courses of interest': 'Khóa học quan tâm',
  'Provide at least one learner contact method. Phone numbers are saved in Vietnamese international format.': 'Vui lòng cung cấp ít nhất một phương thức liên hệ học viên. Số điện thoại được lưu theo định dạng quốc tế của Việt Nam.',
  'Students': 'Học viên', 'Guardians': 'Phụ huynh', 'Tasks': 'Công việc', 'Task': 'Công việc', 'Due': 'Hạn hoàn thành',
  'Appointments calendar': 'Lịch hẹn', 'Appointments': 'Lịch hẹn',
  'Schedule Placement Test / Trial Class': 'Lên lịch kiểm tra đầu vào / học thử',
  'Appointment type': 'Loại lịch hẹn', 'Placement Test': 'Kiểm tra đầu vào', 'Trial Class': 'Lớp học thử',
  'Assigned proctor / Counselor': 'Nhân viên / tư vấn viên phụ trách', 'Date and start time': 'Ngày và giờ bắt đầu',
  'End time': 'Giờ kết thúc', 'Room': 'Phòng', 'A call reminder task is assigned to this Counselor and is due before the appointment.': 'Đã tạo nhắc việc gọi cho tư vấn viên trước lịch hẹn.',
  'Confirm Appointment': 'Xác nhận lịch hẹn', 'No appointments scheduled.': 'Chưa có lịch hẹn nào.',
  'Date and time': 'Ngày và giờ', 'Appointment': 'Lịch hẹn',
  'Course': 'Khóa học', 'Unable to load appointments': 'Không thể tải lịch hẹn',
  'Appointment timeline': 'Dòng thời gian lịch hẹn', 'Call reminder due before': 'Nhắc gọi trước lịch hẹn lúc',
  'scheduled': 'đã lên lịch', 'completed': 'đã hoàn thành',
  'Loading appointments…': 'Đang tải lịch hẹn…', 'No upcoming appointments.': 'Chưa có lịch hẹn sắp tới.',
  'Loading Counselors…': 'Đang tải danh sách tư vấn viên…',
  'Unable to load available Counselors': 'Không thể tải danh sách tư vấn viên phù hợp',
  'An error occurred while saving the appointment. Please check connection and retry.': 'Không thể lưu lịch hẹn. Vui lòng kiểm tra kết nối và thử lại.',
  'The end time must be later than the start time.': 'Giờ kết thúc phải sau giờ bắt đầu.',
  'Choose an active Counselor for this appointment': 'Hãy chọn tư vấn viên đang hoạt động cho lịch hẹn này',
  'Assigned staff member is unavailable': 'Nhân viên được chọn hiện không khả dụng',
  'Appointment overlaps another scheduled appointment': 'Lịch hẹn bị trùng với một lịch đã lên lịch khác',
  'Placement tests and trial classes can only be scheduled for Consulting or Trial leads': 'Chỉ có thể lên lịch kiểm tra đầu vào hoặc học thử cho khách hàng ở giai đoạn Đang tư vấn hoặc Học thử',
  'Appointment scheduling is not permitted': 'Bạn không có quyền lên lịch hẹn',
  'Assignee': 'Người phụ trách', 'Overdue': 'Quá hạn', 'OVERDUE': 'QUÁ HẠN',
  'The task deadline must be in the future.': 'Hạn chót của công việc phải ở thời điểm trong tương lai.',
  'Activities': 'Hoạt động', 'Subject': 'Chủ đề', 'Occurred': 'Thời điểm', 'Email drafts': 'Bản nháp email',
  'Purpose': 'Mục đích', 'Users': 'Người dùng', 'Role': 'Vai trò', 'Audit log': 'Nhật ký kiểm tra',
  'Create user': 'Tạo người dùng', 'Creating user…': 'Đang tạo người dùng…', 'User created.': 'Đã tạo người dùng.',
  'No team': 'Không thuộc nhóm', 'Select an active team': 'Chọn nhóm đang hoạt động',
  'No active teams are available.': 'Không có nhóm nào đang hoạt động.',
  'Unable to load active teams.': 'Không thể tải danh sách nhóm đang hoạt động.',
  'Select an active team for a Manager or Counselor.': 'Hãy chọn nhóm đang hoạt động cho Quản lý hoặc Tư vấn viên.',
  'Unable to create user. Please check the form and try again.': 'Không thể tạo người dùng. Hãy kiểm tra biểu mẫu và thử lại.',
  'Entity': 'Đối tượng', 'Action': 'Thao tác', 'Time': 'Thời gian', 'Tìm kiếm...': 'Tìm kiếm...',
  'Đăng xuất': 'Đăng xuất', 'Unable to load leads': 'Không thể tải danh sách khách hàng', 'Unable to search leads': 'Không thể tìm khách hàng',
  'Enter at least two characters to search.': 'Nhập ít nhất hai ký tự để tìm kiếm.', 'No active leads found.': 'Không tìm thấy khách hàng đang hoạt động.',
  'Loading lead details…': 'Đang tải thông tin khách hàng…', 'Loading lead form…': 'Đang tải biểu mẫu…',
  'Lead not found.': 'Không tìm thấy khách hàng.', 'Back to leads': 'Quay lại danh sách', 'No active leads match these search or filter criteria.': 'Không có khách hàng đang hoạt động phù hợp với tìm kiếm hoặc bộ lọc.',
  'Workload counts active leads in New, Contacted, Consulting, and Trial.': 'Số lượng công việc tính các khách hàng đang ở giai đoạn Mới, Đã liên hệ, Đang tư vấn và Học thử.',
  'Loading Counselor workload…': 'Đang tải khối lượng công việc của tư vấn viên…',
  'No eligible active Counselors are available.': 'Không có tư vấn viên đang hoạt động phù hợp.',
  ' (optional)': ' (không bắt buộc)', ' (at least 10 characters required)': ' (bắt buộc, ít nhất 10 ký tự)',
  'Confirm assignment': 'Xác nhận phân công', 'Saving…': 'Đang lưu…', 'Assigning…': 'Đang phân công…',
  'Unable to load the form data': 'Không thể tải dữ liệu biểu mẫu', 'Unable to save this lead': 'Không thể lưu khách hàng này',
  'Lead not found or unavailable': 'Không tìm thấy khách hàng hoặc bạn không có quyền truy cập',
  'A lead with matching contact information may already exist. No matching lead details are shown.': 'Có thể đã tồn tại khách hàng có thông tin liên hệ trùng khớp. Chi tiết khách hàng trùng khớp sẽ không được hiển thị.',
  'Confirm and save': 'Xác nhận và lưu', 'Save changes': 'Lưu thay đổi',
  'Sign in': 'Đăng nhập', 'Password': 'Mật khẩu', 'Sign in failed': 'Đăng nhập thất bại',
  'Register as Manager': 'Đăng ký làm quản lý', 'Manager registration': 'Đăng ký tài khoản quản lý',
  'Create Manager account': 'Tạo tài khoản quản lý', 'Creating account…': 'Đang tạo tài khoản…',
  'Counselor registration': 'Đăng ký tài khoản tư vấn viên', 'Registration type': 'Hình thức đăng ký',
  'Manager': 'Quản lý',
  'Request to join a team': 'Gửi yêu cầu tham gia nhóm', 'Reapply with an existing account': 'Đăng ký lại bằng tài khoản hiện có',
  'Reapply for a team': 'Đăng ký lại vào nhóm', 'Reapplying…': 'Đang gửi yêu cầu đăng ký lại…',
  'Submitting request…': 'Đang gửi yêu cầu…', 'Select a team': 'Chọn nhóm',
  'Enter the Team ID provided by your organization': 'Nhập Team ID do tổ chức cung cấp',
  'A Team ID only identifies a team. It does not grant access; an active Manager of that team must approve your request.': 'Team ID chỉ dùng để xác định nhóm, không cấp quyền truy cập; Manager đang hoạt động của nhóm đó phải duyệt yêu cầu của bạn.',
  'Loading teams…': 'Đang tải danh sách nhóm…', 'Unable to load teams.': 'Không thể tải danh sách nhóm.',
  'No active teams are available. Please try again later.': 'Hiện không có nhóm nào đang hoạt động. Vui lòng thử lại sau.',
  'Counselor request submitted': 'Đã gửi yêu cầu tham gia nhóm',
  'Your new request is pending review by an active Manager of the selected team. You are not signed in or activated.': 'Yêu cầu mới đang chờ Quản lý đang hoạt động của nhóm đã chọn duyệt. Bạn chưa được đăng nhập hoặc kích hoạt.',
  'Only an active Manager of the selected team can approve the request. Team ID identifies the team but does not grant team access.': 'Chỉ Quản lý đang hoạt động của nhóm đã chọn mới có thể duyệt yêu cầu. Team ID xác định nhóm nhưng không cấp quyền truy cập nhóm.',
  'Withdraw your request': 'Rút yêu cầu', 'Withdraw request': 'Rút yêu cầu',
  'Withdrawing request…': 'Đang rút yêu cầu…', 'Request withdrawn': 'Đã rút yêu cầu',
  'Your request has been withdrawn. You can submit a new request using your existing account.': 'Yêu cầu đã được rút. Bạn có thể gửi yêu cầu mới bằng tài khoản hiện có.',
  'Submit another request': 'Gửi yêu cầu khác',
  'Check request status': 'Kiểm tra trạng thái yêu cầu', 'Check status': 'Kiểm tra trạng thái',
  'Checking status…': 'Đang kiểm tra trạng thái…',
  'Check the request status with your existing email and password.': 'Kiểm tra trạng thái yêu cầu bằng email và mật khẩu hiện có.',
  'Latest request status:': 'Trạng thái yêu cầu mới nhất:',
  'Pending': 'Đang chờ', 'Approved': 'Đã duyệt', 'Rejected': 'Bị từ chối',
  'Withdrawn': 'Đã rút', 'Expired': 'Đã hết hạn', 'Cancelled': 'Đã hủy', 'Unknown': 'Không xác định',
  'Your previous request ended because the team was disbanded.': 'Yêu cầu trước đây đã kết thúc vì nhóm đã giải thể.',
  'You can reapply using this account and select an active team.': 'Bạn có thể đăng ký lại bằng tài khoản này và chọn một nhóm đang hoạt động.',
  'Reapply using this account': 'Đăng ký lại bằng tài khoản này',
  'Credentials could not be verified. Check them and try again.': 'Không thể xác minh thông tin đăng nhập. Hãy kiểm tra và thử lại.',
  'No membership request was found.': 'Không tìm thấy yêu cầu tham gia nhóm.',
  'Request status could not be checked. Please try again.': 'Không thể kiểm tra trạng thái yêu cầu. Vui lòng thử lại.',
  'The email or password is incorrect.': 'Email hoặc mật khẩu không chính xác.',
  'Unable to reapply. Check the details and try again.': 'Không thể gửi yêu cầu lại. Hãy kiểm tra thông tin và thử lại.',
  'Unable to submit the request. Please try again.': 'Không thể gửi yêu cầu. Vui lòng thử lại.',
  'This request is no longer available.': 'Yêu cầu này không còn khả dụng.',
  'Unable to withdraw the request. Please try again.': 'Không thể rút yêu cầu. Vui lòng thử lại.',
  'At least 12 characters.': 'Mật khẩu cần có ít nhất 12 ký tự.',
  'Your Manager account and team are ready. Sign in with your email and password to continue.': 'Tài khoản quản lý và nhóm của bạn đã sẵn sàng. Hãy đăng nhập bằng email và mật khẩu để tiếp tục.',
  'This email is already registered.': 'Email này đã được đăng ký.',
  'Check the form and try again.': 'Vui lòng kiểm tra thông tin và thử lại.',
  'Too many registration attempts. Please try again later.': 'Bạn đã thử đăng ký quá nhiều lần. Vui lòng thử lại sau.',
  'Registration failed. Please try again.': 'Đăng ký không thành công. Vui lòng thử lại.',
  'Team requests': 'Yêu cầu tham gia nhóm', 'Team membership requests': 'Yêu cầu tham gia nhóm',
  'Lead handovers': 'Yêu cầu bàn giao Lead', 'Lead handover inbox': 'Hộp thư bàn giao Lead',
  'Lead ID': 'Mã Lead', 'Source team': 'Nhóm nguồn', 'Requested by': 'Manager yêu cầu',
  'Requested': 'Thời điểm yêu cầu', 'Destination Counselor': 'Tư vấn viên nhận Lead',
  'No pending Lead handover requests.': 'Không có yêu cầu bàn giao Lead đang chờ.',
  'Loading Lead handover requests…': 'Đang tải yêu cầu bàn giao Lead…',
  'Unable to load Lead handover requests.': 'Không thể tải yêu cầu bàn giao Lead.',
  'Unable to load active Counselors.': 'Không thể tải danh sách tư vấn viên đang hoạt động.',
  'No active Counselors available.': 'Không có tư vấn viên đang hoạt động.',
  'Select a Counselor before approving.': 'Hãy chọn tư vấn viên trước khi duyệt.',
  'Handover request approved.': 'Đã duyệt yêu cầu bàn giao Lead.',
  'Handover request rejected.': 'Đã từ chối yêu cầu bàn giao Lead.',
  'This handover request is no longer available.': 'Yêu cầu bàn giao này không còn khả dụng.',
  'This handover request was already decided.': 'Yêu cầu bàn giao này đã được xử lý.',
  'Unable to update this handover request. Please retry.': 'Không thể xử lý yêu cầu bàn giao. Vui lòng thử lại.',
  'Refresh': 'Tải lại',
  'Teams': 'Nhóm', 'Team list': 'Danh sách nhóm', 'Team details': 'Thông tin nhóm',
  'Create team': 'Tạo nhóm', 'Edit team': 'Chỉnh sửa nhóm', 'Team ID': 'Team ID', 'Team ID:': 'Team ID:',
  'Team name': 'Tên nhóm', 'Description (optional)': 'Mô tả (không bắt buộc)',
  'Team ID is generated by the system and cannot be changed.': 'Team ID do hệ thống tạo và không thể thay đổi.',
  'Description must be 500 characters or fewer.': 'Mô tả không được vượt quá 500 ký tự.',
  'Team created.': 'Đã tạo nhóm.', 'Team changes saved.': 'Đã lưu thay đổi nhóm.',
  'Disband team': 'Giải thể nhóm', 'Disbanding…': 'Đang giải thể…',
  'Confirm team disbandment': 'Xác nhận giải thể nhóm',
  'This action is permanent. Counselors will be deactivated, Lead team assignments cleared, open tasks closed, future appointments cancelled, and a final snapshot recorded.': 'Thao tác này không thể hoàn tác. Tư vấn viên sẽ bị vô hiệu hóa, Lead sẽ được gỡ khỏi nhóm, công việc đang mở sẽ đóng, lịch hẹn tương lai sẽ hủy và hệ thống sẽ lưu ảnh chụp cuối.',
  'Type': 'Nhập', 'to confirm': 'để xác nhận', 'Enter the exact team name to confirm disbandment.': 'Nhập chính xác tên nhóm để xác nhận giải thể.',
  'Confirm disbandment': 'Xác nhận giải thể', 'Checking disbandment availability…': 'Đang kiểm tra khả năng giải thể nhóm…',
  'Team disbandment is disabled until team isolation checks are complete.': 'Chức năng giải thể nhóm đang tắt cho đến khi hoàn tất kiểm tra cách ly dữ liệu theo nhóm.',
  'Disband this team? This action cannot be undone.': 'Giải thể nhóm này? Không thể hoàn tác thao tác này.',
  'Team disbanded.': 'Đã giải thể nhóm.',
  'Team disbandment is currently unavailable.': 'Hiện chưa thể giải thể nhóm.',
  'Unable to check team disbandment availability.': 'Không thể kiểm tra trạng thái khả dụng của chức năng giải thể nhóm.',
  'The team changed before disbandment. Reload and try again.': 'Nhóm đã thay đổi trước khi giải thể. Hãy tải lại rồi thử lại.',
  'Unable to disband the team. No partial changes were saved.': 'Không thể giải thể nhóm. Không có thay đổi dở dang nào được lưu.',
  'Unable to disband the team. Please try again.': 'Không thể giải thể nhóm. Vui lòng thử lại.',
  'Disbandment results': 'Kết quả giải thể', 'Counselors deactivated:': 'Tư vấn viên đã vô hiệu hóa:',
  'Lead team assignments cleared:': 'Lead đã gỡ khỏi nhóm:', 'Open tasks closed:': 'Công việc đang mở đã đóng:',
  'Future appointments cancelled:': 'Lịch hẹn tương lai đã hủy:',
  'Pending membership requests cancelled:': 'Yêu cầu tham gia nhóm đang chờ đã hủy:',
  'Team name must be between 2 and 100 characters.': 'Tên nhóm phải có từ 2 đến 100 ký tự.',
  'A team with this name already exists in the organization.': 'Tên nhóm này đã được sử dụng trong tổ chức.',
  'You do not have permission to view teams.': 'Bạn không có quyền xem danh sách nhóm.',
  'You do not have permission to manage teams.': 'Bạn không có quyền quản lý nhóm.',
  'Unable to load team details.': 'Không thể tải thông tin nhóm.',
  'Unable to save the team. Please try again.': 'Không thể lưu nhóm. Vui lòng thử lại.',
  'Check the team name and description, then try again.': 'Kiểm tra tên và mô tả nhóm rồi thử lại.',
  'Team not found.': 'Không tìm thấy nhóm.',
  'No teams have been created.': 'Chưa có nhóm nào được tạo.',
  'No team is assigned to your account.': 'Tài khoản của bạn chưa được gán vào nhóm nào.',
  'Select a team to view its details.': 'Chọn một nhóm để xem thông tin.',
  'Loading team details…': 'Đang tải thông tin nhóm…',
  'No description provided.': 'Chưa có mô tả.', 'Status': 'Trạng thái', 'Active': 'Đang hoạt động',
  'Disbanded': 'Đã giải thể', '· Disbanded': '· Đã giải thể',
  'This disbanded team is read-only.': 'Nhóm đã giải thể chỉ có thể xem.',
  'Disbandment history': 'Lịch sử giải thể', 'Final team snapshot': 'Số liệu cuối của nhóm',
  'Loading team history…': 'Đang tải lịch sử nhóm…', 'Team history is not available.': 'Chưa có lịch sử giải thể khả dụng.',
  'Unable to load team history.': 'Không thể tải lịch sử nhóm.', 'Snapshot captured:': 'Thời điểm chụp:',
  'Team totals': 'Tổng số của nhóm', 'Active Leads': 'Lead đang hoạt động',
  'Open tasks': 'Công việc đang mở', 'Overdue tasks': 'Công việc quá hạn',
  'Unscoped active Leads:': 'Lead đang hoạt động chưa gán nhóm:',
  'Team metrics exclude Leads with team_id = NULL.': 'Số liệu nhóm không bao gồm Lead có team_id = NULL.',
  'Counselor roster': 'Danh sách tư vấn viên', 'Counselor ID:': 'Mã tư vấn viên:',
  'No Counselors were recorded in this snapshot.': 'Ảnh chụp này không ghi nhận tư vấn viên nào.',
  'Loading team requests…': 'Đang tải yêu cầu tham gia nhóm…',
  'No pending team requests.': 'Không có yêu cầu tham gia nhóm nào đang chờ.',
  'Unable to load team requests.': 'Không thể tải danh sách yêu cầu tham gia nhóm.',
  'Request ID': 'Mã yêu cầu', 'Expires': 'Hết hạn',
  'Actions': 'Thao tác', 'Approve': 'Duyệt', 'Reject': 'Từ chối',
  'Approving…': 'Đang duyệt…', 'Rejecting…': 'Đang từ chối…',
  'Request approved.': 'Đã duyệt yêu cầu.', 'Request rejected.': 'Đã từ chối yêu cầu.',
  'This request expired or is no longer available.': 'Yêu cầu đã hết hạn hoặc không còn khả dụng.',
  'This request was already decided or is no longer pending.': 'Yêu cầu đã được xử lý hoặc không còn ở trạng thái chờ.',
  'Unable to update this request. Please refresh and try again.': 'Không thể cập nhật yêu cầu này. Vui lòng tải lại trang và thử lại.',
  'Loading…': 'Đang tải...', 'New leads': 'Lead mới', 'Conversion rate': 'Tỷ lệ chuyển đổi',
  'Enrollments by course': 'Đăng ký theo khóa', 'Counselor performance': 'Hiệu suất tư vấn viên',
  'Converted': 'Đã chuyển đổi', 'Tasks completed': 'Task xong',
  'Staff & Teams': 'Nhân sự & Nhóm', 'AI email': 'Email AI', 'Search...': 'Tìm kiếm...',
  'Unable to load data': 'Lỗi tải dữ liệu',
  'Lead assigned.': 'Đã phân công lead.', 'Transferred': 'Đã chuyển giao',
  'open tasks and': 'công việc đang mở và', 'scheduled appointments.': 'lịch hẹn sắp tới.',
  'Notification:': 'Thông báo:', 'delivered': 'đã gửi', 'pending': 'đang chờ', 'failed': 'thất bại',
};
Object.assign(translations, {
  'Lead pipeline': 'Quy trình khách hàng tiềm năng', 'Record Trial Result': 'Ghi nhận kết quả học thử',
  'Edit Trial Result': 'Sửa kết quả học thử', 'Score': 'Điểm số', 'Score scale': 'Thang điểm',
  'Maximum score': 'Điểm tối đa', 'Recommended level': 'Trình độ đề xuất',
  'Instructor comments': 'Nhận xét của giáo viên', 'Admissions recommendation': 'Đề xuất tuyển sinh',
  'Save Trial Result': 'Lưu kết quả học thử', 'Unable to save trial result. Please retry.': 'Không thể lưu kết quả. Vui lòng thử lại.',
  'View lead': 'Xem khách hàng tiềm năng', 'Student enrollment': 'Ghi danh học viên',
  'English': 'Tiếng Anh', 'Sign out': 'Đăng xuất', 'Admissions pipeline': 'Quy trình tuyển sinh',
  'Intake': 'Tiếp nhận', 'Awaiting payment': 'Chờ thanh toán', 'Declined': 'Từ chối',
  'Email AI': 'Trợ lý email AI', 'Audit Log': 'Nhật ký kiểm tra', 'Archived ·': 'Đã lưu trữ ·',
  'Assign': 'Phân công', 'lead': 'khách hàng tiềm năng', 'leads': 'khách hàng tiềm năng',
  'Admin': 'Quản trị viên', 'admin': 'quản trị viên', 'manager': 'quản lý', 'counselor': 'tư vấn viên',
  'Facebook': 'Facebook', 'Website': 'Website', 'Phone Call': 'Gọi điện',
  'Assigned Counselor': 'Tư vấn viên phụ trách', 'All leads': 'Tất cả khách hàng tiềm năng',
  'Unassigned': 'Chưa phân công', 'Filter the lead list': 'Lọc danh sách khách hàng tiềm năng',
  'Created through': 'Đến ngày', 'Quick search (up to 20 matches)': 'Tìm nhanh (tối đa 20 kết quả)',
  'Showing at most 20 quick-search matches.': 'Hiển thị tối đa 20 kết quả tìm nhanh.',
  'No active leads match these search or filter criteria.': 'Không có khách hàng tiềm năng đang hoạt động phù hợp với tiêu chí tìm kiếm hoặc bộ lọc.',
  'Select': 'Chọn', 'Source': 'Nguồn',
  'Page': 'Trang', 'leads · Page': 'khách hàng · Trang', 'of': 'trên',
  'Select a Counselor': 'Chọn tư vấn viên', 'Choose a Counselor': 'Chọn tư vấn viên',
  'No eligible active Counselors are available.': 'Không có tư vấn viên đang hoạt động phù hợp.',
  'Assign to': 'Phân công cho', 'Handover note': 'Ghi chú bàn giao',
  ' (at least 10 characters required)': ' (bắt buộc, ít nhất 10 ký tự)',
  ' (optional)': ' (không bắt buộc)', 'Confirm assignment': 'Xác nhận phân công',
  'Assigning…': 'Đang phân công…', 'Workload counts active leads in New, Contacted, Consulting, and Trial.': 'Khối lượng công việc tính các khách hàng tiềm năng đang ở trạng thái Mới, Đã liên hệ, Đang tư vấn và Học thử.',
  'Lead assigned.': 'Đã phân công khách hàng tiềm năng.', 'Transferred': 'Đã chuyển giao',
  'open tasks and': 'công việc đang mở và', 'scheduled appointments.': 'lịch hẹn đã lên lịch.',
  'Notification:': 'Thông báo:', 'notifications': 'thông báo', 'pending': 'đang chờ', 'delivered': 'đã gửi', 'failed': 'thất bại',
  'Convert Lead to Student': 'Chuyển khách hàng tiềm năng thành học viên',
  'Registration complete': 'Hoàn tất đăng ký', 'Choose a class': 'Chọn lớp học',
  'Enter the Student and Guardian profile.': 'Nhập hồ sơ học viên và phụ huynh.',
  'The class registration has been saved.': 'Đã lưu đăng ký lớp học.',
  'Student': 'Học viên', 'Full name': 'Họ và tên', 'Date of birth': 'Ngày sinh',
  'Guardian (optional)': 'Phụ huynh (không bắt buộc)', 'Relationship': 'Mối quan hệ',
  'Parent, sibling…': 'Cha/mẹ, anh/chị/em…', 'Continue: choose class': 'Tiếp tục: chọn lớp học',
  'Loading available classes…': 'Đang tải các lớp học…',
  'No class intakes are available for this Lead’s courses.': 'Không có đợt khai giảng nào cho các khóa học của khách hàng tiềm năng này.',
  'Full': 'Đã đủ chỗ', 'seats remaining': 'chỗ còn lại', 'Confirm class registration': 'Xác nhận đăng ký lớp học',
  'Registering…': 'Đang đăng ký…', 'Back': 'Quay lại', 'Class registration is complete. The Lead stage is now Enrolled.': 'Đã hoàn tất đăng ký lớp học. Trạng thái khách hàng tiềm năng hiện là Đã đăng ký.',
  'Create Follow-up Task': 'Tạo công việc cần theo dõi', 'Task Title': 'Tên công việc',
  'e.g. Call student for test schedule': 'Ví dụ: Gọi học viên để trao đổi lịch kiểm tra',
  'Priority': 'Mức độ ưu tiên', 'low': 'thấp', 'medium': 'trung bình', 'high': 'cao',
  'Due Date & Time': 'Ngày và giờ đến hạn', 'Instructions / Description (optional)': 'Hướng dẫn / Mô tả (không bắt buộc)',
  'Specific points to cover...': 'Các nội dung cần trao đổi...', 'Creating…': 'Đang tạo…', 'Save Task': 'Lưu công việc',
  'Reschedule Task': 'Đổi lịch công việc', 'New Due Date & Time': 'Ngày và giờ đến hạn mới',
  'Reason for Rescheduling': 'Lý do đổi lịch', 'Reason for extending deadline...': 'Lý do gia hạn...',
  'Confirm Reschedule': 'Xác nhận đổi lịch', 'Complete Task': 'Hoàn thành công việc',
  'Mark': 'Đánh dấu', 'as done?': 'là hoàn thành?', 'Outcome Notes': 'Ghi chú kết quả',
  'Summary of result or notes...': 'Tóm tắt kết quả hoặc ghi chú...', 'Completing…': 'Đang hoàn thành…',
  'Mark as Done': 'Đánh dấu hoàn thành', 'Outcome:': 'Kết quả:', 'Completed:': 'Hoàn thành:',
  'Status:': 'Trạng thái:', 'Due:': 'Đến hạn:', 'Assigned to:': 'Giao cho:',
  'Reschedule': 'Đổi lịch', 'Mark Complete': 'Đánh dấu hoàn thành', 'No follow-up tasks scheduled.': 'Chưa có công việc theo dõi nào được lên lịch.',
  'Activity Timeline': 'Dòng thời gian tương tác', 'Interaction type': 'Loại tương tác',
  'Call': 'Cuộc gọi', 'Meeting': 'Cuộc họp', 'Note': 'Ghi chú', 'Email': 'Email',
  'Summary': 'Nội dung', 'characters': 'ký tự', 'Add Interaction': 'Thêm tương tác',
  'Save Interaction': 'Lưu tương tác', 'No interactions recorded.': 'Chưa có tương tác nào được ghi nhận.',
  'Archived leads are read-only.': 'Khách hàng tiềm năng đã lưu trữ chỉ có thể xem.',
  'You can view the timeline but cannot add interactions.': 'Bạn có thể xem dòng thời gian nhưng không có quyền thêm tương tác.',
  'Stage history': 'Lịch sử giai đoạn', 'Assignment history': 'Lịch sử phân công',
  'No stage history recorded.': 'Chưa có lịch sử giai đoạn.', 'No handovers recorded.': 'Chưa có lịch sử bàn giao.',
  'Staff': 'Nhân viên', 'Trial class': 'Lớp học thử', 'Available actions': 'Thao tác khả dụng',
  'Archived': 'Đã lưu trữ', 'Edit lead': 'Chỉnh sửa khách hàng tiềm năng',
  'Reassign lead': 'Phân công lại', 'Convert and register in a class': 'Chuyển đổi và đăng ký lớp học',
  'Continue class registration': 'Tiếp tục đăng ký lớp học', 'Move to stage': 'Chuyển sang giai đoạn',
  'Choose a stage': 'Chọn giai đoạn', 'Update stage': 'Cập nhật giai đoạn',
  'Archive lead': 'Lưu trữ khách hàng tiềm năng', 'Follow-up Tasks': 'Công việc cần theo dõi',
  '+ Add Follow-up Task': '+ Thêm công việc theo dõi', '+ Add Interaction': '+ Thêm tương tác',
  'Loading interactions…': 'Đang tải tương tác…',
  'Retry': 'Thử lại', 'Loading lead details…': 'Đang tải thông tin khách hàng tiềm năng…',
  'Loading lead form…': 'Đang tải biểu mẫu khách hàng tiềm năng…',
  'Lead not found or unavailable': 'Không tìm thấy khách hàng tiềm năng hoặc bạn không có quyền truy cập',
  'Unable to load interactions': 'Không thể tải các tương tác',
  'Unable to save interaction. Please retry.': 'Không thể lưu tương tác. Vui lòng thử lại.',
  'Lead not found.': 'Không tìm thấy khách hàng tiềm năng.', 'Back to leads': 'Quay lại danh sách khách hàng tiềm năng',
  'Lead': 'Khách hàng tiềm năng', 'Last updated': 'Cập nhật lần cuối',
  'Created by': 'Người tạo', 'Contact': 'Liên hệ', 'Guardian': 'Phụ huynh',
  'Guardian phone': 'Điện thoại phụ huynh', 'Guardian email': 'Email phụ huynh',
  'Admissions context': 'Thông tin tuyển sinh', 'Learning needs': 'Nhu cầu học tập',
  'Assignment': 'Phân công', 'Team': 'Nhóm', 'Created': 'Ngày tạo', 'Edit': 'Chỉnh sửa',
  'New leads': 'Khách hàng tiềm năng mới', 'Conversion rate': 'Tỷ lệ chuyển đổi',
  'Enrollments by course': 'Đăng ký theo khóa học', 'Counselor performance': 'Hiệu suất tư vấn viên',
  'Converted': 'Đã chuyển đổi', 'Tasks completed': 'Công việc đã hoàn thành',
  'Create lead': 'Tạo khách hàng tiềm năng', 'Name, phone, or email': 'Tên, số điện thoại hoặc email',
  'All stages': 'Tất cả giai đoạn', 'All sources': 'Tất cả nguồn', 'Created from': 'Tạo từ ngày',
  'Quick search': 'Tìm nhanh', 'Back to filtered list': 'Quay lại danh sách đã lọc',
  'Clear selection': 'Bỏ chọn', 'Previous': 'Trước', 'Next': 'Tiếp theo',
  'Rows per page': 'Số dòng mỗi trang', 'Students': 'Học viên', 'Guardians': 'Phụ huynh',
  'Courses': 'Khóa học', 'Tasks': 'Công việc', 'Activities': 'Hoạt động', 'Email drafts': 'Bản nháp email',
  'Users': 'Người dùng', 'Audit log': 'Nhật ký kiểm tra', 'Search…': 'Tìm kiếm…',
  'Type': 'Loại', 'Occurred': 'Thời điểm', 'Purpose': 'Mục đích',
  'Entity': 'Đối tượng', 'Action': 'Thao tác', 'Time': 'Thời gian', 'Code': 'Mã', 'Status': 'Trạng thái',
  'Unable to load data': 'Không thể tải dữ liệu', 'Unable to load leads': 'Không thể tải khách hàng tiềm năng',
  'Unable to search leads': 'Không thể tìm khách hàng tiềm năng',
  'Enter at least two characters to search.': 'Nhập ít nhất hai ký tự để tìm kiếm.',
  'No active leads found.': 'Không tìm thấy khách hàng tiềm năng đang hoạt động.',
  'Sign in': 'Đăng nhập', 'Sign-in failed': 'Đăng nhập không thành công',
  'Dashboard': 'Tổng quan', 'Loading dashboard…': 'Đang tải trang tổng quan…',
  'Unable to load available classes': 'Không thể tải danh sách lớp học',
  'Unable to convert this Lead to a Student': 'Không thể chuyển khách hàng tiềm năng này thành học viên',
  'Unable to register this Student in the selected class': 'Không thể đăng ký học viên vào lớp đã chọn',
  'Unable to create follow-up task': 'Không thể tạo công việc theo dõi',
  'Unable to reschedule task': 'Không thể đổi lịch công việc', 'Unable to complete task': 'Không thể hoàn thành công việc',
  'Unable to load Counselor workload': 'Không thể tải khối lượng công việc của tư vấn viên',
  'Unable to load the form data': 'Không thể tải dữ liệu biểu mẫu',
  'Unable to save this lead': 'Không thể lưu khách hàng tiềm năng này',
  'A lead with matching contact information may already exist. No matching lead details are shown.': 'Có thể đã tồn tại khách hàng tiềm năng có thông tin liên hệ trùng khớp. Không hiển thị thông tin chi tiết của khách hàng trùng khớp.',
  'Confirm and save': 'Xác nhận và lưu', 'Save changes': 'Lưu thay đổi',
  'Guardian name': 'Tên phụ huynh',
  'Owner': 'Người phụ trách',
  'Courses of interest': 'Khóa học quan tâm', 'Provide at least one learner contact method. Phone numbers are saved in Vietnamese international format.': 'Vui lòng cung cấp ít nhất một phương thức liên hệ học viên. Số điện thoại được lưu theo định dạng quốc tế của Việt Nam.',
  'Conflict:': 'Xung đột:',
  'new': 'mới', 'contacted': 'đã liên hệ', 'consulting': 'đang tư vấn', 'trial': 'học thử',
  'enrolled': 'đã đăng ký', 'lost': 'không theo học', 'open': 'đang mở', 'done': 'hoàn thành',
  'Pipeline': 'Tiến trình tuyển sinh', 'Course suggestions': 'Gợi ý khóa học', 'Study schedule': 'Lịch học mong muốn',
  'Suggestions follow fixed rules and do not reserve seats.': 'Gợi ý dựa trên quy tắc cố định và không giữ chỗ.',
  'Generate Course Suggestions': 'Tạo gợi ý khóa học',
  'Enter 1 to 80 characters. The code must be unique.': 'Nhập từ 1 đến 80 ký tự. Mã không được trùng.',
  'Enter 1 to 200 characters.': 'Nhập từ 1 đến 200 ký tự.', 'Enter 1 to 5000 characters.': 'Nhập từ 1 đến 5000 ký tự.',
  'Select a CEFR level from A1 to C2.': 'Chọn trình độ CEFR từ A1 đến C2.',
  'Enter a whole number of weeks from 1 to 520.': 'Nhập số tuần là số nguyên từ 1 đến 520.',
  'Enter a whole amount in VND, 0 or more.': 'Nhập số tiền VND là số nguyên, từ 0 trở lên.',
  'Select an active course.': 'Chọn một khóa học đang hoạt động.', 'Enter a valid start date.': 'Nhập ngày bắt đầu hợp lệ.',
  'End date must be after start date.': 'Ngày kết thúc phải sau ngày bắt đầu.',
  'Describe the schedule in 1 to 500 characters.': 'Mô tả lịch học trong 1 đến 500 ký tự.',
  'Use at most 200 characters.': 'Dùng tối đa 200 ký tự.',
  'Enter a whole number of at least 1, not lower than the students already enrolled.': 'Nhập số nguyên từ 1 trở lên, không thấp hơn số học viên đã ghi danh.',
  'Select at least one schedule slot.': 'Chọn ít nhất một khung giờ học.',
  'Check the highlighted fields.': 'Kiểm tra lại các ô được đánh dấu.',
  'No courses match these filters. Clear the filters to see every course.': 'Không có khóa học phù hợp với bộ lọc. Xóa bộ lọc để xem tất cả khóa học.',
  'Course or intake code': 'Khóa học hoặc mã đợt khai giảng', 'No intakes match this keyword.': 'Không có đợt khai giảng phù hợp với từ khóa.',
  'Class registrations': 'Đăng ký lớp học', 'No class registrations recorded.': 'Chưa có đăng ký lớp học nào.', 'Intakes': 'Đợt khai giảng', 'No intakes found.': 'Không tìm thấy đợt khai giảng.', 'Course saved.': 'Đã lưu khóa học.', 'Intake saved.': 'Đã lưu đợt khai giảng.',
  'Add course interest': 'Thêm khóa học quan tâm', 'Match score': 'Điểm phù hợp', 'Match reasons': 'Lý do phù hợp', 'Matched': 'Phù hợp', 'Not matched': 'Không phù hợp',
  'Goal': 'Mục tiêu', 'Level': 'Trình độ', 'Assessed level': 'Trình độ đã kiểm tra', 'Preferred study schedule': 'Lịch học mong muốn',
  'Generating suggestions…': 'Đang tạo gợi ý…',
  'Add this course to the Lead’s interests before enrollment.': 'Hãy thêm khóa học này vào danh sách quan tâm của khách hàng tiềm năng trước khi ghi danh.',
  'This intake is full. Review another upcoming intake.': 'Lớp này đã đủ chỗ. Hãy xem đợt khai giảng khác.',
  'No courses currently match all specified preferences.': 'Hiện chưa có khóa học nào phù hợp với các tiêu chí đã nêu.',
  'Course of interest is missing.': 'Chưa có khóa học quan tâm.',
  'Placement level is missing. Schedule or record a placement test.': 'Chưa có trình độ đầu vào. Hãy lên lịch hoặc ghi kết quả kiểm tra đầu vào.',
  'Preferred study schedule is missing.': 'Chưa có lịch học mong muốn.',
  'Complete all three learning-profile inputs before generating course suggestions.': 'Hãy bổ sung đủ ba thông tin hồ sơ học tập trước khi tạo gợi ý khóa học.',
  'Unable to evaluate course suggestions at this time.': 'Hiện chưa thể tạo gợi ý khóa học.',
  'This Lead is no longer available to you.': 'Bạn không còn quyền truy cập khách hàng tiềm năng này.',
  'Update Lead information': 'Cập nhật thông tin khách hàng tiềm năng', 'Enroll in this intake': 'Ghi danh vào lớp này', 'Suggested': 'Được gợi ý', 'Suggested intake:': 'Lớp được gợi ý:',
  'It will be preselected after the Student profile is saved.': 'Lớp này sẽ được chọn sẵn sau khi lưu hồ sơ học viên.',
  'The suggested intake is no longer available. Choose another class below.': 'Lớp được gợi ý hiện không còn nhận đăng ký. Hãy chọn lớp khác bên dưới.',
  'Every listed class is full. Choose another course of interest or wait until a seat is released.': 'Tất cả các lớp bên dưới đã đủ chỗ. Hãy chọn khóa học quan tâm khác hoặc chờ đến khi có chỗ trống.',
  'No upcoming class is open for this Lead’s courses of interest:': 'Chưa có lớp sắp khai giảng cho các khóa học mà khách hàng tiềm năng này quan tâm:',
  'Add another course of interest to the Lead, or ask an Admissions Manager to open an intake.': 'Hãy thêm khóa học quan tâm khác cho khách hàng tiềm năng, hoặc đề nghị Quản lý tuyển sinh mở đợt khai giảng.',
  'No upcoming class intake is open. Ask an Admissions Manager to open an intake.': 'Chưa có đợt khai giảng nào đang mở. Hãy đề nghị Quản lý tuyển sinh mở đợt khai giảng.', '· Assigned to:': '· Phụ trách:',
  'todo': 'cần làm', 'doing': 'đang làm', 'Result:': 'Kết quả:',
  'points': 'điểm',
  'cancelled': 'đã hủy', 'active': 'đang hoạt động', 'inactive': 'không hoạt động',
  'Student:': 'Học viên:',
});

Object.assign(translations, {
  'Draft Email with AI': 'Soạn email bằng AI',
  'Drafts are temporary. Review, copy and send manually from your email application.': 'Bản nháp chỉ dùng trong phiên này. Hãy kiểm tra, sao chép và tự gửi bằng ứng dụng email.',
  'This draft is not saved. Discard it and leave?': 'Bản nháp chưa được lưu. Bỏ bản nháp và rời đi?',
  'Mock — synthetic example': 'Mô phỏng — nội dung mẫu', 'Live AI': 'AI trực tiếp', 'AI disabled': 'AI đang tắt',
  'generations remaining this hour': 'lượt tạo còn lại trong giờ', 'Next allowance reset': 'Lượt tiếp theo được khôi phục lúc',
  'Loading email choices…': 'Đang tải lựa chọn email…', 'Refresh choices': 'Tải lại lựa chọn',
  'Purpose': 'Mục đích', 'Course consultation': 'Tư vấn khóa học', 'Follow-up': 'Chăm sóc sau tư vấn',
  'Appointment confirmation': 'Xác nhận lịch hẹn', 'Trial reminder': 'Nhắc lịch học thử',
  'Suitable course': 'Khóa học phù hợp', 'Choose a suitable course': 'Chọn khóa học phù hợp', 'Email language': 'Ngôn ngữ email',
  'Tone': 'Giọng văn', 'Professional': 'Chuyên nghiệp', 'Friendly': 'Thân thiện',
  'Choose an existing appointment': 'Chọn lịch hẹn đã có', 'No eligible appointment for this course and purpose.': 'Không có lịch hẹn phù hợp với khóa học và mục đích này.',
  'Generate Draft': 'Tạo bản nháp', 'Preparing draft… You can continue editing the current text.': 'Đang soạn… Bạn vẫn có thể sửa nội dung hiện tại.',
  'Subject': 'Tiêu đề', 'Email body': 'Nội dung email', 'Copy subject': 'Sao chép tiêu đề', 'Copy body': 'Sao chép nội dung',
  'Rewrite feedback (optional)': 'Yêu cầu viết lại (không bắt buộc)', 'Rewrite': 'Viết lại', 'Regenerate': 'Tạo lại',
  'Replacement preview': 'Xem trước bản thay thế', 'Replace current draft': 'Thay bản nháp hiện tại', 'Keep current draft': 'Giữ bản nháp hiện tại',
  'Replace the current draft with this version?': 'Thay bản nháp hiện tại bằng phiên bản này?',
  'You edited the draft while AI was working. Replacing discards those edits.': 'Bạn đã chỉnh sửa khi AI đang chạy. Thay thế sẽ bỏ những chỉnh sửa đó.',
  'Copied. Paste into your email application and review before sending.': 'Đã sao chép. Dán vào ứng dụng email và kiểm tra trước khi gửi.',
  'Automatic copy is unavailable. Select the text and copy it manually.': 'Không thể sao chép tự động. Hãy chọn nội dung và sao chép thủ công.',
  'Complete course interests, assessed level and availability in the learning profile.': 'Hãy bổ sung khóa học quan tâm, trình độ đã đánh giá và lịch rảnh trong hồ sơ học tập.',
  'No suitable course is available for this profile.': 'Chưa có khóa học phù hợp với hồ sơ này.',
  'Check the selected options and text limits.': 'Kiểm tra lựa chọn và giới hạn độ dài nội dung.',
  'The course or appointment changed. Refresh the choices and select again.': 'Khóa học hoặc lịch hẹn đã thay đổi. Hãy tải lại lựa chọn và chọn lại.',
  'Complete the learning profile or select an eligible appointment.': 'Hoàn thiện hồ sơ học tập hoặc chọn lịch hẹn phù hợp.',
  'Remove sensitive details or unsupported text before rewriting.': 'Bỏ thông tin nhạy cảm hoặc nội dung không phù hợp trước khi viết lại.',
  'Your hourly allowance is used. You can still edit and copy your draft.': 'Bạn đã dùng hết lượt trong giờ. Bạn vẫn có thể chỉnh sửa và sao chép bản nháp.',
  'AI is unavailable. Try again later; your current text is kept.': 'AI chưa khả dụng. Hãy thử lại sau; nội dung hiện tại được giữ nguyên.',
  'The AI response could not be used. Your current text is kept.': 'Không thể sử dụng phản hồi AI. Nội dung hiện tại được giữ nguyên.',
  'AI timed out. Your current text is kept. Retry explicitly when ready.': 'AI quá thời gian chờ. Nội dung hiện tại được giữ nguyên. Bạn có thể chủ động thử lại.',
  'Unable to reach AI. Check your connection and retry.': 'Không thể kết nối AI. Kiểm tra kết nối và thử lại.',
});

// Dashboard (F08), course catalog/intakes/search (F05) and the tabbed Lead detail.
Object.assign(translations, {
  'Admissions Dashboard': 'Tổng quan tuyển sinh', 'View Chart': 'Xem biểu đồ', 'View Table': 'Xem bảng', 'From': 'Từ ngày', 'To': 'Đến ngày',
  'Class Status': 'Trạng thái lớp', 'View Report': 'Xem báo cáo', 'Reset': 'Đặt lại', 'Converted students': 'Học viên đã chuyển đổi',
  'Active enrollments': 'Ghi danh đang hoạt động', 'Follow-up tasks': 'Công việc theo dõi', 'Pending:': 'Chờ xử lý:', 'Overdue:': 'Quá hạn:',
  'Done:': 'Hoàn thành:', 'Current lead distribution by stage': 'Phân bố khách hàng theo giai đoạn', 'Registrations by course': 'Đăng ký theo khóa học',
  'No active registrations in this period.': 'Không có đăng ký nào trong giai đoạn này.', 'Counselor workload & outcomes': 'Khối lượng và kết quả của tư vấn viên',
  'My admissions performance': 'Kết quả tuyển sinh của tôi', 'Active leads': 'Khách hàng đang hoạt động', 'Tasks done': 'Công việc đã xong',
  'Lost reasons': 'Lý do không theo học', 'Count': 'Số lượng', 'Class capacity & schedules': 'Sĩ số và lịch học các lớp', 'Schedule': 'Lịch học',
  'Seats': 'Chỗ', 'All': 'Tất cả', 'All Courses': 'Tất cả khóa học', 'No counselor metrics available.': 'Chưa có số liệu tư vấn viên.',
  'No lost leads recorded in this period.': 'Không có khách hàng nào ngừng theo học trong giai đoạn này.',
  'No class intakes match the selected filters.': 'Không có đợt khai giảng phù hợp với bộ lọc.', 'Report bar chart': 'Biểu đồ cột báo cáo',
  'Unable to load admissions dashboard': 'Không thể tải tổng quan tuyển sinh', 'Role-scoped admissions & workload reports': 'Báo cáo tuyển sinh và khối lượng công việc theo vai trò',
  'left)': 'chỗ trống)',
  'Course catalog': 'Danh mục khóa học', 'Intakes and capacity': 'Đợt khai giảng và sĩ số', 'Search courses and seats': 'Tìm khóa học và chỗ trống',
  'Add course': 'Thêm khóa học', 'Search': 'Tìm kiếm', 'Filter': 'Lọc', 'Course code': 'Mã khóa học', 'Program': 'Chương trình',
  'CEFR level': 'Trình độ CEFR', 'Duration (weeks)': 'Thời lượng (tuần)', 'Base tuition (VND)': 'Học phí cơ bản (VND)', 'Not configured': 'Chưa thiết lập',
  'Course name': 'Tên khóa học', 'Visibility': 'Hiển thị', 'Curriculum': 'Giáo trình', 'Save course': 'Lưu khóa học', 'Add intake': 'Thêm đợt khai giảng',
  'Intake code': 'Mã đợt khai giảng', 'Start date': 'Ngày bắt đầu', 'End date': 'Ngày kết thúc', 'Schedule slots': 'Khung giờ học', 'Occupancy': 'Đã ghi danh',
  'Capacity': 'Sĩ số tối đa', 'Remaining seats': 'Chỗ còn trống', 'Upcoming': 'Sắp khai giảng', 'Upcoming and active': 'Sắp khai giảng và đang học',
  'Keyword': 'Từ khóa', 'Starts from': 'Khai giảng từ ngày', 'Starts through': 'Khai giảng đến ngày', 'Search courses': 'Tìm khóa học',
  'Clear filters': 'Xóa bộ lọc', 'Show intakes': 'Xem đợt khai giảng', 'Available': 'Còn chỗ', 'Limited': 'Sắp hết chỗ',
  'No active intakes currently scheduled for this course. Please contact an Admissions Manager.': 'Khóa học này chưa có đợt khai giảng nào. Vui lòng liên hệ quản lý tuyển sinh.',
  'Weekday morning': 'Sáng ngày thường', 'Weekday afternoon': 'Chiều ngày thường', 'Weekday evening': 'Tối ngày thường',
  'Weekend morning': 'Sáng cuối tuần', 'Weekend afternoon': 'Chiều cuối tuần', 'Weekend evening': 'Tối cuối tuần',
  'Hidden': 'Đã ẩn', 'Draft': 'Bản nháp', 'Closed': 'Đã đóng', 'All statuses': 'Tất cả trạng thái', 'All levels': 'Tất cả trình độ',
  'All schedules': 'Tất cả khung giờ', 'Intake status': 'Trạng thái đợt khai giảng', 'Save intake': 'Lưu đợt khai giảng',
  'Schedule description': 'Mô tả lịch học', 'Instructor (optional)': 'Giảng viên (không bắt buộc)', 'Edit course': 'Sửa khóa học',
  'Edit intake': 'Sửa đợt khai giảng', 'Check this value.': 'Kiểm tra lại giá trị này.', 'Reload latest version': 'Tải phiên bản mới nhất',
  'Hiding this course prevents new suggestions and intakes. Existing students are unaffected.': 'Ẩn khóa học sẽ ngừng gợi ý và mở đợt khai giảng mới. Học viên hiện tại không bị ảnh hưởng.',
  'Current intakes affected:': 'Các đợt khai giảng bị ảnh hưởng:', 'Confirm hide': 'Xác nhận ẩn', 'Keep course active': 'Giữ khóa học hoạt động',
  'Select a level': 'Chọn trình độ', 'Select a course': 'Chọn khóa học', 'Unable to load data. Please retry.': 'Không thể tải dữ liệu. Vui lòng thử lại.',
  'Unable to save. Your input is kept; please retry.': 'Không thể lưu. Dữ liệu đã nhập được giữ lại; vui lòng thử lại.', 'Loading courses…': 'Đang tải khóa học…',
  'Refresh Availability': 'Cập nhật chỗ trống', 'Unable to load seat availability.': 'Không thể tải tình trạng chỗ trống.',
  'No courses found matching your criteria. Try adjusting or clearing some filters.': 'Không tìm thấy khóa học phù hợp. Hãy điều chỉnh hoặc xóa bớt bộ lọc.',
  'This class is full. Choose another intake unless a student cancels.': 'Lớp đã đủ chỗ. Hãy chọn đợt khai giảng khác, trừ khi có học viên hủy.',
  'upcoming': 'sắp khai giảng', 'Overview': 'Tổng quan', 'History': 'Lịch sử', 'Lead sections': 'Các phần thông tin khách hàng',
});

export const aiEmailText = (language, text) => language === 'vi' ? (translations[text] || text) : text;

const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([english, vietnamese]) => [vietnamese, english]));

const LanguageContext = createContext({ language: 'vi', setLanguage: () => {} });
const LANGUAGE_STORAGE_KEY = 'edu-crm-language-v2';
const originalText = new WeakMap();
const originalAttributes = new WeakMap();
const translate = (value, language) => {
  const original = value.trim();
  if (language === 'en') return reverseTranslations[original] || value;
  let translated = translations[original];
  if (!translated) {
    translated = original
      .replace(/^Period: (.+) → (.+) · Updated: (.+)$/, 'Giai đoạn: $1 → $2 · Cập nhật: $3')
      .replace(/^(\d+) leads$/, '$1 khách hàng tiềm năng')
      .replace(/^(\d+) selected$/, '$1 mục đã chọn')
      .replace(/^(\d+) leads · Page (\d+) of (\d+)$/, '$1 khách hàng tiềm năng · Trang $2 trên $3')
      .replace(/^Student: (.+)$/, 'Học viên: $1')
      .replace(/^(\d+) of (\d+) seats remaining$/, 'Còn $1/$2 chỗ')
      .replace(/^(\d+) active leads$/, '$1 khách hàng tiềm năng đang hoạt động')
      .replace(/^(.+) → (.+)$/, (_, from, to) => `${translations[from] || from} → ${translations[to] || to}`);
  }
  return translated === original ? value : value.replace(original, translated);
};

function localize(root, language) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest('[data-i18n-skip="true"]')) continue;
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const original = originalText.get(node);
    const next = translate(original.trim(), language);
    const localized = original.replace(original.trim(), next);
    if (node.nodeValue !== localized) node.nodeValue = localized;
  }
  root.querySelectorAll?.('*').forEach((element) => {
    if (element.closest('[data-i18n-skip="true"]')) return;
    for (const attr of ['placeholder', 'aria-label', 'title']) {
      if (!element.hasAttribute(attr)) continue;
      let originals = originalAttributes.get(element);
      if (!originals) { originals = {}; originalAttributes.set(element, originals); }
      if (!(attr in originals)) originals[attr] = element.getAttribute(attr);
      const original = originals[attr];
      const next = translate(original, language);
      if (element.getAttribute(attr) !== next) element.setAttribute(attr, next);
    }
  });
  document.documentElement.lang = language;
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'vi');
  useEffect(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    localize(document.body, language);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') {
          if (record.target.parentElement?.closest('[data-i18n-skip="true"]')) continue;
          const current = record.target.nodeValue;
          let original = originalText.get(record.target);
          if (original === undefined || (current !== translate(original.trim(), language) && current !== original)) {
            original = current;
            originalText.set(record.target, original);
          }
          const next = translate(original.trim(), language);
          if (current !== original.replace(original.trim(), next)) record.target.nodeValue = original.replace(original.trim(), next);
        } else {
          record.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) localize(node, language);
            else if (node.nodeType === Node.TEXT_NODE) {
              if (node.parentElement?.closest('[data-i18n-skip="true"]')) return;
              originalText.set(node, node.nodeValue);
              const original = node.nodeValue;
              const next = translate(original.trim(), language);
              if (next !== original.trim()) node.nodeValue = original.replace(original.trim(), next);
            }
          });
          if (record.type === 'attributes') localize(record.target.parentElement || document.body, language);
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
    return () => observer.disconnect();
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
