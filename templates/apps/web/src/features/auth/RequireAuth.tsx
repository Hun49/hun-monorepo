import { Spinner } from "@repo/ui";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSession } from "./SessionProvider.js";

export function RequireAuth() {
  const { data, isPending } = useAppSession();
  const location = useLocation();

  if (isPending) return <Spinner />;
  if (data === null) {
    return <Navigate replace state={{ from: location.pathname }} to="/sign-in" />;
  }
  return <Outlet />;
}
