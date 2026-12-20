import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDraftContext, requestDraft } from '../api/aiDraft';
import { useLanguage, aiEmailText } from '../i18n';
import { useDraftInteraction } from './DraftInteractionContext';

const PURPOSES = { consultation: 'Course consultation', follow_up: 'Follow-up',
  appointment_confirmation: 'Appointment confirmation', trial_reminder: 'Trial reminder' };
const ERRORS = {
  VALIDATION_ERROR: 'Check the selected options and text limits.',
  AI_CONTEXT_CHANGED: 'The course or appointment changed. Refresh the choices and select again.',
  AI_CONTEXT_UNAVAILABLE: 'Complete the learning profile or select an eligible appointment.',
  AI_INPUT_NOT_ALLOWED: 'Remove sensitive details or unsupported text before rewriting.',
  AI_QUOTA_EXCEEDED: 'Your hourly allowance is used. You can still edit and copy your draft.',
  AI_UNAVAILABLE: 'AI is unavailable. Try again later; your current text is kept.',
  AI_INVALID_RESPONSE: 'The AI response could not be used. Your current text is kept.',
  PROVIDER_TIMEOUT: 'AI timed out. Your current text is kept. Retry explicitly when ready.',
  CLIENT_TIMEOUT: 'AI timed out. Your current text is kept. Retry explicitly when ready.',
};

