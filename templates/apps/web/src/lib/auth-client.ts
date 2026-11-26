import { createAuthClient } from "better-auth/react";
import { telegramClient } from "better-auth-telegram/client";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL,
  plugins: [telegramClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
