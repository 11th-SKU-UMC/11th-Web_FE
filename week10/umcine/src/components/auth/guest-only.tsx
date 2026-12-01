"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/auth-store";
import { useIsClient } from "../../hooks/use-is-client";
import { useMeQuery } from "../../hooks/use-me-query";

interface GuestOnlyProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function GuestOnly({ children, redirectTo = "/" }: GuestOnlyProps) {
  const router = useRouter();
  const isClient = useIsClient();
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useMeQuery();

  const hasToken = isClient && Boolean(accessToken);
  // 토큰이 있어도 서버에서 세션 확인이 끝난 뒤에만 이동
  const isVerifiedSession = hasToken && meQuery.isSuccess;

  useEffect(() => {
    if (isVerifiedSession) {
      router.replace(redirectTo);
    }
  }, [isVerifiedSession, redirectTo, router]);

  if (!isClient) return null;
  // 세션 확인 중이거나 이동 중이면 폼을 숨기고, 확인에 실패하면 폼을 보여줌
  if (hasToken && !meQuery.isError) return null;
  return children;
}