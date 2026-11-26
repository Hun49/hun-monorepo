import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function Home() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-slate-950 px-6">
      <Text className="text-2xl font-bold text-white">__PROJECT_NAME_TITLE__</Text>
      <Text className="text-center text-slate-400">
        Expo + Better Auth + Hono on Cloudflare.
      </Text>
      <Link className="text-sky-400" href="/sign-in">
        Sign in
      </Link>
    </View>
  );
}
