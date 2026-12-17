import { reviewAction, Review, initialReview } from '../utils/review';

interface Props {
  value: Review;
  change: (review: Review) => void;
  original: string;
  escalate: boolean;
  reason: string | null;
  demo?: boolean;
}

export default function Suggestion({value, change, original, escalate, reason, demo}: Props) {
  const action = reviewAction(value, original, escalate);
  const [yes, edit, refer] = demo
    ? ['Без правок','После правки','На эскалацию']
    : ['Approved','Edited','Needs escalation'];
  return <section className="space-y-3 text-sm text-slate-800">
    {escalate && <p className="bg-amber-50 border-l-4 border-amber-500 p-3">{refer} · {reason}</p>}
    <label className="block font-medium">{demo?'Черновик ответа':'Review the draft'}
      <textarea className="mt-2 w-full bg-white rounded-lg border border-slate-300 p-3 text-base font-normal"
        rows={4} maxLength={5000} value={value.draft} readOnly={!!value.decision}
        onChange={event=>change(initialReview(event.target.value))}/>
    </label>
    {value.draft!==original && <details>
      <summary className="cursor-pointer text-indigo-700">{demo?'Исходный вариант':'Original draft'}</summary>
      <p className="mt-2 whitespace-pre-wrap">{original}</p>
    </details>}
    {!value.decision && !escalate && <div className="flex flex-wrap gap-3">
      {(['accurate','complete','safe'] as const).map((field,i)=>
        <label key={field} className="flex items-center gap-2">
          <input type="checkbox" className="accent-indigo-700 h-4 w-4" checked={value[field]}
            onChange={event=>change({...value,[field]:event.target.checked})}/>
          {(demo?['Факты верны','Есть следующий шаг','Безопасно']:['Accurate','Actionable','Safe'])[i]}
        </label>)}
    </div>}
    <div className="flex flex-wrap gap-2 items-center">
      {value.decision ? <>
        <strong role="status" className="text-indigo-700">{value.decision==='accepted'?yes:value.decision==='edited'?edit:refer}</strong>
        <button type="button" className="underline p-2" onClick={()=>change({...value,decision:undefined})}>{demo?'Пересмотреть':'Reopen review'}</button>
      </> : <>
        {!escalate && <button type="button" className="px-4 py-2 rounded-md text-white bg-indigo-700 disabled:opacity-40"
          disabled={!action} onClick={()=>action && change({...value,decision:action})}>
          {demo?'Подтвердить оценку':'Approve draft'}
        </button>}
        <button type="button" className="px-4 py-2 rounded-md border border-slate-300"
          onClick={()=>change({...value,decision:'escalated'})}>{refer}</button>
      </>}
    </div>
    <p className="text-xs text-slate-600">{demo?'Оценка останется во вкладке. Сообщения не отправляются.':
      'Review only. No messages or status changes are sent. Feedback clears when you leave this ticket.'}</p>
  </section>;
}
