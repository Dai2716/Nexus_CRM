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
  'Lead': 'Khách hàng tiềm năng', 'Date of birth': 'Ngày sinh', 'Last updated': 'Cập nhật lần cuối',
  'Created by': 'Người tạo', 'Contact': 'Liên hệ', 'Guardian': 'Phụ huynh', 'Guardian phone': 'Điện thoại phụ huynh',
  'Guardian email': 'Email phụ huynh', 'Admissions context': 'Thông tin tuyển sinh', 'Courses': 'Khóa học',
  'Learning needs': 'Nhu cầu học tập', 'Notes': 'Ghi chú', 'Assignment': 'Phân công', 'Team': 'Nhóm',
  'Stage history': 'Lịch sử giai đoạn', 'Assignment history': 'Lịch sử phân công', 'No stage history recorded.': 'Chưa có lịch sử giai đoạn.',
  'No handovers recorded.': 'Chưa có lịch sử bàn giao.', 'Full name': 'Họ và tên', 'Guardian name': 'Tên phụ huynh',
  'Owner': 'Người phụ trách', 'Select a Counselor': 'Chọn tư vấn viên', 'Courses of interest': 'Khóa học quan tâm',
  'Provide at least one learner contact method. Phone numbers are saved in Vietnamese international format.': 'Vui lòng cung cấp ít nhất một phương thức liên hệ học viên. Số điện thoại được lưu theo định dạng quốc tế của Việt Nam.',
  'Students': 'Học viên', 'Guardians': 'Phụ huynh', 'Tasks': 'Công việc', 'Task': 'Công việc', 'Due': 'Hạn hoàn thành',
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
  'Confirm and save': 'Xác nhận và lưu', 'Save changes': 'Lưu thay đổi', 'Create lead': 'Tạo khách hàng tiềm năng',
  'Sign in': 'Đăng nhập', 'Password': 'Mật khẩu', 'Sign in failed': 'Đăng nhập thất bại',
  'Loading…': 'Đang tải...', 'New leads': 'Lead mới', 'Conversion rate': 'Tỷ lệ chuyển đổi',
  'Enrollments by course': 'Đăng ký theo khóa', 'Counselor performance': 'Hiệu suất tư vấn viên',
  'Converted': 'Đã chuyển đổi', 'Enrolled': 'Đã đăng ký', 'Tasks completed': 'Task xong',
  'Staff & Teams': 'Nhân sự & Nhóm', 'AI email': 'Email AI', 'Search...': 'Tìm kiếm...',
  'Unable to load data': 'Lỗi tải dữ liệu',
  'Lead assigned.': 'Đã phân công lead.', 'Transferred': 'Đã chuyển giao',
  'open tasks and': 'công việc đang mở và', 'scheduled appointments.': 'lịch hẹn sắp tới.',
  'Notification:': 'Thông báo:', 'delivered': 'đã gửi', 'pending': 'đang chờ', 'failed': 'thất bại',
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([english, vietnamese]) => [vietnamese, english]));

const LanguageContext = createContext({ language: 'vi', setLanguage: () => {} });
const originalText = new WeakMap();
const originalAttributes = new WeakMap();
const translate = (value, language) => language === 'en' ? reverseTranslations[value] || value : translations[value] || value;

function localize(root, language) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const original = originalText.get(node);
    const next = translate(original.trim(), language);
    if (next !== original.trim()) node.nodeValue = original.replace(original.trim(), next);
  }
  root.querySelectorAll?.('*').forEach((element) => {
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
  const [language, setLanguage] = useState(() => localStorage.getItem('edu-crm-language') || 'vi');
  useEffect(() => {
    localStorage.setItem('edu-crm-language', language);
    localize(document.body, language);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') {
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
