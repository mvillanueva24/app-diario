import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line } from "react-native-svg";
import { RoadmapNode, useProgressStore } from "../../../store/useProgressStore";

const { width } = Dimensions.get("window");
const SVG_HEIGHT = 800;
const CARD_WIDTH = width * 0.4;
const CARD_HEIGHT = 80;

export default function RoadmapDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const route = useRouter();

  // Extract roadmap from the global store
  const roadmaps = useProgressStore((state) => state.roadmaps);
  const toggleNodeInRoadmap = useProgressStore(
    (state) => state.toggleNodeInRoadmap,
  );

  const currentRoadmap = roadmaps.find((r) => r.id === id);
  const nodes = currentRoadmap?.nodes || [];

  if (!currentRoadmap) {
    return (
      <SafeAreaView className="flex-1 bg-[#F5E6C4] items-center justify-center">
        <Text className="text-xl text-[#8B4513]">Roadmap no encontrado</Text>
        <TouchableOpacity
          onPress={() => route.back()}
          className="mt-4 p-3 px-6 bg-[#8B4513]/10 rounded-xl"
        >
          <Text className="text-[#8B4513] font-bold">Volver</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleNodePress = (node: RoadmapNode) => {
    // Navigate to the checklist modal for this specific node
    route.push({
      pathname: "/roadmap-node-modal",
      params: {
        roadmapId: id,
        nodeId: node.id,
      },
    });
  };

  // Helper render lines
  const renderLine = (n1: number, n2: number) => {
    const start = nodes[n1];
    const end = nodes[n2];
    if (!start || !end) return null;

    return (
      <Line
        key={`line-${start.id}-${end.id}`}
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="#8B4513"
        strokeWidth="3"
        strokeOpacity={end.completed ? 0.8 : 0.3}
        strokeDasharray={end.completed ? "none" : "8,8"}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-[#8B4513]/20 bg-[#F5E6C4] z-10">
        <TouchableOpacity
          onPress={() => route.back()}
          className="p-2 -ml-2 rounded-full"
        >
          <Ionicons name="arrow-back" size={28} color="#8B4513" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-[#8B4513] ml-2">
          {currentRoadmap.name}
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="relative w-full" style={{ height: SVG_HEIGHT }}>
          {/* Capa inferior: Líneas conectoras SVG */}
          <View style={{ position: "absolute", top: 0, left: 0, zIndex: 0 }}>
            {nodes.length > 0 && (
              <Svg height={SVG_HEIGHT} width={width}>
                {renderLine(0, 1)}
                {renderLine(0, 2)}

                {/* Puntos de anclaje */}
                {nodes.map((node) => (
                  <Circle
                    key={`circle-${node.id}`}
                    cx={node.x}
                    cy={node.y}
                    r="16"
                    fill={node.completed ? "#8B4513" : "#F5E6C4"}
                    stroke="#8B4513"
                    strokeWidth="4"
                  />
                ))}
              </Svg>
            )}
          </View>

          {/* Capa superior: Nodos interactivos */}
          {nodes.map((node) => (
            <TouchableOpacity
              key={`card-${node.id}`}
              onPress={() => handleNodePress(node)}
              className={`absolute p-3 rounded-2xl justify-center items-center border ${
                node.completed
                  ? "bg-white border-[#8B4513]" // Se eliminó el shadow-md
                  : "bg-white/80 border-[#8B4513]/30"
              }`}
              style={{
                top: node.y - CARD_HEIGHT / 2,
                left: node.x - CARD_WIDTH / 2,
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                zIndex: 10,
                shadowColor: "#8B4513",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: node.completed ? 0.2 : 0,
                shadowRadius: 6,
                elevation: node.completed ? 4 : 0,
              }}
            >
              <Text
                className={`font-bold text-center mb-1 ${
                  node.completed ? "text-[#8B4513]" : "text-[#3c2f2f]"
                }`}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {node.title}
              </Text>
              <Text
                className={`text-xs text-center ${
                  node.completed ? "text-[#3c2f2f]/80" : "text-[#8B4513]/60"
                }`}
                numberOfLines={2}
              >
                {node.description}
              </Text>

              {node.completed && (
                <View
                  className="absolute -top-3 -right-3 bg-white rounded-full" // Se eliminó el shadow-sm
                  style={{ elevation: 2 }}
                >
                  <Ionicons name="checkmark-circle" size={24} color="#8B4513" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
