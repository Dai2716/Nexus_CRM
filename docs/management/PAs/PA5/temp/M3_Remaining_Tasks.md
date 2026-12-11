# M3 — Remaining Tasks (PA5)

Danh sách các việc còn lại cần tự xử lý (phối hợp nhóm, review, tích hợp và hoàn tất hồ sơ):

## 1. Jira & Review với Team
- [ ] Cập nhật `SCRUM-88` (gắn bảng Design Decisions M3, dependencies, baseline/commits) và tag `@Tai`, `@M2` review.
- [ ] Xử lý comment từ M2/Tai (nếu có) về `score_scale`/`score_max`, quyền sửa, hoặc PR code & test.
- [ ] Gửi diff `Architecture_Document.md` cho reviewer PA4 và sửa theo comment (trước D13).

## 2. Kiểm thử tích hợp & Chạy chéo với Ly / M2
- [ ] **Với Ly (F06 → F04):** Chạy luồng đặt lịch appointment F06 → ghi result F04, kiểm tra reminder/timeline/history không mất hoặc nhân đôi.
- [ ] **Với M2 (F04 → F05 → F07):** Chạy luồng từ result → gợi ý khóa → conversion/registration; đảm bảo không đánh dấu `Enrolled` trước khi registration thành công.
- [ ] **Kiểm tra tay trên UI:** Thử Counselor/Manager (trong/ngoài scope), chuyển `Lost`/reopen, reload trang xem `Stage history` và `Pipeline`.

## 3. Merge, Build & Báo cáo cuối
- [ ] Chạy lại migration + smoke test trên commit tích hợp sau khi M2 merge.
- [ ] Gửi execution results (`F04_UC002_M3.md` + build evidence) cho **M1** tổng hợp báo cáo test; báo sẵn sàng test cuối (D9).
- [ ] Quay demo video PA5 (nếu nhóm yêu cầu) và cập nhật link vào docs.
- [ ] Hoàn tất và commit `docs/management/PAs/PA5/AI_Usage_Report.md` (nhớ bỏ qua thư mục `temp/`).
