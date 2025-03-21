import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

const { width } = Dimensions.get("window");

const MoodTracker = () => {
  const [activeMood, setActiveMood] = useState(0);

  const moods = [
    {emoji: "😊", text: "Bien", color: "#4CAF50"},
    {emoji: "😐", text: "Neutral", color: "#FFC107"},
    {emoji: "😔", text: "Triste", color: "#5C6BC0"},
    {emoji: "😰", text: "Ansioso", color: "#FF7043"},
    {emoji: "😴", text: "Cansado", color: "#78909C"}
  ];

  return (
    <Animated.View 
      style={styles.moodTrackerContainer}
      entering={FadeIn.duration(400).delay(200)}
    >
      <Text style={styles.moodTrackerTitle}>¿Cómo te sientes hoy?</Text>
      <View style={styles.moodOptionsContainer}>
        {moods.map((mood, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.moodOption}
            onPress={() => setActiveMood(index)}
          >
            <View 
              style={[
                styles.moodCircle, 
                { 
                  backgroundColor: `${mood.color}20`,
                  borderWidth: activeMood === index ? 2 : 0,
                  borderColor: mood.color,
                }
              ]}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            </View>
            <Text 
              style={
                activeMood === index 
                  ? [styles.activeMoodOptionText, {color: mood.color}] 
                  : styles.moodOptionText
              }
            >
              {mood.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {activeMood !== null && (
        <View style={styles.moodFeedbackContainer}>
          <Text style={styles.moodFeedbackText}>
            {activeMood === 0 && "¡Genial! Aprovecha para hacer actividades que disfrutes."}
            {activeMood === 1 && "Está bien sentirse neutral. ¿Qué tal una meditación corta?"}
            {activeMood === 2 && "Lamento que te sientas triste. Las lecturas pueden ayudarte."}
            {activeMood === 3 && "La ansiedad puede disminuir con ejercicios de respiración."}
            {activeMood === 4 && "El descanso es importante. Prueba sonidos relajantes."}
          </Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  moodTrackerContainer: {
    marginHorizontal: 20,
    marginVertical: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  moodTrackerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 15,
  },
  moodOptionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  moodOption: {
    alignItems: "center",
    maxWidth: width / 6,
  },
  moodCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  moodEmoji: {
    fontSize: 24,
  },
  moodOptionText: {
    fontSize: 12,
    color: "#8F9BB3",
    textAlign: "center",
  },
  activeMoodOptionText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  moodFeedbackContainer: {
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  moodFeedbackText: {
    fontSize: 14,
    color: "#4D5A76",
    textAlign: "center",
    lineHeight: 20,
  }
});

export default MoodTracker;