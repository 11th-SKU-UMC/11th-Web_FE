import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { addFavorite, removeFavorite, type FavoriteStatus } from "./favorites";
import { getApiErrorMessage } from "../../utils/get-api-error-message";
import { captureSession, isSameSession, type SessionSnapshot } from "../../utils/session";

async function applyFavoriteStatus(
  queryClient: QueryClient,
  movieId: number,
  isFavorite: boolean,
  session: SessionSnapshot | undefined,
) {
  // 요청을 보낸 계정과 지금 계정이 다르면 이전 계정의 결과를 캐시에 쓰지 않음
  if (!isSameSession(session)) return;

  await queryClient.cancelQueries({ queryKey: ["favorites", movieId], exact: true });
  // 기다리는 동안 계정이 바뀌었을 수 있으므로 쓰기 직전에 다시 확인
  if (!isSameSession(session)) return;

  queryClient.setQueryData<FavoriteStatus>(["favorites", movieId], { isFavorite });
  await queryClient.invalidateQueries({ queryKey: ["favorites"] });
}

export const favoriteMutations = {
  add: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["favorites", "add"],
      mutationFn: addFavorite,
      onMutate: captureSession,
      onSuccess: (_data, movieId, session) =>
        applyFavoriteStatus(queryClient, movieId, true, session),
      onError: (error, _movieId, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "즐겨찾기 등록에 실패했어요."));
      },
    }),

  remove: (queryClient: QueryClient) =>
    mutationOptions({
      mutationKey: ["favorites", "remove"],
      mutationFn: removeFavorite,
      onMutate: captureSession,
      onSuccess: (_data, movieId, session) =>
        applyFavoriteStatus(queryClient, movieId, false, session),
      onError: (error, _movieId, session) => {
        if (!isSameSession(session)) return;
        alert(getApiErrorMessage(error, "즐겨찾기 해제에 실패했어요."));
      },
    }),
};