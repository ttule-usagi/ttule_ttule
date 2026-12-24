export const getNaverLink = (koreanName: string) => {
  return `https://map.naver.com/v5/search/${encodeURIComponent(koreanName)}`;
};

// 범용 Maps urls 형식
type GoogleLinkParams = {
  googlePlaceId: string;
  name: string;
};

export const getGoogleLink = ({ googlePlaceId, name }: GoogleLinkParams) => {
  const params = new URLSearchParams({
    api: '1',
    query: name,
    query_place_id: googlePlaceId,
  });
  return `https://www.google.com/maps/search/?${params.toString()}`;
};
