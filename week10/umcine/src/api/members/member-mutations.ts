import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import type { MemberInfo } from "./me";
import { updateMe } from "./update-me";
import { useAuthStore } from "../../stores/auth-store";
import { getApiErrorMessage } from "../../utils/get-api-error-message";

function isSameSession(accessToken: string | null | undefined) {
  return accessToken === useAuthStore.getState().accessToken;
}

export const memberMutations = {
  updateMe: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["members", "me", "update"],
      mutationFn: updateMe,
      // 요청을 보낸 시점의 세션을 기억해 둠
      onMutate: () => ({ accessToken: useAuthStore.getState().accessToken }),
      onSuccess: async (response, _variables, onMutateResult) => {
        // 그사이 다른 계정으로 바뀌었으면 이전 계정의 응답을 캐시에 쓰지 않음
        if (!isSameSession(onMutateResult?.accessToken)) return;

        // 진행 중인 내 정보 조회를 먼저 취소해서 옛날 값이 덮어쓰지 못하게
        await queryClient.cancelQueries({ queryKey: ["members", "me"], exact: true });
        queryClient.setQueryData<MemberInfo>(["members", "me"], response.result);
        alert("내 정보 수정에 성공했어요.");
      },
      onError: (error, _variables, onMutateResult) => {
        if (!isSameSession(onMutateResult?.accessToken)) return;
        alert(getApiErrorMessage(error, "내 정보 수정에 실패했어요. 다시 시도해 주세요."));
      },
    }),
};