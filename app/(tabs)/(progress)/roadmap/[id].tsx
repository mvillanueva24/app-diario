import { useThrottledNavigation } from "@/src/hooks/useThrottledNavigation";
import { RoadmapNode, useProgressStore } from "@/src/store/useProgressStore";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line } from "react-native-svg";

const { width, height } = Dimensions.get("window");
const SVG_SIZE = 2000; // Canvas infinito (aprox)
const CARD_WIDTH = width * 0.4;
const CARD_HEIGHT = 80;

export default function RoadmapDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const route = useRouter();

  const roadmaps = useProgressStore((state) => state.roadmaps);
  const currentRoadmap = roadmaps.find((r) => r.id === id);
  const nodes = currentRoadmap?.nodes || [];
  const throttle = useThrottledNavigation();

  // Reanimated Shared Values
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(-1000 + width / 2);
  const savedTranslateX = useSharedValue(-1000 + width / 2);
  const translateY = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 0.6) scale.value = withSpring(0.6);
      else if (scale.value > 2.5) scale.value = withSpring(2.5);
      savedScale.value = scale.value;
    });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      const limitMargin = 1200;
      if (translateX.value > limitMargin)
        translateX.value = withSpring(limitMargin);
      if (translateX.value < -limitMargin)
        translateX.value = withSpring(-limitMargin);
      if (translateY.value > limitMargin)
        translateY.value = withSpring(limitMargin);
      if (translateY.value < -limitMargin)
        translateY.value = withSpring(-limitMargin);

      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const composed = Gesture.Simultaneous(pinchGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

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
    if (!node.parentId) return;
    throttle(() =>
      route.push({
        pathname: "/roadmap-node-modal",
        params: { roadmapId: id, nodeId: node.id },
      }),
    );
  };

  const handleNodeLongPress = (node: RoadmapNode) => {
    throttle(() =>
      route.push({
        pathname: "/add-roadmap-node-modal",
        params: { roadmapId: id, parentNodeId: node.id },
      }),
    );
  };

  const renderLines = () => {
    return nodes.map((node) => {
      if (!node.parentId) return null;
      const parent = nodes.find((n) => n.id === node.parentId);
      if (!parent) return null;
      return (
        <Line
          key={`line-${parent.id}-${node.id}`}
          x1={parent.x}
          y1={parent.y}
          x2={node.x}
          y2={node.y}
          stroke="#8B4513"
          strokeWidth="3"
          strokeOpacity={node.completed ? 0.8 : 0.3}
          strokeDasharray="8,8"
        />
      );
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F5E6C4]" edges={["top", "bottom"]}>
      {/* Header Fijo */}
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

      <GestureHandlerRootView className="flex-1 overflow-hidden">
        <GestureDetector gesture={composed}>
          <Animated.View
            style={[
              { flex: 1, width: SVG_SIZE, height: SVG_SIZE },
              animatedStyle,
            ]}
          >
            {/* Capa Inferior (Líneas SVG) */}
            <View style={{ position: "absolute", top: 0, left: 0, zIndex: 0 }}>
              {nodes.length > 0 && (
                <Svg height={SVG_SIZE} width={SVG_SIZE}>
                  {renderLines()}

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

            {/* Capa Superior (Nodos Interactivos) */}
            {nodes.map((node) => (
              <TouchableOpacity
                key={`card-${node.id}`}
                onPress={() => handleNodePress(node)}
                onLongPress={() => handleNodeLongPress(node)}
                delayLongPress={300}
                className={`absolute p-3 rounded-2xl justify-center items-center border ${
                  node.completed
                    ? "bg-white border-[#8B4513]"
                    : "bg-white/90 border-[#8B4513]/40"
                }`}
                style={{
                  top: node.y - CARD_HEIGHT / 2,
                  left: node.x - CARD_WIDTH / 2,
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  zIndex: 10,
                  shadowColor: "#8B4513",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: node.completed ? 0.3 : 0.1,
                  shadowRadius: 6,
                  elevation: node.completed ? 5 : 2,
                }}
              >
                <Text
                  className={`font-bold text-center mb-1 ${node.completed ? "text-[#8B4513]" : "text-[#3c2f2f]"}`}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {node.title}
                </Text>
                <Text
                  className={`text-xs text-center ${node.completed ? "text-[#3c2f2f]/80" : "text-[#8B4513]/60"}`}
                  numberOfLines={2}
                >
                  {node.description}
                </Text>

                {node.completed && (
                  <View
                    className="absolute -top-3 -right-3 bg-white rounded-full"
                    style={{ elevation: 2 }}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#8B4513"
                    />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </SafeAreaView>
  );
}
