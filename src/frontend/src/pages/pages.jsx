import api from '../api/client';
import DataTable from '../components/DataTable';

const date = (k) => (r) => (r[k] ? new Date(r[k]).toLocaleString('vi-VN') : '');

export const Leads = () => (
  <DataTable title="Học viên tiềm năng" endpoint="/leads" columns={[
    { key: 'full_name', label: 'Họ tên' }, { key: 'guardian_name', label: 'Phụ huynh' },
    { key: 'phone', label: 'SĐT' }, { key: 'source', label: 'Nguồn' }, { key: 'status', label: 'Trạng thái' }]}
    actions={(r, reload) => r.status !== 'converted' && (
      <button onClick={async () => { await api.post(`/leads/${r.id}/convert`); reload(); }}>Chuyển thành học viên</button>)} />
);
export const Students = () => (
  <DataTable title="Học viên" endpoint="/students" columns={[
    { key: 'full_name', label: 'Họ tên' }, { key: 'grade', label: 'Lớp' }, { key: 'school', label: 'Trường' }, { key: 'status', label: 'Trạng thái' }]} />
);
export const Guardians = () => (
  <DataTable title="Phụ huynh" endpoint="/guardians" columns={[
    { key: 'full_name', label: 'Họ tên' }, { key: 'phone', label: 'SĐT' }, { key: 'email', label: 'Email' }]} />
);
export const Courses = () => (
  <DataTable title="Khóa học" endpoint="/courses" columns={[
    { key: 'code', label: 'Mã' }, { key: 'name', label: 'Tên' }, { key: 'tuition', label: 'Học phí' }, { key: 'status', label: 'Trạng thái' }]} />
);
export const Tasks = () => (
  <DataTable title="Công việc" endpoint="/tasks" columns={[
    { key: 'title', label: 'Công việc' }, { key: 'due_at', label: 'Hạn', render: date('due_at') },
    { key: 'priority', label: 'Ưu tiên' }, { key: 'status', label: 'Trạng thái' }]} />
);
export const Activities = () => (
  <DataTable title="Hoạt động" endpoint="/activities" columns={[
    { key: 'type', label: 'Loại' }, { key: 'subject', label: 'Tiêu đề' }, { key: 'occurred_at', label: 'Thời gian', render: date('occurred_at') }]} />
);
export const EmailDrafts = () => (
  <DataTable title="Email AI soạn — chờ tư vấn viên xác nhận" endpoint="/ai/email-drafts" columns={[
    { key: 'to_email', label: 'Gửi tới' }, { key: 'subject', label: 'Tiêu đề' }, { key: 'purpose', label: 'Mục đích' }, { key: 'status', label: 'Trạng thái' }]}
    actions={(r, reload) => r.status === 'draft' && (
      <button onClick={async () => { await api.post(`/ai/email-drafts/${r.id}/approve`); reload(); }}>Xác nhận</button>)} />
);
export const Users = () => (
  <DataTable title="Nhân sự" endpoint="/users" columns={[
    { key: 'full_name', label: 'Họ tên' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }]} />
);
export const AuditLog = () => (
  <DataTable title="Audit Log" endpoint="/audit-logs" columns={[
    { key: 'created_at', label: 'Thời gian', render: date('created_at') }, { key: 'user_name', label: 'Người dùng' },
    { key: 'action', label: 'Hành động' }, { key: 'entity_type', label: 'Đối tượng' }, { key: 'entity_id', label: 'ID' }]} />
);
