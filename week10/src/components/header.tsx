"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/members/me";
import { cn } from "../lib/cn";
import { useAuthStore } from "../stores/auth-store";
import Icon from "./icon";

const navItems = [
  { to: "/", label: "영화" },
  { to: "/search", label: "검색" },
  { to: "/my", label: "내 정보" },
];

function Header() {
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return (
    <header className="flex h-[91px] w-full items-center justify-between bg-white px-20 py-6">
      <div className="flex items-center gap-[42px]">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg border-2 border-ink">
            <Icon name="movie" />
          </span>
          <span className="text-xl font-black tracking-[-0.7px]">UMCine</span>
        </Link>

        <nav className="flex items-center gap-[30px] text-sm font-bold">
          {navItems.map(({ to, label }) => (
            <Link
              key={to}
              href={to}
              aria-current={pathname === to ? "page" : undefined}
              className={cn("text-gray-600", pathname === to && "text-ink underline")}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          href="/search"
          aria-label="영화 검색"
          className="flex size-[42px] items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600"
        >
          <Icon name="search" />
        </Link>
        {!hasHydrated || (accessToken && meQuery.isLoading) ? (
          <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
        ) : !accessToken ? (
          <Link
            href="/login"
            className="flex h-[42px] items-center justify-center rounded-lg border border-white bg-primary px-4 text-sm font-extrabold text-white"
          >
            로그인
          </Link>
        ) : (
          <Link
            href="/my"
            className="flex h-[42px] items-center justify-center rounded-lg border border-white bg-primary px-4 text-sm font-extrabold text-white"
          >
            마이페이지
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
