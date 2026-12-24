'use client';

import dynamic from 'next/dynamic';

import { Icon } from '@/components/common/Icon';
import { useGetPlanMyRole } from '@/hooks/plan/useGetPlanMyRole';
import { usePlanPlaceListStore } from '@/lib/store/planPlaceListStore';

import AuthorityWrapper from '../../AuthorityWrapper';

interface PlanPlaceListContainerProps {
  planId: string;
}

const PlanPlaceListSection = dynamic(
  () =>
    import('@/components/features/plan/PlaceList/PlanPlaceListSection').then((mod) => ({
      default: mod.PlanPlaceListSection,
    })),
  {
    ssr: false,
    loading: () => null, // ← 로딩 중 아무것도 표시 안 함
  },
);

export default function PlanPlaceListContainer({ planId }: PlanPlaceListContainerProps) {
  const { isOpen, toggle } = usePlanPlaceListStore();
  const { data: myRole } = useGetPlanMyRole(planId);

  return (
    <>
      <div
        className={`fixed top-0 h-screen z-31 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className='relative h-full w-[calc(100vw-3rem)] sm:w-[50vw] md:max-w-102 md:min-w-85 md:w-[26vw]'>
          {/* 패널 */}
          <section className='h-full pt-7 md:pt-23.5 px-4 pb-7 overflow-y-auto bg-line-pattern border-r border-brand-blue-700 z-10'>
            <PlanPlaceListSection planId={planId} />
          </section>
          <AuthorityWrapper
            role={myRole}
            requiredRole='editor'
          >
            <button
              onClick={toggle}
              className='flex absolute bottom-15 md:top-1/2 md:-translate-y-1/2 left-full items-center justify-center h-13 bg-neon-green md:bg-brand-blue-700 rounded-r-[8px] shadow-lg hover:bg-neon-hover md:hover:bg-brand-blue-800'
            >
              {!isOpen && (
                <Icon
                  name='Bookmark'
                  size={30}
                  className='text-brand-blue-700 md:text-white ml-3'
                />
              )}
              <Icon
                name={isOpen ? 'ChevronLeft' : 'ChevronRight'}
                size={40}
                className='text-brand-blue-700 md:text-white'
              />
            </button>
          </AuthorityWrapper>
        </div>
      </div>
    </>
  );
}
