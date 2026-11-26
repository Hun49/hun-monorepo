import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

const baseURL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL,
  plugins: [
    expoClient({
      scheme: "__PROJECT_NAME__",
      storagePrefix: "__PROJECT_NAME__",
      storage: SecureStore,
    }),
  ],
});
