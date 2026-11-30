import { Link } from "expo-router";
import { Pressable, SafeAreaView, Text, View } from "react-native";
import { Uniwind, useUniwind } from "uniwind";

export default function Home() {
  const { theme } = useUniwind();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <Text className="text-2xl font-bold text-foreground">__PROJECT_NAME_TITLE__</Text>
        <Text className="text-center text-muted-foreground">
          Expo + Better Auth + Hono on Cloudflare.
        </Text>
        <Link className="font-medium text-info" href="/sign-in">
          Sign in
        </Link>
        <Pressable
          className="rounded-md border border-border bg-surface px-4 py-2"
          onPress={() => Uniwind.setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Text className="text-sm font-medium text-surface-foreground">
            Switch to {theme === "dark" ? "light" : "dark"} mode
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
