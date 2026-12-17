export type Decision = 'accepted' | 'edited' | 'escalated';
export interface Review {
  draft:string;
  accurate:boolean;
  complete:boolean;
  safe:boolean;
  decision?:Decision;
}

export function initialReview(draft:string):Review {
  return {draft,accurate:false,complete:false,safe:false};
}

export function reviewAction(value:Review, original:string, escalate:boolean): Decision|undefined {
  if (escalate || !value.draft.trim() || !value.accurate || !value.complete || !value.safe) return;
  return value.draft.trim() === original.trim() ? 'accepted' : 'edited';
}

export function summary(items:Review[]) {
  const closed = items.filter(item=>item.decision);
  const count = (decision: Decision) => closed.filter(item=>item.decision===decision).length;
  return {total:closed.length, accepted:count('accepted'), edited:count('edited'), escalated:count('escalated')};
}
