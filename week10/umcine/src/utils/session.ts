import { isHTTPError } from "ky";
import { useAuthStore } from "../stores/auth-store";
import { getApiErrorMessage } from "./get-api-error-message";

export interface SessionSnapshot {
  accessToken: string | null;
}

// 가장 최근에 401로 끝난 세션의 토큰 (새로 로그인하면 비움)
let expiredAccessToken: string | null = null;

useAuthStore.subscribe((state) => {
  if (state.accessToken !== null) {
    expiredAccessToken = null;
  }
});

// auth-api가 401로 토큰을 지우기 직전에 호출
export function markSessionExpired(accessToken: string): void {
  expiredAccessToken = accessToken;
}

// 요청을 보내는 시점의 세션을 기억해 둠 (mutation의 onMutate에서 사용)
export function captureSession(): SessionSnapshot {
  return { accessToken: useAuthStore.getState().accessToken };
}

// 응답을 처리하는 시점에도 같은 세션인지 확인
export function isSameSession(session: SessionSnapshot | undefined): boolean {
  return session !== undefined && session.accessToken === useAuthStore.getState().accessToken;
}

// 이 요청을 보낸 세션이 바로 401로 끝난 세션인지 확인 (이전 계정의 늦은 응답은 제외)
function isSessionEndedByThisRequest(error: unknown, session: SessionSnapshot | undefined): boolean {
  return (
    isHTTPError(error) &&
    error.response.status === 401 &&
    session?.accessToken != null &&
    session.accessToken === expiredAccessToken
  );
}

// 실패 알림: 이 요청의 세션이 401로 끝났으면 만료 안내, 같은 세션이면 BE 메시지, 다른 계정의 요청이면 표시하지 않음
export function alertMutationError(
  error: unknown,
  session: SessionSnapshot | undefined,
  fallback: string,
): void {
  if (isSessionEndedByThisRequest(error, session)) {
    alert("로그인이 만료됐어요. 다시 로그인해 주세요.");
    return;
  }
  if (!isSameSession(session)) return;
  alert(getApiErrorMessage(error, fallback));
}