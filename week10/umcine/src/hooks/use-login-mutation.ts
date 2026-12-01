import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "../api/auth/login";
import { useAuthStore } from "../stores/auth-store";
import { getApiErrorMessage } from "../utils/get-api-error-message";
import { getSafeRedirectPath } from "../utils/redirect";

// 화면이 바뀌어도 유지되도록 모듈 변수로 둠 (가장 마지막 로그인 시도 번호)
let latestLoginAttempt = 0;

export function useLoginMutation(redirectTo = "/") {
  const router = useRouter();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);

  return useMutation({
    mutationFn: login,
    onMutate: () => {
      latestLoginAttempt += 1;
      return { attempt: latestLoginAttempt };
    },
    onSuccess: (response, _variables, onMutateResult) => {
      // 늦게 도착한 예전 로그인 응답은 무시
      if (onMutateResult?.attempt !== latestLoginAttempt) return;

      setAccessToken(response.result.accessToken);
      alert("로그인에 성공했어요.");
      router.replace(getSafeRedirectPath(redirectTo));
    },
    onError: (error, _variables, onMutateResult) => {
      if (onMutateResult?.attempt !== latestLoginAttempt) return;
      alert(getApiErrorMessage(error, "로그인에 실패했어요. 다시 시도해 주세요."));
    },
  });
}