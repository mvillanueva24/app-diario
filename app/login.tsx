import { useAuthStore } from "@/src/store/useAuthStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = useAuthStore((s) => s.signIn);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Por favor completa todos los campos.");
      return;
    }
    setError(null);
    setIsLoading(true);
    const err = await signIn(email.trim().toLowerCase(), password);
    setIsLoading(false);
    if (err) {
      setError(
        err.includes("Invalid login credentials")
          ? "Correo o contraseña incorrectos."
          : err,
      );
    }
    // Navigation handled by root layout auth listener
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Decoration */}
          <View
            className="h-56 bg-[#8B4513] rounded-b-[48px] items-center justify-end pb-8"
            style={{
              shadowColor: "#8B4513",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
              elevation: 10,
            }}
          >
            <View className="w-20 h-20 bg-white/20 rounded-3xl items-center justify-center mb-3">
              <Ionicons name="book" size={42} color="white" />
            </View>
            <Text className="text-white text-3xl font-bold tracking-wide">
              Mi Diario
            </Text>
            <Text className="text-white/70 text-sm mt-1">
              Tu espacio personal de crecimiento
            </Text>
          </View>

          {/* Form */}
          <View className="flex-1 px-6 pt-10">
            <Text className="text-2xl font-bold text-[#3c2f2f] mb-1">
              ¡Bienvenido de vuelta!
            </Text>
            <Text className="text-[#8B4513]/60 text-base mb-8">
              Inicia sesión para continuar tu progreso
            </Text>

            {/* Email */}
            <Text className="text-[#3c2f2f] font-semibold mb-2 ml-1">
              Correo electrónico
            </Text>
            <View
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-4"
              style={{ elevation: 2 }}
            >
              <Ionicons name="mail-outline" size={20} color="#8B451380" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="tu@correo.com"
                placeholderTextColor="#8B451350"
                keyboardType="email-address"
                autoCapitalize="none"
                className="flex-1 ml-3 py-4 text-base text-[#3c2f2f]"
              />
            </View>

            {/* Password */}
            <Text className="text-[#3c2f2f] font-semibold mb-2 ml-1">
              Contraseña
            </Text>
            <View
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-2"
              style={{ elevation: 2 }}
            >
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#8B451380"
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#8B451350"
                secureTextEntry={!showPassword}
                className="flex-1 ml-3 py-4 text-base text-[#3c2f2f]"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#8B451380"
                />
              </TouchableOpacity>
            </View>

            {/* Error message */}
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 flex-row items-center gap-2">
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#dc2626"
                />
                <Text className="text-red-600 text-sm flex-1">{error}</Text>
              </View>
            )}

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              className="bg-[#8B4513] rounded-2xl py-4 items-center mt-4"
              style={{
                elevation: 4,
                shadowColor: "#8B4513",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
              }}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-lg">
                  Iniciar Sesión
                </Text>
              )}
            </TouchableOpacity>

            {/* Register Link */}
            <View className="flex-row justify-center items-center mt-8">
              <Text className="text-[#8B4513]/60 text-base">
                ¿No tienes cuenta?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.push("/register")}>
                <Text className="text-[#8B4513] font-bold text-base">
                  Regístrate
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
