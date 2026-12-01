import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import {
  createRating,
  deleteRating,
  updateRating,
  type Rating,
  type RatingPage,
} from "./ratings";
import { getApiErrorMessage } from "../../utils/get-api-error-message";
import { captureSession, isSameSession } from "../../utils/session";

// 저장 응답으로 내 평점 캐시를 먼저 고쳐 둠 (재조회가 실패해도 화면과 서버가 어긋나지 않게)
function updateCachedRatings(queryClient: QueryClient, update: (ratings: Rating[]) => Rating[]) {
  queryClient.setQueriesData<RatingPage>({ queryKey: ["ratings", "member"] }, (ratingPage) =>
    ratingPage ? { ...ratingPage, content: update(ratingPage.content) } : ratingPage,
  );
}

// 서버 값으로 다시 맞추는 재조회는 기다리지 않음 (알림과 버튼이 바로 풀리게)
function refreshRatings(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ["ratings"] });
}

export const ratingMutations = {
  create: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["ratings", "create"],
      mutationFn: createRating,
      onMutate: captureSession,
      onSuccess: (response, _variables, session) => {
        // 요청을 보낸 계정과 지금 계정이 다르면 캐시와 알림 모두 건너뜀
        if (!isSameSession(session)) return;

        const created = response.result;
        updateCachedRatings(queryClient, (ratings) => [
          created,
          ...ratings.filter((rating) => rating.ratingId !== created.ratingId),
        ]);
        refreshRatings(queryClient);
        alert("평점을 등록했어요.");
      },
      onError: (error, _variables, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "평점 등록에 실패했어요."));
      },
    }),

  update: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["ratings", "update"],
      mutationFn: updateRating,
      onMutate: captureSession,
      onSuccess: (response, _variables, session) => {
        if (!isSameSession(session)) return;

        const updated = response.result;
        updateCachedRatings(queryClient, (ratings) =>
          ratings.map((rating) => (rating.ratingId === updated.ratingId ? updated : rating)),
        );
        refreshRatings(queryClient);
        alert("평점을 수정했어요.");
      },
      onError: (error, _variables, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "평점 수정에 실패했어요."));
      },
    }),

  delete: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["ratings", "delete"],
      mutationFn: deleteRating,
      onMutate: captureSession,
      onSuccess: (_data, ratingId, session) => {
        if (!isSameSession(session)) return;

        updateCachedRatings(queryClient, (ratings) =>
          ratings.filter((rating) => rating.ratingId !== ratingId),
        );
        refreshRatings(queryClient);
        alert("평점을 삭제했어요.");
      },
      onError: (error, _variables, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "평점 삭제에 실패했어요."));
      },
    }),
};