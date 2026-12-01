import { isHTTPError } from "ky";
import { useAuthStore } from "../stores/auth-store";
import { getApiErrorMessage } from "./get-api-error-message";

export interface SessionSnapshot {
  accessToken: string | null;
}

// 요청을 보내는 시점의 세션을 기억해 둠 (mutation의 onMutate에서 사용)
export function captureSession(): SessionSnapshot {
  return { accessToken: useAuthStore.getState().accessToken };
}

// 응답을 처리하는 시점에도 같은 세션인지 확인
export function isSameSession(session: SessionSnapshot | undefined): boolean {
  return session !== undefined && session.accessToken === useAuthStore.getState().accessToken;
}

// 이 요청이 401을 받아서 세션이 끝난 경우인지 확인
// (auth-api가 요청에 실었던 토큰이 지금 토큰과 같을 때만 지우므로, 지금 토큰이 비어 있으면 이 세션이 끝난 것)
function isSessionEndedByThisRequest(error: unknown, session: SessionSnapshot | undefined): boolean {
  return (
    isHTTPError(error) &&
    error.response.status === 401 &&
    session?.accessToken != null &&
    useAuthStore.getState().accessToken === null
  );
}

// 실패 알림: 이 요청 때문에 세션이 끝났으면 만료 안내, 같은 세션이면 BE 메시지, 다른 계정의 요청이면 표시하지 않음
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