'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import { Icon } from '@/components/common/Icon';

interface PlanViewToggleProps {
  planId: string;
}

export default function PlanViewToggle({ planId }: PlanViewToggleProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isOverview = searchParams.get('view') === 'overview';

  return (
    <div className='flex gap-2'>
      <Link href={isOverview ? pathname : `/plan/${planId}?view=overview`}>
        <div className={`flex items-center justify-center size-8 rounded-lg hover:bg-brand-gray-200`}>
          <Icon
            name={isOverview ? 'LayoutRight' : 'Columns'}
            size={32}
            className='text-brand-gray-700'
          />
        </div>
      </Link>
    </div>
  );
}