export default function AIEmailDraftDialog({ leadId, onClose, onAccessLost }) {
  const { language } = useLanguage();
  const t = (text) => aiEmailText(language, text);
  const { register, confirmDiscard } = useDraftInteraction();
  const [context, setContext] = useState(null);
  const [choices, setChoices] = useState({ purpose: 'consultation', courseId: '', language: language === 'vi' ? 'vi' : 'en', tone: 'professional', appointmentId: '' });
  const [draft, setDraft] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [quota, setQuota] = useState(null);
  const [mode, setMode] = useState(null);
  const alive = useRef(false);
  const requestToken = useRef(0);
  const controller = useRef(null);
  const revision = useRef(0);
  const generating = useRef(false);
  const dialog = useRef(null);
  const callbacks = useRef({ onClose, onAccessLost });
  callbacks.current = { onClose, onAccessLost };
  const dispose = useCallback(() => {
    alive.current = false; requestToken.current += 1; controller.current?.abort();
    setDraft(null); setCandidate(null); setFeedback(''); setContext(null); setChoices({}); setError(''); setNotice(''); setQuota(null); setMode(null);
    callbacks.current.onClose();
  }, []);
  const fail = useCallback((reason) => {
    const status = reason.response?.status;
    const code = reason.response?.data?.code || reason.code;
    if ([401, 403, 404].includes(status) || code === 'ARCHIVED_LEAD') {
      dispose(); callbacks.current.onAccessLost?.(); return;
    }
    if (code === 'ERR_CANCELED') return;
    setError(ERRORS[code] || 'Unable to reach AI. Check your connection and retry.');
    const details = reason.response?.data?.details;
    if (details?.limit === 10) setQuota(details);
  }, [dispose]);
  const loadContext = useCallback(async () => {
    controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    const token = ++requestToken.current;
    setLoading(true); setError('');
    try {
      const { data } = await fetchDraftContext(leadId, abort.signal);
      if (!alive.current || token !== requestToken.current) return;
      setContext(data); setQuota(data.quota); setMode(data.mode);
    } catch (reason) { if (alive.current && token === requestToken.current) fail(reason); }
    finally { if (alive.current && token === requestToken.current) setLoading(false); }
  }, [leadId, fail]);
  useEffect(() => {
    alive.current = true;
    const unregister = register(dispose);
    const previousFocus = document.activeElement;
    dialog.current?.focus();
    loadContext();
    return () => {
      alive.current = false; requestToken.current += 1; controller.current?.abort(); unregister();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [leadId, register, dispose, loadContext]);

  const close = () => confirmDiscard();
  const updateChoice = (name, value) => {
    setChoices((current) => ({ ...current, [name]: value,
      ...(['purpose', 'courseId'].includes(name) ? { appointmentId: '' } : {}) }));
    setCandidate(null); setError('');
  };
  const updateText = (field, value) => { revision.current += 1; setDraft((current) => ({ ...current, [field]: value })); setNotice(''); };
  const needsAppointment = ['appointment_confirmation', 'trial_reminder'].includes(choices.purpose);
  const appointments = (context?.appointments || []).filter((item) => item.courseId === choices.courseId
    && (choices.purpose !== 'trial_reminder' || item.type === 'trial_class'));
  const validChoices = Boolean(context && !context.contextIssues.length
    && context.courses.some((item) => item.id === choices.courseId)
    && (!needsAppointment || appointments.some((item) => item.id === choices.appointmentId)));
  const canGenerate = validChoices && !loading && !busy && mode !== 'disabled' && quota?.remaining > 0;
  const generate = async (operation) => {
    if (generating.current || busy || !canGenerate) return;
    if (operation === 'rewrite' && (!draft?.subject.trim() || !draft?.body.trim() || draft.subject.length > 200
      || draft.body.length > 8000 || /[\r\n]/.test(draft.subject) || feedback.trim().length > 1000)) {
      setError('Check the selected options and text limits.'); return;
    }
    const input = { operation, leadId, courseId: choices.courseId, purpose: choices.purpose, language: choices.language, tone: choices.tone,
      ...(needsAppointment ? { appointmentId: choices.appointmentId } : {}),
      ...(operation === 'rewrite' ? { currentDraft: { subject: draft.subject, body: draft.body }, feedback: feedback.trim() } : {}) };
    controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    const token = ++requestToken.current; const sourceRevision = revision.current;
    generating.current = true;
    setBusy(true); setError(''); setNotice(''); setCandidate(null);
    try {
      const { data } = await requestDraft(input, abort.signal);
      if (!alive.current || token !== requestToken.current) return;
      setQuota(data.quota); setMode(data.mode);
      if (draft) setCandidate({ ...data, sourceRevision });
      else { setDraft({ subject: data.subject, body: data.body, mode: data.mode }); revision.current += 1; }
    } catch (reason) { if (alive.current && token === requestToken.current) fail(reason); }
    finally { if (alive.current && token === requestToken.current) { generating.current = false; setBusy(false); } }
  };
  const copy = async (field) => {
    const value = draft[field]; const token = requestToken.current;
    try {
      await navigator.clipboard.writeText(value);
      if (alive.current && token === requestToken.current) setNotice('Copied. Paste into your email application and review before sending.');
    } catch {
      if (alive.current) setNotice('Automatic copy is unavailable. Select the text and copy it manually.');
    }
  };
  const trapFocus = (event) => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key !== 'Tab') return;
    const nodes = [...dialog.current.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled)')];
    const first = nodes[0]; const last = nodes.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  const appointmentLabel = (item) => `${new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-GB', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(item.startAt))} · ${item.room} (Asia/Ho_Chi_Minh)`;

  return <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className="card ai-email-dialog" role="dialog" aria-modal="true" aria-labelledby="ai-email-title" tabIndex={-1}
      ref={dialog} onKeyDown={trapFocus} data-i18n-skip="true">
      <div className="page-heading"><h2 id="ai-email-title">{t('Draft Email with AI')}</h2><button type="button" className="button-secondary" onClick={close}>{t('Close')}</button></div>
      <p>{t('Drafts are temporary. Review, copy and send manually from your email application.')}</p>
      {context && <p><strong>{context.lead.displayName}</strong> · {t(mode === 'mock' ? 'Mock — synthetic example' : mode === 'live' ? 'Live AI' : 'AI disabled')}</p>}
      {quota && <p role="status">{quota.remaining}/{quota.limit} {t('generations remaining this hour')}
        {quota.resetsAt && <> · {t('Next allowance reset')}: {new Date(quota.resetsAt).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-GB')}</>}</p>}
      {loading && <p role="status">{t('Loading email choices…')}</p>}
      {error && <p className="error" role="alert">{t(error)}</p>}
      {(context?.contextIssues || []).map((issue) => <p role="alert" key={issue}>{t(issue === 'COURSE_PROFILE_INCOMPLETE'
        ? 'Complete course interests, assessed level and availability in the learning profile.' : 'No suitable course is available for this profile.')}</p>)}
      <button type="button" className="button-secondary" onClick={loadContext} disabled={busy || loading}>{t('Refresh choices')}</button>
      {context && <div className="registration-fields">
        <label className="field">{t('Purpose')}<select value={choices.purpose} disabled={busy} onChange={(event) => updateChoice('purpose', event.target.value)}>
          {Object.entries(PURPOSES).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
        </select></label>
        <label className="field">{t('Suitable course')}<select value={choices.courseId} disabled={busy} onChange={(event) => updateChoice('courseId', event.target.value)}>
          <option value="">{t('Choose a suitable course')}</option>{context.courses.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.level})</option>)}
        </select></label>
        <label className="field">{t('Email language')}<select value={choices.language} disabled={busy} onChange={(event) => updateChoice('language', event.target.value)}>
          <option value="vi">Tiếng Việt</option><option value="en">English</option>
        </select></label>
        <label className="field">{t('Tone')}<select value={choices.tone} disabled={busy} onChange={(event) => updateChoice('tone', event.target.value)}>
          <option value="professional">{t('Professional')}</option><option value="friendly">{t('Friendly')}</option>
        </select></label>
        {needsAppointment && <label className="field">{t('Appointment')}<select value={choices.appointmentId} disabled={busy} onChange={(event) => updateChoice('appointmentId', event.target.value)}>
          <option value="">{t('Choose an existing appointment')}</option>{appointments.map((item) => <option key={item.id} value={item.id}>{appointmentLabel(item)}</option>)}
        </select>{!appointments.length && <span>{t('No eligible appointment for this course and purpose.')}</span>}</label>}
      </div>}
      {!draft && <button type="button" disabled={!canGenerate} onClick={() => generate('generate')}>{t('Generate Draft')}</button>}
      {busy && <p role="status">{t('Preparing draft… You can continue editing the current text.')}</p>}
      {draft && <>
        <p>{t(draft.mode === 'mock' ? 'Mock — synthetic example' : 'Live AI')}</p>
        <label className="field">{t('Subject')}<input value={draft.subject} maxLength={200} onChange={(event) => updateText('subject', event.target.value)} /></label>
        <button type="button" className="button-secondary" onClick={() => copy('subject')}>{t('Copy subject')}</button>
        <label className="field">{t('Email body')}<textarea rows={9} value={draft.body} maxLength={8000} onChange={(event) => updateText('body', event.target.value)} /></label>
        <button type="button" className="button-secondary" onClick={() => copy('body')}>{t('Copy body')}</button>
        <label className="field">{t('Rewrite feedback (optional)')}<textarea rows={2} maxLength={1000} value={feedback} onChange={(event) => setFeedback(event.target.value)} /></label>
        <div className="ai-email-actions"><button type="button" disabled={!canGenerate} onClick={() => generate('rewrite')}>{t('Rewrite')}</button>
          <button type="button" className="button-secondary" disabled={!canGenerate} onClick={() => generate('regenerate')}>{t('Regenerate')}</button></div>
      </>}
      {candidate && <section className="ai-email-candidate" aria-label={t('Replacement preview')}>
        <h3>{t('Replacement preview')}</h3><p>{t(candidate.mode === 'mock' ? 'Mock — synthetic example' : 'Live AI')}</p><p>{candidate.subject}</p><pre>{candidate.body}</pre>
        <p>{t(candidate.sourceRevision !== revision.current ? 'You edited the draft while AI was working. Replacing discards those edits.' : 'Replace the current draft with this version?')}</p>
        <div className="ai-email-actions"><button type="button" onClick={() => {
          setDraft({ subject: candidate.subject, body: candidate.body, mode: candidate.mode }); revision.current += 1; setCandidate(null);
        }}>{t('Replace current draft')}</button><button type="button" className="button-secondary" onClick={() => setCandidate(null)}>{t('Keep current draft')}</button></div>
      </section>}
      {notice && <p role="status">{t(notice)}</p>}
    </section>
  </div>;
}
