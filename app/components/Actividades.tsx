import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const CATEGORIES = [
  {
    id: "1",
    title: "Meditaciones",
    icon: "🧘",
    tabIcon: "fitness-outline",
    activities: [
      {
        id: "101",
        title: "Meditación para reducir ansiedad",
        duration: "10 min",
        favorite: false,
        description:
          "Una meditación guiada para reducir la ansiedad y el estrés.",
      },
      {
        id: "102",
        title: "Mindfulness para principiantes",
        duration: "5 min",
        favorite: false,
        description: "Introducción al mindfulness para calmar la mente.",
      },
      {
        id: "103",
        title: "Respiración profunda",
        duration: "8 min",
        favorite: false,
        description:
          "Técnica de respiración para relajar el cuerpo y la mente.",
      },
      {
        id: "104",
        title: "Meditación guiada para dormir",
        duration: "15 min",
        favorite: false,
        description: "Meditación para conciliar el sueño de manera profunda.",
      },
    ],
  },
  {
    id: "2",
    title: "Relajación",
    icon: "🎯",
    tabIcon: "body-outline",
    activities: [
      {
        id: "201",
        title: "Relajación muscular progresiva",
        duration: "15 min",
        favorite: false,
        description: "Técnica para relajar los músculos y reducir la tensión.",
      },
      {
        id: "202",
        title: "Técnica 4-7-8 para calmar la mente",
        duration: "3 min",
        favorite: false,
        description: "Método de respiración para calmar la mente rápidamente.",
      },
      {
        id: "203",
        title: "Visualización guiada",
        duration: "12 min",
        favorite: false,
        description: "Imagina un lugar tranquilo para relajarte.",
      },
      {
        id: "204",
        title: "Escaneo corporal para reducir tensión",
        duration: "10 min",
        favorite: false,
        description:
          "Enfócate en cada parte de tu cuerpo para liberar tensión.",
      },
    ],
  },
  {
    id: "3",
    title: "Artículos",
    icon: "📖",
    tabIcon: "book-outline",
    activities: [
      {
        id: "301",
        title: "Cómo manejar el estrés diario",
        duration: "5 min lectura",
        favorite: false,
        description:
          "Consejos prácticos para manejar el estrés en el día a día.",
      },
      {
        id: "302",
        title: "Rutinas saludables para la mente",
        duration: "7 min lectura",
        favorite: false,
        description: "Descubre hábitos que mejoran tu salud mental.",
      },
      {
        id: "303",
        title: "La ciencia detrás de la meditación",
        duration: "10 min lectura",
        favorite: false,
        description: "Explora los beneficios científicos de la meditación.",
      },
      {
        id: "304",
        title: "Hábitos para mejorar tu salud mental",
        duration: "8 min lectura",
        favorite: false,
        description: "Aprende hábitos que fortalecen tu bienestar emocional.",
      },
    ],
  },
  {
    id: "4",
    title: "Sonidos",
    icon: "🎵",
    tabIcon: "musical-notes-outline",
    activities: [
      {
        id: "401",
        title: "Lluvia suave",
        duration: "30 min",
        favorite: false,
        description: "Sonidos de lluvia relajante para concentrarte o dormir.",
      },
      {
        id: "402",
        title: "Océano tranquilo",
        duration: "45 min",
        favorite: false,
        description: "El sonido del mar para relajarte profundamente.",
      },
      {
        id: "403",
        title: "Bosque al amanecer",
        duration: "60 min",
        favorite: false,
        description: "Sonidos de la naturaleza para reconectar contigo mismo.",
      },
      {
        id: "404",
        title: "Melodía para concentración",
        duration: "50 min",
        favorite: false,
        description: "Música instrumental para mejorar tu enfoque.",
      },
    ],
  },
];

