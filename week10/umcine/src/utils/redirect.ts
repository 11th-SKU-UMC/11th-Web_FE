const PLACEHOLDER_ORIGIN = "https://umcine.invalid";
const AUTH_PAGES = ["/login", "/signup"];

// 로그인 후 돌아갈 주소는 같은 사이트 안의 경로만 허용 (오픈 리다이렉트 방지)
export function getSafeRedirectPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/")) return "/";

  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    return "/";
  }

  if (url.origin !== PLACEHOLDER_ORIGIN) return "/";
  // "/x/..//evil.com"처럼 정규화 후 "//"로 시작하면 다른 사이트 주소로 해석되므로 거부
  if (url.pathname.startsWith("//") || url.pathname.startsWith("/\\")) return "/";
  if (AUTH_PAGES.includes(url.pathname)) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

export function getLoginPath(redirectTo: string): string {
  const safePath = getSafeRedirectPath(redirectTo);
  return safePath === "/" ? "/login" : `/login?next=${encodeURIComponent(safePath)}`;
}

// 브라우저 이벤트나 effect 안에서만 호출
export function getCurrentPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}