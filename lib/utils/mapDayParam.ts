// URL의 ?day=N 으로 지도뷰 열림 상태를 관리합니다.
// history API를 직접 써서 서버 컴포넌트(page.tsx)를 다시 요청하지 않습니다.

const buildUrl = (day: number | null) => {
  const url = new URL(window.location.href);
  if (day === null) url.searchParams.delete('day');
  else url.searchParams.set('day', String(day));
  return `${url.pathname}${url.search}${url.hash}`;
};

/** 지도 버튼: 히스토리를 쌓아서 휴대폰의 뒤로가기로도 닫히게 합니다 */
export const openMapDay = (day: number) => {
  window.history.pushState({ mapView: true }, '', buildUrl(day));
};

/** 좌우 화살표: 히스토리를 쌓지 않습니다 */
export const changeMapDay = (day: number) => {
  window.history.replaceState({ mapView: window.history.state?.mapView }, '', buildUrl(day));
};

export const closeMapDay = () => {
  if (window.history.state?.mapView) window.history.back();
  // ?day=N 링크로 바로 들어온 경우에는 돌아갈 기록이 없습니다
  else window.history.replaceState(null, '', buildUrl(null));
};
