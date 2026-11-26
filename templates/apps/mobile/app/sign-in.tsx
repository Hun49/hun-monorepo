import { authClient } from "../src/lib/auth-client";
import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    const result = await authClient.signIn.email({ email, password });
    if (result.error) setError(result.error.message ?? "Sign in failed");
  }

  return (
    <View className="flex-1 justify-center gap-3 bg-slate-950 px-6">
      <Text className="text-xl font-semibold text-white">Sign in</Text>
      <TextInput
        autoCapitalize="none"
        className="rounded-md border border-slate-700 px-3 py-2 text-white"
        onChangeText={setEmail}
        placeholder="Email"
        value={email}
      />
      <TextInput
        className="rounded-md border border-slate-700 px-3 py-2 text-white"
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        value={password}
      />
      {error ? <Text className="text-rose-400">{error}</Text> : null}
      <Button onPress={onSubmit} title="Sign in" />
    </View>
  );
}
