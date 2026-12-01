import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import type { MemberInfo } from "./me";
import { updateMe } from "./update-me";
import { getApiErrorMessage } from "../../utils/get-api-error-message";
import { captureSession, isSameSession } from "../../utils/session";

export const memberMutations = {
  updateMe: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["members", "me", "update"],
      mutationFn: updateMe,
      // 요청을 보낸 시점의 세션을 기억해 둠
      onMutate: captureSession,
      onSuccess: async (response, _variables, session) => {
        // 그사이 다른 계정으로 바뀌었으면 이전 계정의 응답을 캐시에 쓰지 않음
        if (!isSameSession(session)) return;

        // 진행 중인 내 정보 조회를 먼저 취소해서 옛날 값이 덮어쓰지 못하게
        await queryClient.cancelQueries({ queryKey: ["members", "me"], exact: true });
        // 위에서 기다리는 동안 계정이 바뀌었을 수 있으므로 쓰기 직전에 다시 확인
        if (!isSameSession(session)) return;

        queryClient.setQueryData<MemberInfo>(["members", "me"], response.result);
        alert("내 정보 수정에 성공했어요.");
      },
      onError: (error, _variables, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "내 정보 수정에 실패했어요. 다시 시도해 주세요."));
      },
    }),
};