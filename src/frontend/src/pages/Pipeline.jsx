import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useLanguage } from '../i18n';

const STAGE_LABELS = {
  'Tiếp nhận': { vi: 'Tiếp nhận', en: 'Intake' },
  'Đang tư vấn': { vi: 'Đang tư vấn', en: 'Consulting' },
  'Học thử': { vi: 'Học thử', en: 'Trial' },
  'Chờ đóng phí': { vi: 'Chờ đóng phí', en: 'Awaiting payment' },
  'Đã đăng ký': { vi: 'Đã đăng ký', en: 'Enrolled' },
  'Từ chối': { vi: 'Từ chối', en: 'Declined' },
};

export default function Pipeline() {
  const { language } = useLanguage();
  const [stages, setStages] = useState([]);
  const load = useCallback(() => api.get('/enrollments/board/all').then((r) => setStages(r.data.stages)), []);
  useEffect(() => { load(); }, [load]);

  const move = async (id, stageId) => { await api.patch(`/enrollments/${id}/stage`, { stageId }); load(); };
  const stageLabel = (name) => STAGE_LABELS[name]?.[language] || name;

  return (
    <>
      <h2>Admissions pipeline</h2>
      <div className="board">
        {stages.map((s) => (
          <div className="col" key={s.id}>
            <strong>{stageLabel(s.name)} ({s.items.length})</strong>
            {s.items.map((i) => (
              <div className="card" key={i.id}>
                <div><b>{i.person_name}</b></div><div>{i.course_name}</div>
                <select value={i.stage_id} onChange={(e) => move(i.id, e.target.value)}>
                  {stages.map((x) => <option key={x.id} value={x.id}>{stageLabel(x.name)}</option>)}
                </select>
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* TODO: kéo thả (dnd-kit), form tạo enrollment */}
    </>
  );
}
