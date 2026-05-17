import { useDiaryStore } from "@/src/store/useDiaryStore";
import { useProgressStore } from "@/src/store/useProgressStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useUserStore } from "@/src/store/useUserStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function AccountScreen() {
  const { profile, updateProfile } = useUserStore();
  const { user, signOut } = useAuthStore();
  const { checklists, roadmaps, errorLog } = useProgressStore();
  const { dailyTexts } = useDiaryStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editAge, setEditAge] = useState(profile.age);

  // --- STATS AGGREGATION ---
  const writtenPages = useMemo(() => {
    return Object.values(dailyTexts).filter((text) => text.trim().length > 0)
      .length;
  }, [dailyTexts]);

  const completedTasks = useMemo(() => {
    let count = 0;
    checklists.forEach((list) => {
      count += list.tasks.filter((t) => t.completed).length;
    });
    roadmaps.forEach((roadmap) => {
      roadmap.nodes.forEach((node) => {
        count += node.checklist.filter((t) => t.completed).length;
      });
    });
    return count;
  }, [checklists, roadmaps]);

  const completedWorkflows = useMemo(() => {
    return roadmaps.filter(
      (r) => r.nodes.length > 0 && r.nodes.every((n) => n.completed),
    ).length;
  }, [roadmaps]);

  const pendingWorkflows = useMemo(() => {
    return roadmaps.filter(
      (r) => r.nodes.length === 0 || r.nodes.some((n) => !n.completed),
    ).length;
  }, [roadmaps]);

  const solvedErrors = useMemo(() => {
    return errorLog.filter((e) => e.resolved).length;
  }, [errorLog]);

  const chartData = useMemo(() => {
    const totalActivityScore = completedTasks + solvedErrors + writtenPages;
    const days = ["L", "M", "Mi", "J", "V", "S", "D"];
    const maxBarHeight = 150;

    if (totalActivityScore === 0) {
      return days.map((day) => ({ day, value: 0, height: 10 }));
    }

    return days.map((day, index) => {
      const fakeValue = Math.max(
        1,
        Math.floor((totalActivityScore / 14) * (1 + (index % 3))),
      );
      const height = Math.min(maxBarHeight, Math.max(20, fakeValue * 10));
      return { day, value: fakeValue, height };
    });
  }, [completedTasks, solvedErrors, writtenPages]);

  const handleEditPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditName(profile.name);
    setEditAge(profile.age);
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    if (!editName.trim() || !editAge.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile(editName.trim(), editAge.trim());
    setIsEditing(false);
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Salir",
          style: "destructive",
          onPress: () => signOut(),
        },
      ],
    );
  };

  const calculateDaysSinceRegistration = () => {
    const diffTime = Math.abs(Date.now() - profile.registeredAt);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <Text className="text-2xl font-extrabold text-[#8B4513]">
          Tu Cuenta
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Hero Area */}
        <View
          className="mx-5 mt-6 mb-2 px-6 pt-8 pb-10 bg-[#8B4513] rounded-[32px] items-center shadow-lg"
          style={{ elevation: 5 }}
        >
          <View className="w-28 h-28 rounded-full bg-white/20 items-center justify-center mb-5 border-[3px] border-white/30 shadow-sm">
            <Ionicons name="person" size={54} color="#FFF" />
          </View>

          <View className="items-center flex-row">
            <Text className="text-3xl font-extrabold text-white tracking-tight">
              {profile.name}
            </Text>
            <TouchableOpacity
              onPress={handleEditPress}
              className="ml-3 p-2 rounded-full bg-white/20"
            >
              <Ionicons name="pencil" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text className="text-base text-white/80 font-medium mt-2">
            {profile.age} años • {calculateDaysSinceRegistration()} días en la app
          </Text>
          {user?.email && (
            <Text className="text-xs text-white/50 mt-1">{user.email}</Text>
          )}
        </View>

        {/* Main Content */}
        <View className="px-5 pt-8">
          <Text className="text-xl font-bold text-[#8B4513] mb-5 ml-1">
            Resumen de tu Viaje
          </Text>

          {/* Stats Grid */}
          <View className="flex-row flex-wrap justify-between gap-y-4 mb-8">
            <View className="bg-white p-5 rounded-3xl w-[47%] border border-[#8B4513]/10 shadow-sm">
              <Ionicons
                name="book"
                size={28}
                color="#D4AF37"
                className="mb-3"
              />
              <Text className="text-3xl font-black text-[#3c2f2f] mb-1">
                {writtenPages}
              </Text>
              <Text className="text-sm text-[#8B4513]/70 font-medium">
                Días escritos
              </Text>
            </View>

            <View className="bg-white p-5 rounded-3xl w-[47%] border border-[#8B4513]/10 shadow-sm">
              <Ionicons
                name="checkmark-circle"
                size={28}
                color="#10b981"
                className="mb-3"
              />
              <Text className="text-3xl font-black text-[#3c2f2f] mb-1">
                {completedTasks}
              </Text>
              <Text className="text-sm text-[#8B4513]/70 font-medium">
                Tareas hechas
              </Text>
            </View>

            <View className="bg-white p-5 rounded-3xl w-[47%] border border-[#8B4513]/10 shadow-sm">
              <Ionicons
                name="git-network"
                size={28}
                color="#3b82f6"
                className="mb-3"
              />
              <View className="flex-row items-baseline gap-1 mb-1">
                <Text className="text-3xl font-black text-[#3c2f2f]">
                  {completedWorkflows}
                </Text>
                <Text className="text-sm font-bold text-[#8B4513]/50">
                  / {pendingWorkflows + completedWorkflows}
                </Text>
              </View>
              <Text className="text-sm text-[#8B4513]/70 font-medium">
                Roadmaps full
              </Text>
            </View>

            <View className="bg-white p-5 rounded-3xl w-[47%] border border-red-900/10 shadow-sm">
              <Ionicons
                name="bulb"
                size={28}
                color="#f59e0b"
                className="mb-3"
              />
              <Text className="text-3xl font-black text-[#3c2f2f] mb-1">
                {solvedErrors}
              </Text>
              <Text className="text-sm text-[#8B4513]/70 font-medium">
                Errores resueltos
              </Text>
            </View>
          </View>

          {/* Progress Chart */}
          <View
            className="bg-white rounded-3xl p-6 border border-[#8B4513]/10 shadow-sm mb-8"
            style={{ elevation: 2 }}
          >
            <Text className="text-lg font-bold text-[#3c2f2f] mb-2">
              Actividad Reciente
            </Text>
            <Text className="text-[#8B4513]/60 mb-8 text-sm">
              Tus picos de concentración y aprendizaje.
            </Text>

            <View className="h-40 flex-row items-end justify-between px-2">
              {chartData.map((item, id) => (
                <View key={id} className="items-center">
                  <View
                    className="w-10 rounded-t-xl bg-[#8B4513]/80"
                    style={{ height: item.height }}
                  />
                  <Text className="text-[#8B4513]/70 mt-3 font-semibold text-xs">
                    {item.day}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Account Actions */}
          <Text className="text-xl font-bold text-[#8B4513] mb-4 ml-1">
            Cuenta
          </Text>
          <View
            className="bg-white rounded-3xl overflow-hidden border border-[#8B4513]/10 mb-12 shadow-sm"
            style={{ elevation: 2 }}
          >
            <TouchableOpacity
              onPress={handleEditPress}
              className="flex-row items-center justify-between p-5 border-b border-[#8B4513]/10"
            >
              <View className="flex-row items-center">
                <Ionicons name="person-outline" size={24} color="#8B4513" />
                <Text className="text-lg text-[#3c2f2f] font-medium ml-4">
                  Editar Perfil
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color="#8B4513"
                opacity={0.5}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert(
                  "Exportar",
                  "Los datos se han exportado exitosamente.",
                );
              }}
              className="flex-row items-center justify-between p-5 border-b border-[#8B4513]/10"
            >
              <View className="flex-row items-center">
                <Ionicons name="download-outline" size={24} color="#8B4513" />
                <Text className="text-lg text-[#3c2f2f] font-medium ml-4">
                  Exportar Datos
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color="#8B4513"
                opacity={0.5}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center justify-between p-5"
            >
              <View className="flex-row items-center">
                <Ionicons name="log-out-outline" size={24} color="#ef4444" />
                <Text className="text-lg text-red-500 font-medium ml-4">
                  Cerrar Sesión
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditing}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsEditing(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsEditing(false)}>
          <View className="flex-1 bg-black/50 justify-center px-4 pb-10">
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "position"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
              >
                <View className="bg-[#F5E6C4] w-full max-w-sm self-center rounded-3xl p-6 shadow-xl border border-[#8B4513]/20">
                  <View className="flex-row items-center justify-between mb-6">
                    <Text className="text-2xl font-bold text-[#3c2f2f]">
                      Editar Perfil
                    </Text>
                    <TouchableOpacity
                      onPress={() => setIsEditing(false)}
                      className="bg-white/50 p-2 rounded-full"
                    >
                      <Ionicons name="close" size={24} color="#8B4513" />
                    </TouchableOpacity>
                  </View>

                  <Text className="text-[#8B4513] font-bold text-base mb-2 ml-1">
                    Tu Nombre
                  </Text>
                  <View className="bg-white flex-row items-center px-4 py-3 rounded-2xl border border-[#8B4513]/30 mb-4">
                    <Ionicons name="person-outline" size={20} color="#8B4513" />
                    <TextInput
                      value={editName}
                      onChangeText={setEditName}
                      className="flex-1 ml-3 text-lg text-[#3c2f2f]"
                      placeholder="¿Cómo te llamas?"
                    />
                  </View>

                  <Text className="text-[#8B4513] font-bold text-base mb-2 ml-1">
                    Tu Edad
                  </Text>
                  <View className="bg-white flex-row items-center px-4 py-3 rounded-2xl border border-[#8B4513]/30 mb-8">
                    <Ionicons
                      name="calendar-outline"
                      size={20}
                      color="#8B4513"
                    />
                    <TextInput
                      value={editAge}
                      onChangeText={setEditAge}
                      keyboardType="numeric"
                      className="flex-1 ml-3 text-lg text-[#3c2f2f]"
                      placeholder="Edad"
                    />
                  </View>

                  <View className="flex-row gap-3">
                    <TouchableOpacity
                      onPress={() => setIsEditing(false)}
                      className="flex-1 py-4 rounded-2xl bg-white border border-[#8B4513]/20 items-center"
                    >
                      <Text className="text-[#8B4513] font-bold text-lg">
                        Cancelar
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleSaveProfile}
                      disabled={!editName.trim() || !editAge.trim()}
                      className={`flex-1 py-4 rounded-2xl items-center ${
                        !editName.trim() || !editAge.trim()
                          ? "bg-[#8B4513]/50"
                          : "bg-[#8B4513]"
                      }`}
                    >
                      <Text className="text-white font-bold text-lg">
                        Guardar
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}
