import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';

export default function Pipeline() {
  const [stages, setStages] = useState([]);
  const load = useCallback(() => api.get('/enrollments/board/all').then((r) => setStages(r.data.stages)), []);
  useEffect(() => { load(); }, [load]);

  const move = async (id, stageId) => { await api.patch(`/enrollments/${id}/stage`, { stageId }); load(); };

  return (
    <>
      <h2>Pipeline tuyển sinh</h2>
      <div className="board">
        {stages.map((s) => (
          <div className="col" key={s.id}>
            <strong>{s.name} ({s.items.length})</strong>
            {s.items.map((i) => (
              <div className="card" key={i.id}>
                <div><b>{i.person_name}</b></div><div>{i.course_name}</div>
                <select value={i.stage_id} onChange={(e) => move(i.id, e.target.value)}>
                  {stages.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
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
