const DAY_MS = 24 * 60 * 60 * 1000;

export const isDismissed = (key: string) => {
  try {
    return Number(localStorage.getItem(key)) > Date.now();
  } catch {
    return false; // 사생활 보호 모드 등에서는 언제나 노출됨
  }
};

export const dismissForOneDay = (key: string) => {
  try {
    localStorage.setItem(key, String(Date.now() + DAY_MS));
  } catch {}
};
