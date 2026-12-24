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
  'cancelled': 'đã hủy', 'active': 'đang hoạt động', 'inactive': 'không hoạt động',
  'Student:': 'Học viên:',
});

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
