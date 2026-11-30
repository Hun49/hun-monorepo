import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  View,
} from "react-native";
import { authClient } from "../src/lib/auth-client";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) setError(result.error.message ?? "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center px-6"
      >
        <View className="gap-4 rounded-xl border border-border bg-surface p-5">
          <Text className="text-xl font-semibold text-surface-foreground">Sign in</Text>
          <TextInput
            autoCapitalize="none"
            autoComplete="email"
            className="rounded-md border border-input bg-background px-3 py-2 text-foreground"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="Email"
            value={email}
          />
          <TextInput
            autoComplete="password"
            className="rounded-md border border-input bg-background px-3 py-2 text-foreground"
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            value={password}
          />
          {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
          <Pressable
            className="items-center rounded-md bg-brand py-2.5 disabled:opacity-50"
            disabled={submitting}
            onPress={() => void onSubmit()}
          >
            <Text className="text-sm font-medium text-brand-foreground">
              {submitting ? "Signing in…" : "Sign in"}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