const ActivityCard = ({ activity, toggleFavorite, onPress }) => {
  return (
    <TouchableOpacity style={styles.activityCard} onPress={onPress}>
      <View style={styles.activityContent}>
        <Text style={styles.activityTitle}>{activity.title}</Text>
        <Text style={styles.activityDuration}>{activity.duration}</Text>
      </View>
      <TouchableOpacity
        onPress={() => toggleFavorite(activity.id)}
        style={styles.favoriteButton}
      >
        <Ionicons
          name={activity.favorite ? "heart" : "heart-outline"}
          size={24}
          color={activity.favorite ? "#FF6B6B" : "#A0A0A0"}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const Actividades = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState(CATEGORIES);
  const [activeCategory, setActiveCategory] = useState("1");
  const [selectedActivity, setSelectedActivity] = useState(null);

  const toggleFavorite = (activityId) => {
    const updatedCategories = categories.map((category) => {
      const updatedActivities = category.activities.map((activity) => {
        if (activity.id === activityId) {
          return { ...activity, favorite: !activity.favorite };
        }
        return activity;
      });
      return { ...category, activities: updatedActivities };
    });
    setCategories(updatedCategories);
  };

  const handleActivityPress = (activity) => {
    setSelectedActivity(activity);
  };

  const filterActivities = () => {
    const currentCategory = categories.find((cat) => cat.id === activeCategory);

    if (!searchQuery) return currentCategory.activities;

    return currentCategory.activities.filter((activity) =>
      activity.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const currentCategory = categories.find((cat) => cat.id === activeCategory);
  const filteredActivities = filterActivities();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Actividades para tu bienestar</Text>
      </View>

      {/* Tab Bar superior */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.tabItem,
                activeCategory === category.id && styles.activeTabItem,
              ]}
              onPress={() => {
                setActiveCategory(category.id);
                setSearchQuery("");
                setSelectedActivity(null); // Limpiar la actividad seleccionada al cambiar de categoría
              }}
            >
              <View style={styles.tabContent}>
                <Ionicons
                  name={category.tabIcon}
                  size={20}
                  color={activeCategory === category.id ? "#6B8BFF" : "#A0A0A0"}
                />
                <Text
                  style={[
                    styles.tabText,
                    activeCategory === category.id && styles.activeTabText,
                  ]}
                >
                  {category.title}
                </Text>
              </View>
              {activeCategory === category.id && (
                <View style={styles.tabIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#A0A0A0"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder={`Buscar en ${currentCategory.title.toLowerCase()}...`}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#A0A0A0"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color="#A0A0A0" />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.categoryHeader}>
        <Text style={styles.categoryIcon}>{currentCategory.icon}</Text>
        <Text style={styles.categoryTitle}>{currentCategory.title}</Text>
      </View>

      {selectedActivity ? (
        <View style={styles.detailsContainer}>
          <Text style={styles.detailsTitle}>{selectedActivity.title}</Text>
          <Text style={styles.detailsDuration}>
            {selectedActivity.duration}
          </Text>
          <Text style={styles.detailsDescription}>
            {selectedActivity.description}
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedActivity(null)}
          >
            <Ionicons name="arrow-back" size={24} color="#6B8BFF" />
            <Text style={styles.backButtonText}>Volver a las actividades</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                toggleFavorite={toggleFavorite}
                onPress={() => handleActivityPress(activity)}
              />
            ))
          ) : (
            <View style={styles.emptyStateContainer}>
              <Ionicons name="search-outline" size={50} color="#A0A0A0" />
              <Text style={styles.emptyStateText}>
                No se encontraron actividades
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FB",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2E3A59",
    textAlign: "center",
  },
  tabBar: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  tabsContainer: {
    paddingHorizontal: 10,
  },
  tabItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginRight: 5,
    position: "relative",
  },
  tabContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontSize: 14,
    marginLeft: 5,
    color: "#A0A0A0",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#6B8BFF",
  },
  activeTabItem: {
    backgroundColor: "#F0F4FF",
    borderRadius: 8,
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "#6B8BFF",
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginTop: 15,
    marginHorizontal: 20,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#2E3A59",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  activityCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2E3A59",
    marginBottom: 4,
  },
  activityDuration: {
    fontSize: 14,
    color: "#8F9BB3",
  },
  favoriteButton: {
    padding: 5,
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyStateText: {
    marginTop: 15,
    fontSize: 16,
    color: "#A0A0A0",
  },
  detailsContainer: {
    flex: 1,
    padding: 20,
  },
  detailsTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2E3A59",
    marginBottom: 10,
  },
  detailsDuration: {
    fontSize: 18,
    color: "#8F9BB3",
    marginBottom: 20,
  },
  detailsDescription: {
    fontSize: 16,
    color: "#2E3A59",
    lineHeight: 24,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "#6B8BFF",
    marginLeft: 10,
  },
});

export default Actividades;
