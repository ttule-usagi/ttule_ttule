import { useSyncExternalStore } from 'react';

import { getLastCountry } from '@/lib/utils/lastCountry';

// 다른 탭에서 바뀐 경우를 감지 (같은 탭에서의 변경은 아래 컴포넌트 state가 처리)
const subscribe = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};

export const useLastCountry = () => useSyncExternalStore(subscribe, getLastCountry, () => null); // 서버에서는 null
