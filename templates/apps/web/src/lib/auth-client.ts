import { createAuthClient } from "better-auth/react";
__IF_TELEGRAM__
import { telegramClient } from "better-auth-telegram/client";
__ENDIF_TELEGRAM__

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL,
__IF_TELEGRAM__
  plugins: [telegramClient()],
__ENDIF_TELEGRAM__
});

export const { signIn, signUp, signOut, useSession } = authClient;
