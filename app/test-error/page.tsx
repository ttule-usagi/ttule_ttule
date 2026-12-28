'use client';

import { useState } from 'react';

// global-error 테스트 페이지
// 테스트 후 삭제
export default function TestErrorPage() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error('global-error test');

  return <button onClick={() => setBroken(true)}>에러 내기</button>;
}
