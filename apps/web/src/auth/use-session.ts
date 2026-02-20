import { useEffect, useState } from "react";
import { clearSession, loadSession, saveSession, Session } from "./session";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setSession(loadSession());
  }, []);

  const signIn = (next: Session) => {
    saveSession(next);
    setSession(next);
  };

  const signOut = () => {
    clearSession();
    setSession(null);
  };

  return { session, signIn, signOut };
}
