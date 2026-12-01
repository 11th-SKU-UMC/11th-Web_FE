import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getFavoriteStatus, getMyFavorites } from "../api/favorites/favorites";
import { favoriteMutations } from "../api/favorites/favorite-mutations";
import { useAuthStore } from "../stores/auth-store";
import { getCurrentPath, getLoginPath } from "../utils/redirect";

// 내 즐겨찾기 목록 (마이페이지)
export function useMyFavoritesQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery({
    queryKey: ["favorites"],
    queryFn: getMyFavorites,
    enabled: Boolean(accessToken),
  });
}

// 이 영화를 즐겨찾기했는지 (영화 상세)
export function useFavoriteStatusQuery(movieId: number) {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery({
    queryKey: ["favorites", movieId],
    queryFn: () => getFavoriteStatus(movieId),
    enabled: Boolean(accessToken),
  });
}

export function useAddFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation(favoriteMutations.add(queryClient));
}

export function useRemoveFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation(favoriteMutations.remove(queryClient));
}

// 목록 화면용: 즐겨찾기한 영화 ID 목록 + 토글 함수
export function useFavoriteToggle() {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const favoritesQuery = useMyFavoritesQuery();
  const addFavoriteMutation = useAddFavoriteMutation();
  const removeFavoriteMutation = useRemoveFavoriteMutation();

  // 카드마다 이 훅을 써도, 어느 카드든 즐겨찾기 요청 중이면 함께 대기하도록 전체 개수를 확인
  const favoriteMutationCount = useIsMutating({ mutationKey: ["favorites"] });

  const isLoggedIn = Boolean(accessToken);
  // 로그아웃 상태에서는 이전 사용자의 즐겨찾기를 보여주지 않음
  const favoriteMovieIds = isLoggedIn
    ? (favoritesQuery.data?.map((favorite) => favorite.movieId) ?? [])
    : [];
  const isError = isLoggedIn && favoritesQuery.isError;
  const isPending = isLoggedIn && (favoriteMutationCount > 0 || favoritesQuery.isPending);

  const retry = () => {
    void favoritesQuery.refetch();
  };

  const toggleFavorite = (movieId: number) => {
    if (!isLoggedIn) {
      router.push(getLoginPath(getCurrentPath()));
      return;
    }
    if (isError) {
      retry();
      return;
    }
    if (isPending || !favoritesQuery.isSuccess) return;

    if (favoriteMovieIds.includes(movieId)) {
      removeFavoriteMutation.mutate(movieId);
    } else {
      addFavoriteMutation.mutate(movieId);
    }
  };

  return { favoriteMovieIds, toggleFavorite, isPending, isError, retry };
}