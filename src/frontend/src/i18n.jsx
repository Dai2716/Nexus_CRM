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
  'Reassign lead': 'Phân công lại', 'Move to stage': 'Chuyển sang giai đoạn', 'Choose a stage': 'Chọn giai đoạn',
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

// F05 course catalog and intakes; F07 errors.
Object.assign(translations, {
  'This Lead has already been converted. Reload Lead Details.': 'Khách hàng đã được chuyển đổi. Hãy tải lại trang chi tiết.',
  'Only a Consulting or Trial Lead can be converted.': 'Chỉ chuyển đổi được khách hàng đang tư vấn hoặc học thử.',
  'Enrollment Rejected: Class Is Full. Choose another class.': 'Không thể ghi danh: lớp đã hết chỗ. Hãy chọn lớp khác.',
  'Duplicate Class Enrollment Conflict: this Student is already registered in this class.': 'Trùng ghi danh: học viên đã có trong lớp này.',
  'The student or class intake is not currently eligible for enrollment.': 'Học viên hoặc lớp hiện không đủ điều kiện ghi danh.',
  'This registration was already cancelled. Close and reload the registration list.': 'Ghi danh này đã bị hủy. Hãy đóng và tải lại danh sách.',
  'Conversion failed. No changes were saved. Please retry.': 'Chuyển đổi thất bại. Chưa có thay đổi nào được lưu, vui lòng thử lại.',
  'Enrollment transaction failed. No changes were saved. Please retry.': 'Ghi danh thất bại. Chưa có thay đổi nào được lưu, vui lòng thử lại.',
  'Cancellation failed. All changes have been rolled back. Please retry.': 'Hủy ghi danh thất bại. Mọi thay đổi đã được hoàn tác, vui lòng thử lại.',
  'Search courses and seats': 'Tìm khóa học và chỗ trống',
  'Keyword': 'Từ khóa',
  'All levels': 'Tất cả trình độ',
  'All schedules': 'Tất cả lịch học',
  'Starts from': 'Khai giảng từ ngày',
  'Starts through': 'Khai giảng đến ngày',
  'Search courses': 'Tìm khóa học',
  'Clear filters': 'Xóa bộ lọc',
  'Refresh Availability': 'Làm mới chỗ trống',
  'Unable to load seat availability.': 'Không thể tải thông tin chỗ trống.',
  'No courses found matching your criteria. Try adjusting or clearing some filters.': 'Không có khóa học phù hợp. Hãy điều chỉnh hoặc xóa bớt bộ lọc.',
  'No active intakes currently scheduled for this course. Please contact an Admissions Manager.': 'Khóa học chưa có lớp. Vui lòng liên hệ Quản lý tuyển sinh.',
  'The start range is reversed.': 'Khoảng ngày khai giảng bị ngược.',
  'Limited': 'Sắp hết chỗ',
  'Available': 'Còn chỗ',
  'Show intakes': 'Xem các lớp',
  'This class is full. Choose another intake unless a student cancels.': 'Lớp đã hết chỗ. Hãy chọn lớp khác, trừ khi có học viên hủy.',
  'Course suggestions': 'Gợi ý khóa học',
  'Generate Course Suggestions': 'Tạo gợi ý khóa học',
  'Generating suggestions…': 'Đang tạo gợi ý…',
  'Complete all three learning-profile inputs before generating course suggestions.': 'Hãy bổ sung đủ ba thông tin học tập trước khi tạo gợi ý.',
  'Course of interest is missing.': 'Thiếu khóa học quan tâm.',
  'Placement level is missing. Schedule or record a placement test.': 'Thiếu trình độ đầu vào. Hãy đặt lịch hoặc ghi kết quả kiểm tra đầu vào.',
  'Preferred study schedule is missing.': 'Thiếu lịch học mong muốn.',
  'Update Lead information': 'Cập nhật thông tin khách hàng',
  'No courses currently match all specified preferences.': 'Hiện không có khóa học phù hợp với các yêu cầu.',
  'Unable to evaluate course suggestions at this time.': 'Hiện không thể đánh giá gợi ý khóa học.',
  'This Lead is no longer available to you.': 'Bạn không còn quyền truy cập khách hàng này.',
  'Match score': 'Điểm phù hợp',
  'Match reasons': 'Lý do phù hợp',
  'Goal': 'Mục tiêu',
  'Level': 'Trình độ',
  'Matched': 'Phù hợp',
  'Not matched': 'Không phù hợp',
  'Seats': 'Chỗ trống',
  'Add this course to the Lead’s interests before enrollment.': 'Thêm khóa này vào khóa học quan tâm trước khi ghi danh.',
  'This intake is full. Review another upcoming intake.': 'Lớp đã hết chỗ. Hãy xem lớp sắp mở khác.',
  'Suggestions follow fixed rules and do not reserve seats.': 'Gợi ý theo quy tắc cố định và không giữ chỗ.',
  'Assessed level': 'Trình độ đã đánh giá',
  'Study schedule': 'Lịch học mong muốn',
  'Preferred study schedule': 'Lịch học mong muốn',
  'Unavailable course': 'Khóa học không còn hiển thị',
  'Course catalog': 'Danh mục khóa học',
  'Intakes and capacity': 'Lớp khai giảng và sức chứa',
  'Add course': 'Thêm khóa học',
  'Edit course': 'Sửa khóa học',
  'Add intake': 'Thêm lớp',
  'Edit intake': 'Sửa lớp',
  'Course code': 'Mã khóa học',
  'Course name': 'Tên khóa học',
  'Program': 'Chương trình',
  'Curriculum': 'Nội dung chương trình',
  'CEFR level': 'Trình độ CEFR',
  'Duration (weeks)': 'Thời lượng (tuần)',
  'Base tuition (VND)': 'Học phí cơ bản (VND)',
  'Visibility': 'Hiển thị',
  'Active': 'Đang mở',
  'Hidden': 'Đã ẩn',
  'Draft': 'Bản nháp',
  'Save course': 'Lưu khóa học',
  'Save intake': 'Lưu lớp',
  'Intake code': 'Mã lớp',
  'Start date': 'Ngày bắt đầu',
  'End date': 'Ngày kết thúc',
  'Schedule': 'Lịch học',
  'Schedule description': 'Mô tả lịch học',
  'Schedule slots': 'Khung lịch học',
  'Instructor (optional)': 'Giảng viên (không bắt buộc)',
  'Capacity': 'Sức chứa',
  'Occupancy': 'Đã ghi danh',
  'Remaining seats': 'Chỗ còn lại',
  'Intake status': 'Trạng thái lớp',
  'Upcoming': 'Sắp mở',
  'Closed': 'Đã đóng',
  'Cancelled': 'Đã hủy',
  'All statuses': 'Tất cả trạng thái',
  'Upcoming and active': 'Sắp mở và đang mở',
  'Weekday morning': 'Sáng ngày thường',
  'Weekday afternoon': 'Chiều ngày thường',
  'Weekday evening': 'Tối ngày thường',
  'Weekend morning': 'Sáng cuối tuần',
  'Weekend afternoon': 'Chiều cuối tuần',
  'Weekend evening': 'Tối cuối tuần',
  'Select a course': 'Chọn khóa học',
  'Select a level': 'Chọn trình độ',
  'Not configured': 'Chưa cấu hình',
  'Filter': 'Lọc',
  'Reload latest version': 'Tải lại bản mới nhất',
  'Confirm hide': 'Xác nhận ẩn',
  'Keep course active': 'Giữ khóa học đang mở',
  'Current intakes affected:': 'Số lớp hiện tại bị ảnh hưởng:',
  'No courses found.': 'Không tìm thấy khóa học.',
  'No intakes found.': 'Không tìm thấy lớp.',
  'Loading courses…': 'Đang tải khóa học…',
  'Loading intakes…': 'Đang tải lớp…',
  'Course saved.': 'Đã lưu khóa học.',
  'Intake saved.': 'Đã lưu lớp.',
  'Select at least one schedule slot.': 'Chọn ít nhất một khung lịch.',
  'End date must be after start date.': 'Ngày kết thúc phải sau ngày bắt đầu.',
  'Check this value.': 'Kiểm tra lại giá trị này.',
  'Check the highlighted fields. The course may also be hidden or unavailable.': 'Kiểm tra các trường được đánh dấu. Khóa học cũng có thể đã bị ẩn hoặc không còn.',
  'This course code is already in use.': 'Mã khóa học đã được sử dụng.',
  'This intake code is already in use.': 'Mã lớp đã được sử dụng.',
  'Another Manager changed this record. Reload the latest version before retrying.': 'Quản lý khác đã thay đổi bản ghi này. Hãy tải lại bản mới nhất trước khi thử lại.',
  'Capacity cannot be lower than the number of enrolled students.': 'Sức chứa không được thấp hơn số học viên đã ghi danh.',
  'An intake with active registrations cannot be cancelled.': 'Không thể hủy lớp đang có học viên ghi danh.',
  'You do not have permission to change this record.': 'Bạn không có quyền thay đổi bản ghi này.',
  'Unable to save. Your input is kept; please retry.': 'Không thể lưu. Dữ liệu đã nhập vẫn được giữ, vui lòng thử lại.',
  'Unable to load data. Please retry.': 'Không thể tải dữ liệu. Vui lòng thử lại.',
  'Hiding this course prevents new suggestions and intakes. Existing students are unaffected.': 'Ẩn khóa học sẽ ngừng gợi ý và tạo lớp mới. Học viên hiện tại không bị ảnh hưởng.',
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
