export const PLAN_VIEWS = ['default', 'vertical', 'overview'] as const;
export type PlanView = (typeof PLAN_VIEWS)[number];

export const isPlanView = (value: string | undefined): value is PlanView =>
  !!value && (PLAN_VIEWS as readonly string[]).includes(value);

// 기본 뷰는 쿼리 없이, 나머지는 ?view=
export const getPlanViewHref = (planId: string, view: PlanView) =>
  view === 'default' ? `/plan/${planId}` : `/plan/${planId}?view=${view}`;
