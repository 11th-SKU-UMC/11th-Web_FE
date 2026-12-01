import { useAuthStore } from "../stores/auth-store";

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