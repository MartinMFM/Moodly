import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";

interface ProgressTrackerProps {
  completedActivities: number;
  totalActivities?: number;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  completedActivities,
  totalActivities = 3,
}) => {
  const progress = Math.min(
    100,
    Math.round((completedActivities / totalActivities) * 100)
  );

  return (
    <Animated.View
      style={styles.progressTrackerContainer}
      entering={FadeIn.duration(400).delay(100)}
    >
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>Tu progreso diario</Text>
        <TouchableOpacity>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color="#8F9BB3"
          />
        </TouchableOpacity>
      </View>
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${progress}%` },
            progress >= 100 && styles.progressBarFillCompleted,
          ]}
        />
      </View>
      <View style={styles.progressStats}>
        <Text style={styles.progressStatsText}>
          {completedActivities} de {totalActivities} actividades completadas
        </Text>
        <Text
          style={[
            styles.progressPercentage,
            progress >= 100 && styles.progressPercentageCompleted,
          ]}
        >
          {progress}%
        </Text>
      </View>
      {progress >= 100 && (
        <Text style={styles.completionMessage}>
          ¡Objetivo diario cumplido! 🎉
        </Text>
      )}
      <TouchableOpacity style={styles.viewDetailsButton}>
        <Text style={styles.viewDetailsText}>Ver detalles</Text>
        <Ionicons name="chevron-forward" size={14} color="#6B8BFF" />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  progressTrackerContainer: {
    marginHorizontal: 20,
    marginVertical: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2E3A59",
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: "#E1E6EF",
    borderRadius: 3,
    marginBottom: 10,
  },
  progressBarFill: {
    height: 6,
    backgroundColor: "#6B8BFF",
    borderRadius: 3,
  },
  progressBarFillCompleted: {
    backgroundColor: "#4CAF50",
  },
  progressStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  progressStatsText: {
    fontSize: 12,
    color: "#8F9BB3",
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2E3A59",
  },
  progressPercentageCompleted: {
    color: "#4CAF50",
  },
  viewDetailsButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  viewDetailsText: {
    fontSize: 14,
    color: "#6B8BFF",
    marginRight: 2,
  },
  completionMessage: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
});

export default ProgressTracker;
