"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "../stores/auth-store";

const ONE_MINUTE = 60 * 1000;
const PERSONAL_QUERY_KEYS = [["members"], ["favorites"], ["ratings"]];

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: ONE_MINUTE } },
      }),
  );

  // 로그인, 로그아웃, 토큰 만료로 세션이 바뀌면 이전 사용자의 개인 데이터를 비움
  useEffect(
    () =>
      useAuthStore.subscribe((state, prevState) => {
        if (state.accessToken === prevState.accessToken) return;
        for (const queryKey of PERSONAL_QUERY_KEYS) {
          void queryClient.resetQueries({ queryKey });
        }
      }),
    [queryClient],
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}