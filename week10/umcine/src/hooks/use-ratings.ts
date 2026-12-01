import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllMemberRatings } from "../api/ratings/ratings";
import { ratingMutations } from "../api/ratings/rating-mutations";
import { useMeQuery } from "./use-me-query";

// 이 영화에 대한 내 평점 (없으면 null)
export function useMyRatingQuery(movieId: number) {
  const meQuery = useMeQuery();
  const memberId = meQuery.data?.memberId;

  const ratingQuery = useQuery({
    queryKey: ["ratings", "member", memberId],
    queryFn: () => getAllMemberRatings(memberId as number),
    enabled: memberId !== undefined,
    select: (ratingPage) =>
      ratingPage.content.find((rating) => rating.movieId === movieId) ?? null,
  });

  // 회원 조회가 실패하면 평점 조회는 시작도 못 하므로, 그 오류와 재시도도 함께 전달
  return {
    data: ratingQuery.data,
    isSuccess: ratingQuery.isSuccess,
    isError: meQuery.isError || ratingQuery.isError,
    refetch: () => (meQuery.isError ? meQuery.refetch() : ratingQuery.refetch()),
  };
}

export function useCreateRatingMutation() {
  const queryClient = useQueryClient();
  return useMutation(ratingMutations.create(queryClient));
}

export function useUpdateRatingMutation() {
  const queryClient = useQueryClient();
  return useMutation(ratingMutations.update(queryClient));
}

export function useDeleteRatingMutation() {
  const queryClient = useQueryClient();
  return useMutation(ratingMutations.delete(queryClient));
}