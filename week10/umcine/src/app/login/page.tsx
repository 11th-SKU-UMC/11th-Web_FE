import { GuestOnly } from "../../components/auth/guest-only";
import { LoginPage } from "../../views/auth/login-page";
import { getSafeRedirectPath } from "../../utils/redirect";

interface LoginRouteProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginRoute({ searchParams }: LoginRouteProps) {
  const { next } = await searchParams;
  const redirectTo = getSafeRedirectPath(typeof next === "string" ? next : undefined);

  return (
    <GuestOnly redirectTo={redirectTo}>
      <LoginPage redirectTo={redirectTo} />
    </GuestOnly>
  );
}