import Image from 'next/image';

import { Icon } from '@/components/common/Icon';

export const AddPlaceItemButton = () => {
  return (
    <button
      type='button'
      className='relative flex w-full h-[85px] items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-brand-blue-900/20 hover:backdrop-blur-sm group'
    >
      {/* 배경 티켓 테두리 레이어 */}
      <div className='pointer-events-none absolute inset-0 flex'>
        <Image
          src='/images/plan-border-left.svg'
          alt=''
          width={19}
          height={87}
          className='shrink-0'
        />
        <div
          className='h-full flex-1 bg-repeat-x bg-[length:auto_100%]'
          style={{ backgroundImage: "url('/images/plan-border-center.svg')" }}
        />
        <Image
          src='/images/plan-border-right.svg'
          alt=''
          width={19}
          height={87}
          className=' shrink-0'
        />
      </div>

      {/* 내부 콘텐츠 (+ 아이콘 & 텍스트) */}
      <div className='relative z-10 flex flex-col items-center justify-center gap-1 text-white'>
        <Icon
          name='AddPlanCircle'
          size={32}
          className='text-white'
        />
        <span className='text-typo-caption'>일정 추가하기</span>
      </div>
    </button>
  );
};
