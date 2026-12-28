'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import { Icon } from '@/components/common/Icon';

type PlanViewToggleMode = 'pc' | 'mobile';

interface PlanViewToggleProps {
  planId: string;
  mode: PlanViewToggleMode;
}

const MODE_STYLES: Record<PlanViewToggleMode, { button: string; iconSize: number }> = {
  pc: {
    button: 'size-12 rounded-lg bg-neon-green hover:bg-neon-hover shadow-lg p-2',
    iconSize: 32,
  },
  mobile: {
    button: 'size-8 rounded-lg hover:bg-brand-gray-200',
    iconSize: 32,
  },
};

export default function PlanViewToggle({ planId, mode }: PlanViewToggleProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isOverview = searchParams.get('view') === 'overview';

  const { button, iconSize } = MODE_STYLES[mode];

  return (
    <div className='hidden md:flex gap-2'>
      <Link href={isOverview ? pathname : `/plan/${planId}?view=overview`}>
        <div className={`flex items-center justify-center ${button}`}>
          <Icon
            name={isOverview ? 'LayoutRight' : 'Columns'}
            size={iconSize}
            className='text-brand-blue-700'
          />
        </div>
      </Link>
    </div>
  );
}
