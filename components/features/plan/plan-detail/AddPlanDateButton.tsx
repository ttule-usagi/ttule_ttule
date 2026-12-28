'use client';

import { Icon } from '@/components/common/Icon';
import { useAddPlanSchedule } from '@/hooks/plan/useAddPlanSchedule';

interface AddPlanDateButtonProps {
  planId: string;
  isSingleSchedule?: boolean;
}

export const AddPlanDateButton = ({ planId, isSingleSchedule = false }: AddPlanDateButtonProps) => {
  const { mutate: addSchedule, isPending } = useAddPlanSchedule({ planId });

  return (
    <button
      type='button'
      onClick={() => addSchedule()}
      disabled={isPending}
      aria-label='일정 날짜 추가'
      className={`self-center shrink-0 snap-end scroll-mr-3 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        isSingleSchedule ? 'ml-4' : ''
      }`}
    >
      <Icon
        name='AddPlanDate'
        size={56}
        className='text-neon-green hover:text-neon-hover'
      />
    </button>
  );
};
