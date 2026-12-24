import { useGetScheduleItems } from '@/hooks/plan/useGetScheduleItems';
import { useInViewOnce } from '@/hooks/plan/useInViewOnce';
import { PlanInfo, PlanItem, PlanSchedule } from '@/types/plan';

import PlanDayPanel, { PlanDayPanelVariant } from './PlanDayPanel';

interface OverviewDayEntryProps {
  planId: string;
  plan: PlanInfo;
  schedule: PlanSchedule;
  schedules: PlanSchedule[];
  previewItems?: PlanItem[];
  initialItems?: PlanItem[];
  hasSession: boolean;
  onOpenPlaceDetail: (item: PlanItem) => void;
  variant?: Extract<PlanDayPanelVariant, 'stacked' | 'vertical'>;
  onOpenMap?: () => void;
}

// OverviewDayEntry.tsx
export function OverviewDayEntry({
  planId,
  plan,
  schedule,
  schedules,
  previewItems,
  initialItems,
  hasSession,
  onOpenPlaceDetail,
  variant = 'stacked',
  onOpenMap,
}: OverviewDayEntryProps) {
  const { ref, inView } = useInViewOnce('400px');

  const { data: items = [], isFetching } = useGetScheduleItems(
    planId,
    schedule.id,
    initialItems,
    !!initialItems || inView, // enabled: 1일차는 항상, 나머지는 뷰포트 근처일 때만
  );
  const displayedItems = previewItems ?? items;

  return (
    <div
      ref={ref}
      className='h-full w-full'
    >
      <PlanDayPanel
        planId={planId}
        plan={plan}
        schedule={schedule}
        schedules={schedules}
        items={displayedItems}
        isFetching={isFetching}
        hasSession={hasSession}
        onOpenPlaceDetail={onOpenPlaceDetail}
        variant={variant}
        onOpenMap={onOpenMap}
      />
    </div>
  );
}
