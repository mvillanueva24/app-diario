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

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const signUp = useAuthStore((s) => s.signUp);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !confirm.trim()) {
      setError("Por favor completa todos los campos.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setError(null);
    setIsLoading(true);
    const err = await signUp(
      email.trim().toLowerCase(),
      password,
      name.trim(),
      age.trim(),
    );
    setIsLoading(false);
    if (err) {
      setError(
        err.includes("already registered")
          ? "Este correo ya está registrado."
          : err,
      );
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <SafeAreaView className="flex-1 bg-[#F5E6C4] items-center justify-center px-8">
        <View
          className="bg-white rounded-3xl p-8 items-center shadow-xl"
          style={{ elevation: 8 }}
        >
          <View className="w-20 h-20 bg-green-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="checkmark-circle" size={48} color="#16a34a" />
          </View>
          <Text className="text-2xl font-bold text-[#3c2f2f] mb-2">
            ¡Cuenta creada!
          </Text>
          <Text className="text-[#8B4513]/70 text-center mb-6">
            Revisa tu correo para verificar tu cuenta, luego inicia sesión.
          </Text>
          <TouchableOpacity
            onPress={() => router.replace("/login" as never)}
            className="bg-[#8B4513] rounded-2xl py-4 px-8 w-full items-center"
          >
            <Text className="text-white font-bold text-base">Ir al Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
            className="h-44 bg-[#8B4513] rounded-b-[48px] items-center justify-end pb-6 px-6"
            style={{ elevation: 10 }}
          >
            <Text className="text-white text-2xl font-bold">
              Crea tu cuenta
            </Text>
            <Text className="text-white/70 text-sm mt-1">
              Empieza tu diario de crecimiento
            </Text>
          </View>

          <View className="px-6 pt-8 pb-10">
            {/* Name */}
            <Text className="text-[#3c2f2f] font-semibold mb-2 ml-1">
              Tu nombre
            </Text>
            <View
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-4"
              style={{ elevation: 2 }}
            >
              <Ionicons name="person-outline" size={20} color="#8B451380" />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="¿Cómo te llamas?"
                placeholderTextColor="#8B451350"
                className="flex-1 ml-3 py-4 text-base text-[#3c2f2f]"
              />
            </View>

            {/* Age */}
            <Text className="text-[#3c2f2f] font-semibold mb-2 ml-1">Edad</Text>
            <View
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-4"
              style={{ elevation: 2 }}
            >
              <Ionicons name="calendar-outline" size={20} color="#8B451380" />
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder="Tu edad"
                placeholderTextColor="#8B451350"
                keyboardType="numeric"
                className="flex-1 ml-3 py-4 text-base text-[#3c2f2f]"
              />
            </View>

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
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-4"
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
                placeholder="Mínimo 6 caracteres"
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

            {/* Confirm Password */}
            <Text className="text-[#3c2f2f] font-semibold mb-2 ml-1">
              Confirmar contraseña
            </Text>
            <View
              className="flex-row items-center bg-white rounded-2xl border border-[#8B4513]/20 px-4 mb-2"
              style={{ elevation: 2 }}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color="#8B451380"
              />
              <TextInput
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Repite la contraseña"
                placeholderTextColor="#8B451350"
                secureTextEntry={!showPassword}
                className="flex-1 ml-3 py-4 text-base text-[#3c2f2f]"
              />
            </View>

            {/* Error message */}
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4 flex-row items-center gap-2 mt-2">
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#dc2626"
                />
                <Text className="text-red-600 text-sm flex-1">{error}</Text>
              </View>
            )}

            {/* Register Button */}
            <TouchableOpacity
              onPress={handleRegister}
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
                  Crear Cuenta
                </Text>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View className="flex-row justify-center items-center mt-6">
              <Text className="text-[#8B4513]/60 text-base">
                ¿Ya tienes cuenta?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.push("/login" as never)}>
                <Text className="text-[#8B4513] font-bold text-base">
                  Inicia sesión
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
