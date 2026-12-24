'use client';

import { useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import ScheduleModalItem from '@/components/features/place/save/ScheduleModalItem';
import { useGetPlanStatus } from '@/hooks/plan/useGetPlanStatus';
import { useGetUserPlans } from '@/hooks/plan/useGetUserPlans';
import { addPlanItemWithTransit } from '@/lib/actions/planItem';
import { MOVE_CONFIRM_KEY } from '@/lib/constants/moveConfirmKey';
import { useModalStore } from '@/lib/store/modalStore';
import { isDismissed } from '@/lib/utils/dismissUntil';
import type { CorePlaceDetail } from '@/types/corePlace';

import BottomButton from './modal-item/BottomButton';
import ModalHeader from './modal-item/ModalHeader';

interface AddToScheduleModalProps {
  placeDetail: CorePlaceDetail;
  onClose: () => void;
  confirmMove?: boolean;
}

export default function AddToScheduleModal({ placeDetail, onClose, confirmMove = true }: AddToScheduleModalProps) {
  const queryClient = useQueryClient();
  const { data: plans, isLoading: isPlansLoading } = useGetUserPlans();

  const [selectedSchedules, setSelectedSchedules] = useState<Map<string, string>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 여행 상태에 따라 분류
  const { currentPlans, upcomingPlans, lastPlans } = useGetPlanStatus(plans ?? []);
  const pathname = usePathname();
  const { open } = useModalStore();

  // 여행계획의 id와 scheduleId를 같이 수집해서 관리
  const handleSelectSchedule = (scheduleId: string, planId: string) => {
    setSelectedSchedules((prev) => {
      const next = new Map(prev);
      if (next.has(scheduleId)) next.delete(scheduleId);
      else next.set(scheduleId, planId);
      return next;
    });
  };

  const selectedScheduleIds = useMemo(() => new Set(selectedSchedules.keys()), [selectedSchedules]);

  const handleSubmit = async () => {
    if (selectedScheduleIds.size === 0) return;

    // 추가되는 여행계획과 일정 계산
    const scheduleIds = Array.from(selectedSchedules.keys());
    const planIds = new Set(selectedSchedules.values());
    const targetPlanId = planIds.size === 1 ? [...planIds][0] : null;

    setIsSubmitting(true);
    setErrorMessage(null);

    const results = await Promise.all(
      scheduleIds.map((scheduleId) => addPlanItemWithTransit({ scheduleId, placeDetail })),
    );

    setIsSubmitting(false);

    const failedResults = results.filter((r) => !r.success);

    if (failedResults.length > 0) {
      // 실패 케이스별 처리
      const hasUnauthorized = failedResults.some((r) => !r.success && r.error.message === 'UNAUTHORIZED');

      if (hasUnauthorized) {
        setErrorMessage('로그인이 필요합니다.');
        return;
      }

      setErrorMessage('일부 일정에 추가하지 못했습니다. 다시 시도해주세요.');
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: ['plan'],
      refetchType: 'active',
    });

    onClose();

    //이동 확인 모달을 띄울지 체크
    if (!targetPlanId) return;
    if (!confirmMove) return; // 이동확인 옵션이 꺼져있는 경우
    if (pathname === `/plan/${targetPlanId}`) return; // 이미 그 여행 페이지에 있을 경우
    if (isDismissed(MOVE_CONFIRM_KEY)) return; // 하루 동안 보지 않기

    open({ type: 'goToPlan', props: { planId: targetPlanId } });
  };

  return createPortal(
    <div
      className='modal-overlay'
      onClick={onClose}
    >
      <div
        className='relative bg-white rounded-lg h-[50vh] w-80 flex flex-col px-5 pt-4'
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <ModalHeader
          title='여행 일정에 추가'
          onClose={onClose}
        />

        {/* plan 목록 */}
        <div className='flex flex-col gap-4 max-h-100 overflow-y-auto mt-4'>
          {isPlansLoading && <p className='text-typo-description text-brand-gray-400 text-center'>로딩 중...</p>}

          {/* 현재 여행 */}
          {currentPlans.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-typo-description text-brand-gray-700'>현재 여행</p>
              {currentPlans.map((plan) => (
                <ScheduleModalItem
                  key={plan.id}
                  plan={plan}
                  selectedScheduleIds={selectedScheduleIds}
                  onSelectSchedule={handleSelectSchedule}
                />
              ))}
            </div>
          )}

          {/* 다가오는 여행 */}
          {upcomingPlans.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-typo-description text-brand-gray-700'>다가오는 여행</p>
              {upcomingPlans.map((plan) => (
                <ScheduleModalItem
                  key={plan.id}
                  plan={plan}
                  selectedScheduleIds={selectedScheduleIds}
                  onSelectSchedule={handleSelectSchedule}
                />
              ))}
            </div>
          )}

          {/* 지난 여행 */}
          {lastPlans.length > 0 && (
            <div className='flex flex-col gap-2'>
              <p className='text-typo-description text-brand-gray-700'>지난 여행</p>
              {lastPlans.map((plan) => (
                <ScheduleModalItem
                  key={plan.id}
                  plan={plan}
                  selectedScheduleIds={selectedScheduleIds}
                  onSelectSchedule={handleSelectSchedule}
                />
              ))}
            </div>
          )}

          {/* plan이 없는 경우 */}
          {!isPlansLoading && plans?.length === 0 && (
            <p className='text-typo-description text-brand-gray-400 text-center'>등록된 여행 계획이 없습니다.</p>
          )}
        </div>

        {/* 에러 메시지 */}
        {errorMessage && <p className='text-typo-caption text-tag-red-text text-center'>{errorMessage}</p>}

        {/* 추가하기 버튼 */}
        <BottomButton>
          <button
            onClick={handleSubmit}
            disabled={selectedScheduleIds.size === 0 || isSubmitting}
            className={`w-full py-2 rounded-sm text-typo-base-bold text-center transition-colors box-border border ${
              selectedScheduleIds.size > 0 && !isSubmitting
                ? 'bg-brand-blue-700 text-white border-brand-gray-300'
                : 'bg-brand-gray-200 text-brand-gray-400 border-brand-gray-200 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? '추가 중...' : '추가하기'}
          </button>
        </BottomButton>
      </div>
    </div>,
    document.body,
  );
}
