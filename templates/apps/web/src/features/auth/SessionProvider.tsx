import { createContext, type ReactNode, useContext } from "react";
import { useSession } from "../../lib/auth-client.js";

type SessionData = ReturnType<typeof useSession>["data"];

interface SessionState {
  data: SessionData;
  isPending: boolean;
}

const SessionContext = createContext<SessionState>({ data: null, isPending: true });

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = useSession();
  return <SessionContext.Provider value={{ data, isPending }}>{children}</SessionContext.Provider>;
}

export function useAppSession(): SessionState {
  return useContext(SessionContext);
}
