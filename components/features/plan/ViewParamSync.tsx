'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import { MD_QUERY } from '@/lib/constants/responsive';

export default function ViewParamSync() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isWide = useMediaQuery(MD_QUERY);

  useEffect(() => {
    if (searchParams.get('view') === 'overview') return;

    // 하이드레이션 중의 값이 아닌 실제 화면 폭을 읽습니다
    const isNarrow = !window.matchMedia(MD_QUERY).matches;
    const params = new URLSearchParams(searchParams.toString());
    const isVertical = params.get('view') === 'vertical';

    if (isNarrow === isVertical) return;

    if (isNarrow) params.set('view', 'vertical');
    else params.delete('view');

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [isWide, pathname, router, searchParams]);

  return null;
}
