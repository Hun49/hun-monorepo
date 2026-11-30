import { createContext, type ReactNode, useContext, useMemo } from "react";
import { useSession } from "../../lib/auth-client.js";

type SessionData = ReturnType<typeof useSession>["data"];

interface SessionState {
  data: SessionData;
  isPending: boolean;
}

const SessionContext = createContext<SessionState>({ data: null, isPending: true });

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = useSession();
  const value = useMemo(() => ({ data, isPending }), [data, isPending]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useAppSession(): SessionState {
  return useContext(SessionContext);
}
