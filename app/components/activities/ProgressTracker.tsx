import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";

const ProgressTracker = () => {
  // En una app real, estos valores vendrían de un estado global o una API
  const progress = 35;
  const completedActivities = 1;
  const totalActivities = 3;

  return (
    <Animated.View 
      style={styles.progressTrackerContainer}
      entering={FadeIn.duration(400).delay(100)}
    >
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>Tu progreso diario</Text>
        <TouchableOpacity>
          <Ionicons name="information-circle-outline" size={20} color="#8F9BB3" />
        </TouchableOpacity>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarFill, {width: `${progress}%`}]} />
      </View>
      <View style={styles.progressStats}>
        <Text style={styles.progressStatsText}>
          {completedActivities} de {totalActivities} actividades completadas
        </Text>
        <Text style={styles.progressPercentage}>{progress}%</Text>
      </View>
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
  }
});

export default ProgressTracker;