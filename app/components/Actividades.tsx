import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Image,
  StatusBar,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolate,
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";

const { width, height } = Dimensions.get("window");
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

// Datos de categorías (igual que antes)
const CATEGORIES = [
  {
    id: "1",
    title: "Meditaciones",
    icon: "🧘",
    tabIcon: "fitness-outline",
    color: "#A78BFA",
    activities: [
      {
        id: "101",
        title: "Meditación para reducir ansiedad",
        duration: "10 min",
        favorite: false,
        description:
          "Una meditación guiada para reducir la ansiedad y el estrés. Te guiará a través de ejercicios de respiración y visualización para calmar tu mente y relajar tu cuerpo.",
        image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3",
        progress: 0,
      },
      {
        id: "102",
        title: "Meditación de atención plena",
        duration: "15 min",
        favorite: false,
        description:
          "Practica la atención plena con esta meditación guiada que te ayudará a conectar con el momento presente y desarrollar mayor conciencia de tus pensamientos y emociones.",
        image: "https://images.unsplash.com/photo-1604431696980-94e85f602d9f?ixlib=rb-4.0.3",
        progress: 35,
      },
      {
        id: "103",
        title: "Meditación para conciliar el sueño",
        duration: "20 min",
        favorite: true,
        description:
          "Esta meditación te ayudará a relajarte profundamente y preparar tu mente y cuerpo para un sueño reparador. Ideal para practicar antes de dormir.",
        image: "https://images.unsplash.com/photo-1474418397713-7ede21d49118?ixlib=rb-4.0.3",
        progress: 75,
      },
      {
        id: "104",
        title: "Meditación de gratitud",
        duration: "8 min",
        favorite: false,
        description:
          "Cultiva un sentimiento de gratitud y apreciación por las cosas positivas en tu vida con esta breve pero poderosa práctica meditativa.",
        image: "https://images.unsplash.com/photo-1602192509154-0b900ee1f851?ixlib=rb-4.0.3",
        progress: 0,
      }
    ],
  },
  {
    id: "2",
    title: "Ejercicios",
    icon: "🏃",
    tabIcon: "body-outline",
    color: "#6B8BFF",
    activities: [
      {
        id: "201",
        title: "Respiración consciente",
        duration: "5 min",
        favorite: true,
        description:
          "Técnica de respiración que ayuda a reducir el estrés y aumentar la sensación de calma. Perfecta para momentos de tensión o para iniciar el día con claridad mental.",
        image: "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?ixlib=rb-4.0.3",
        progress: 50,
      },
      {
        id: "202",
        title: "Estiramientos antiestrés",
        duration: "12 min",
        favorite: false,
        description:
          "Serie de estiramientos suaves diseñados para liberar la tensión acumulada en el cuerpo y promover la relajación física y mental.",
        image: "https://images.unsplash.com/photo-1599447332412-6bc6830c815d?ixlib=rb-4.0.3",
        progress: 0,
      },
      {
        id: "203",
        title: "Yoga restaurativo",
        duration: "25 min",
        favorite: false,
        description:
          "Secuencia de yoga suave y reparadora que utiliza apoyos para mantener posturas cómodas por más tiempo, permitiendo una relajación profunda.",
        image: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?ixlib=rb-4.0.3",
        progress: 0,
      }
    ],
  },
  {
    id: "3",
    title: "Lecturas",
    icon: "📚",
    tabIcon: "book-outline",
    color: "#4CAF50",
    activities: [
      {
        id: "301",
        title: "Entendiendo la ansiedad",
        duration: "8 min lectura",
        favorite: false,
        description:
          "Artículo informativo sobre los mecanismos de la ansiedad, sus causas y estrategias efectivas para manejarla en el día a día.",
        image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?ixlib=rb-4.0.3",
        progress: 0,
      },
      {
        id: "302",
        title: "Hábitos para el bienestar",
        duration: "10 min lectura",
        favorite: true,
        description:
          "Guía práctica sobre pequeños hábitos diarios que pueden transformar tu bienestar mental y emocional a largo plazo.",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3",
        progress: 80,
      },
      {
        id: "303",
        title: "El poder de la autocompasión",
        duration: "12 min lectura",
        favorite: false,
        description:
          "Explora cómo cultivar una actitud amable hacia ti mismo puede ser transformador para tu salud mental y tus relaciones con los demás.",
        image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?ixlib=rb-4.0.3",
        progress: 25,
      }
    ],
  },
  {
    id: "4",
    title: "Sonidos",
    icon: "🎵",
    tabIcon: "musical-notes-outline",
    color: "#FF9800",
    activities: [
      {
        id: "401",
        title: "Lluvia relajante",
        duration: "30 min",
        favorite: false,
        description:
          "Sonido ambiental de lluvia suave ideal para relajarse, concentrarse en el trabajo o conciliar el sueño.",
        image: "https://images.unsplash.com/photo-1501691223387-dd0500403074?ixlib=rb-4.0.3",
        progress: 0,
      },
      {
        id: "402",
        title: "Música para meditación",
        duration: "45 min",
        favorite: true,
        description:
          "Composición musical diseñada específicamente para acompañar prácticas de meditación o para crear un ambiente tranquilo.",
        image: "https://images.unsplash.com/photo-1468164016595-6108e4c60c8b?ixlib=rb-4.0.3",
        progress: 15,
      },
      {
        id: "403",
        title: "Sonidos del bosque",
        duration: "60 min",
        favorite: false,
        description:
          "Inmersiva experiencia auditiva que recrea la tranquilidad de un bosque, con cantos de pájaros, crujidos de hojas y arroyos suaves.",
        image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3",
        progress: 0,
      },
      {
        id: "404",
        title: "Ondas del océano",
        duration: "50 min",
        favorite: false,
        description:
          "El rítmico sonido de las olas del mar, perfecto para la relajación profunda o como ruido blanco para dormir mejor.",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3",
        progress: 40,
      }
    ],
  }
];

// Componente de tarjeta de actividad mejorado
const ActivityCard = ({ activity, toggleFavorite, onPress, index }) => {
  return (
    <AnimatedTouchable 
      style={styles.activityCard} 
      onPress={onPress}
      entering={FadeIn.delay(index * 100)}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
        style={styles.cardGradient}
      >
        <View style={styles.cardImageContainer}>
          {activity.image ? (
            <Image 
              source={{ uri: activity.image }} 
              style={styles.activityImage} 
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.activityImage, {backgroundColor: '#E1E6EF'}]}>
              <Ionicons name="image-outline" size={24} color="#A0A0A0" />
            </View>
          )}
        </View>
        
        <View style={styles.activityContent}>
          <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
          <View style={styles.activityMetaRow}>
            <View style={styles.durationContainer}>
              <Ionicons name="time-outline" size={14} color="#8F9BB3" />
              <Text style={styles.activityDuration}>{activity.duration}</Text>
            </View>
            
            {activity.progress > 0 && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, {width: `${activity.progress}%`}]} />
                </View>
                <Text style={styles.progressText}>{activity.progress}%</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={() => toggleFavorite(activity.id)}
          style={styles.favoriteButton}
        >
          <Animated.View 
            style={activity.favorite ? styles.favoriteIconActive : styles.favoriteIcon}
          >
            <Ionicons
              name={activity.favorite ? "heart" : "heart-outline"}
              size={20}
              color={activity.favorite ? "#FFFFFF" : "#A0A0A0"}
            />
          </Animated.View>
        </TouchableOpacity>
      </LinearGradient>
    </AnimatedTouchable>
  );
};

// Componente de detalles de actividad
const ActivityDetails = ({ activity, onClose, currentCategory }) => {
  const scrollY = useSharedValue(0);
  const headerStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        scrollY.value,
        [0, 100],
        [1, 0.8],
        Extrapolate.CLAMP
      ),
    };
  });

  const imageOpacity = useAnimatedStyle(() => {
    return {
      opacity: interpolate(
        scrollY.value,
        [0, 100],
        [1, 0.7],
        Extrapolate.CLAMP
      ),
      transform: [{ scale: interpolate(scrollY.value, [0, 100], [1, 0.95]) }]
    };
  });

  return (
    <Animated.View 
      style={styles.detailsContainer}
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
    >
      <StatusBar barStyle="light-content" />
      
      <Animated.View style={[styles.detailsHeaderContainer, headerStyle]}>
        <TouchableOpacity style={styles.backButton} onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.detailsActionButton}>
          <Ionicons name="share-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        style={styles.detailsScrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) => {
          scrollY.value = event.nativeEvent.contentOffset.y;
        }}
      >
        <Animated.View style={[styles.detailsImageContainer, imageOpacity]}>
          {activity.image ? (
            <Image source={{ uri: activity.image }} style={styles.detailsImage} />
          ) : (
            <LinearGradient
              colors={[currentCategory.color, `${currentCategory.color}80`]}
              style={styles.detailsImagePlaceholder}
            >
              <Ionicons name={currentCategory.tabIcon} size={70} color="#FFFFFF" />
            </LinearGradient>
          )}

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.detailsGradientOverlay}
          />

          <View style={styles.detailsTitleContainer}>
            <Text style={styles.detailsTitle}>{activity.title}</Text>
            <View style={styles.detailsMetaContainer}>
              <View style={styles.detailsMeta}>
                <Ionicons name="time-outline" size={16} color="#FFFFFF" />
                <Text style={styles.detailsDuration}>{activity.duration}</Text>
              </View>

              <TouchableOpacity style={styles.favoriteButtonDetails}>
                <Ionicons 
                  name={activity.favorite ? "heart" : "heart-outline"} 
                  size={24} 
                  color={activity.favorite ? "#FF6B6B" : "#FFFFFF"} 
                />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        <View style={styles.detailsContentContainer}>
          <Text style={styles.detailsDescriptionTitle}>Descripción</Text>
          <Text style={styles.detailsDescription}>{activity.description}</Text>

          <View style={styles.actionButtonsContainer}>
            {currentCategory.id === "1" || currentCategory.id === "2" ? (
              <TouchableOpacity style={styles.primaryActionButton}>
                <LinearGradient 
                  colors={['#6B8BFF', '#A78BFA']} 
                  style={styles.gradientButton}
                  start={{x: 0, y: 0}} 
                  end={{x: 1, y: 0}}
                >
                  <Ionicons name="play" size={22} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Iniciar</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : currentCategory.id === "3" ? (
              <TouchableOpacity style={styles.primaryActionButton}>
                <LinearGradient 
                  colors={['#6B8BFF', '#A78BFA']} 
                  style={styles.gradientButton}
                  start={{x: 0, y: 0}} 
                  end={{x: 1, y: 0}}
                >
                  <Ionicons name="book-outline" size={22} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Leer artículo</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.primaryActionButton}>
                <LinearGradient 
                  colors={['#6B8BFF', '#A78BFA']} 
                  style={styles.gradientButton}
                  start={{x: 0, y: 0}} 
                  end={{x: 1, y: 0}}
                >
                  <Ionicons name="play" size={22} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Reproducir</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.secondaryActionButton}>
              <Ionicons name="download-outline" size={22} color="#6B8BFF" />
              <Text style={styles.secondaryButtonText}>Guardar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.recommendationsContainer}>
            <Text style={styles.recommendationsTitle}>Recomendado para ti</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recommendationsScroll}
            >
              {currentCategory.activities
                .filter(item => item.id !== activity.id)
                .slice(0, 3)
                .map((item, index) => (
                  <TouchableOpacity 
                    key={item.id} 
                    style={styles.recommendedItem}
                    onPress={() => {/* Manejar navegación a esta actividad */}}
                  >
                    {item.image ? (
                      <Image source={{ uri: item.image }} style={styles.recommendedImage} />
                    ) : (
                      <View style={[styles.recommendedImage, {backgroundColor: '#E1E6EF'}]}>
                        <Ionicons name="image-outline" size={20} color="#A0A0A0" />
                      </View>
                    )}
                    <Text style={styles.recommendedTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.recommendedDuration}>{item.duration}</Text>
                  </TouchableOpacity>
                ))
              }
            </ScrollView>
          </View>
        </View>
      </Animated.ScrollView>
    </Animated.View>
  );
};

// Componente de pestañas de categoría
const CategoryTab = ({ category, isActive, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.tabItem, isActive && styles.activeTabItem]}
      onPress={onPress}
    >
      <LinearGradient
        colors={isActive ? [`${category.color}30`, `${category.color}10`] : ['transparent', 'transparent']}
        style={styles.tabGradient}
      >
        <Ionicons
          name={category.tabIcon}
          size={20}
          color={isActive ? category.color : "#A0A0A0"}
          style={styles.tabIcon}
        />
        <Text
          style={[
            styles.tabText,
            isActive && { ...styles.activeTabText, color: category.color },
          ]}
        >
          {category.title}
        </Text>
      </LinearGradient>
      {isActive && (
        <View style={[styles.tabIndicator, { backgroundColor: category.color }]} />
      )}
    </TouchableOpacity>
  );
};

// Componente principal rediseñado
const Actividades = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState(CATEGORIES);
  const [activeCategory, setActiveCategory] = useState("1");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const searchHeight = useSharedValue(0);

  // Simular carga
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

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

  const searchAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: searchHeight.value,
      opacity: searchHeight.value > 0 ? 1 : 0,
    };
  });

  const toggleSearch = () => {
    if (showSearch) {
      searchHeight.value = withTiming(0);
      setShowSearch(false);
      setSearchQuery("");
    } else {
      setShowSearch(true);
      searchHeight.value = withTiming(60, {}, () => {
        // Asegúrate que el estado se actualice antes de intentar enfocar
        runOnJS(setSearchQuery)(""); // Reset limpio
      });
    }
  };

  const currentCategory = categories.find((cat) => cat.id === activeCategory);
  const filteredActivities = filterActivities();

  if (selectedActivity) {
    return (
      <ActivityDetails 
        activity={selectedActivity} 
        currentCategory={currentCategory}
        onClose={() => setSelectedActivity(null)} 
      />
    );
  }

// Modifica la estructura del componente de retorno para permitir un scrolling adecuado:
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <Animated.View style={styles.header}>
        <Text style={styles.headerTitle}>Moodly</Text>
        <Text style={styles.headerSubtitle}>Cuida tu bienestar emocional</Text>
        
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} onPress={toggleSearch}>
            <Ionicons name="search-outline" size={22} color="#2E3A59" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="notifications-outline" size={22} color="#2E3A59" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Buscador expandible */}
      <Animated.View style={[styles.searchContainerWrapper, searchAnimatedStyle]}>
        {showSearch && (
          <Animated.View 
            style={styles.searchContainer}
            entering={FadeIn.duration(300)}
          >
            <Ionicons name="search-outline" size={20} color="#A0A0A0" style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, {color: "#2E3A59"}]} // Asegúrate de que el color del texto sea visible
              placeholder={`Buscar en ${currentCategory.title.toLowerCase()}...`}
              value={searchQuery}
              onChangeText={(text) => setSearchQuery(text)}
              placeholderTextColor="#A0A0A0"
              autoFocus={showSearch} // Asegura que se enfoque cuando showSearch es true
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={20} color="#A0A0A0" />
              </TouchableOpacity>
            ) : null}
          </Animated.View>
        )}
      </Animated.View>

      {/* Tabs de categorías */}
      <View style={styles.tabBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.tabItem, activeCategory === category.id && styles.activeTabItem]}
              onPress={() => {
                setActiveCategory(category.id);
                setSearchQuery("");
              }}
            >
              <View
                style={[
                  styles.tabGradient,
                  activeCategory === category.id && { backgroundColor: `${category.color}20` }
                ]}
              >
                <Ionicons
                  name={category.tabIcon}
                  size={20}
                  color={activeCategory === category.id ? category.color : "#A0A0A0"}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    activeCategory === category.id && { 
                      ...styles.activeTabText, 
                      color: category.color 
                    },
                  ]}
                >
                  {category.title}
                </Text>
              </View>
              {activeCategory === category.id && (
                <View 
                  style={[
                    styles.tabIndicator, 
                    { backgroundColor: category.color }
                  ]} 
                />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Contenido principal con scroll */}
      {isLoading ? (
        <View style={styles.skeletonContainer}>
          {[1, 2, 3].map((item) => (
            <View key={item} style={styles.skeletonCard}>
              <View style={styles.skeletonImage} />
              <View style={styles.skeletonContent}>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonSubtitle} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Banner destacado */}
          <View style={styles.featuredContainer}>
            <View style={[
              styles.featuredGradient, 
              {backgroundColor: `${currentCategory.color}20`}
            ]}>
              <View style={styles.featuredContent}>
                <View style={styles.featuredTextContent}>
                  <Text style={styles.featuredTitle}>
                    {currentCategory.id === "1" ? "Mejora tu concentración" :
                    currentCategory.id === "2" ? "Reduce tu estrés" :
                    currentCategory.id === "3" ? "Aprende más sobre bienestar" : "Mejora tu ambiente"}
                  </Text>
                  <Text style={styles.featuredDescription}>
                    {currentCategory.activities.length} actividades para tu bienestar emocional
                  </Text>
                  <TouchableOpacity style={styles.featuredButton}>
                    <Text style={styles.featuredButtonText}>Explorar</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.featuredIconContainer}>
                  <Ionicons name={currentCategory.tabIcon} size={50} color={currentCategory.color} />
                </View>
              </View>
            </View>
          </View>

          {/* Nuevo componente de progreso diario */}
          <View style={styles.progressTrackerContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Tu progreso diario</Text>
              <Ionicons name="information-circle-outline" size={20} color="#8F9BB3" />
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, {width: "35%"}]} />
            </View>
            <View style={styles.progressStats}>
              <Text style={styles.progressStatsText}>1 de 3 actividades completadas</Text>
              <Text style={styles.progressPercentage}>35%</Text>
            </View>
          </View>

          {/* Nuevo componente de estado de ánimo */}
          <View style={styles.moodTrackerContainer}>
            <Text style={styles.moodTrackerTitle}>¿Cómo te sientes hoy?</Text>
            <View style={styles.moodOptionsContainer}>
              {[
                {emoji: "😊", text: "Bien", color: "#4CAF50"},
                {emoji: "😐", text: "Neutral", color: "#FFC107"},
                {emoji: "😔", text: "Triste", color: "#5C6BC0"},
                {emoji: "😰", text: "Ansioso", color: "#FF7043"},
                {emoji: "😴", text: "Cansado", color: "#78909C"}
              ].map((mood, index) => (
                <TouchableOpacity key={index} style={styles.moodOption}>
                  <View style={[styles.moodCircle, {backgroundColor: `${mood.color}20`}]}>
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  </View>
                  <Text style={index === 0 ? styles.activeMoodOptionText : styles.moodOptionText}>
                    {mood.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Lista de actividades */}
          <View style={styles.listHeaderContainer}>
            <Text style={styles.listHeaderTitle}>
              {searchQuery ? 'Resultados' : 'Actividades recomendadas'}
            </Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>Ver todas</Text>
              <Ionicons name="chevron-forward" size={16} color="#6B8BFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.contentContainer}>
            {filteredActivities.length > 0 ? (
              filteredActivities.map((activity, index) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  toggleFavorite={toggleFavorite}
                  onPress={() => handleActivityPress(activity)}
                  index={index}
                />
              ))
            ) : (
              <View style={styles.emptyStateContainer}>
                <View style={styles.emptyStateIllustration}>
                  <Ionicons name="search" size={40} color="#6B8BFF" />
                </View>
                <Text style={styles.emptyStateText}>
                  No se encontraron resultados
                </Text>
                <TouchableOpacity 
                  style={styles.resetSearchButton}
                  onPress={() => setSearchQuery("")}
                >
                  <Text style={styles.resetSearchText}>Limpiar búsqueda</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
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
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2E3A59",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#8F9BB3",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    position: "absolute",
    right: 20,
    top: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F7F9FC",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  searchContainerWrapper: {
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
    padding: 0, 
    height: 40,  
  },
  tabBar: {
    paddingTop: 15,
    paddingBottom: 5,
  },
  tabsContainer: {
    paddingHorizontal: 20,
  },
  tabItem: {
    marginRight: 10,
    position: "relative",
  },
  tabGradient: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {
    fontSize: 14,
    color: "#A0A0A0",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#6B8BFF",
    fontWeight: "600",
  },
  tabIndicator: {
    position: "absolute",
    bottom: -5,
    left: "50%",
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: -3,
    backgroundColor: "#6B8BFF",
  },
  featuredContainer: {
    margin: 20,
    borderRadius: 16,
    overflow: "hidden",
  },
  featuredGradient: {
    padding: 20,
  },
  featuredContent: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  featuredTextContent: {
    flex: 1,
    paddingRight: 20,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 8,
  },
  featuredDescription: {
    fontSize: 14,
    color: "#8F9BB3",
    marginBottom: 10,
  },
  featuredButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  featuredButtonText: {
    color: "#6B8BFF",
    fontSize: 14,
    fontWeight: "600",
  },
  featuredIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  listHeaderTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#2E3A59",
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    fontSize: 14,
    color: "#6B8BFF",
    marginRight: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  activityCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardGradient: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
  },
  cardImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 15,
  },
  activityImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  activityContent: {
    flex: 1,
    justifyContent: "center",
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E3A59",
    marginBottom: 6,
  },
  activityMetaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  durationContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  activityDuration: {
    fontSize: 14,
    color: "#8F9BB3",
    marginLeft: 4,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },
  progressBar: {
    width: 50,
    height: 4,
    backgroundColor: "#E1E6EF",
    borderRadius: 2,
    marginRight: 5,
  },
  progressFill: {
    height: 4,
    backgroundColor: "#6B8BFF",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: "#8F9BB3",
  },
  favoriteButton: {
    padding: 5,
    marginLeft: 10,
  },
  favoriteIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F0F4FF",
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteIconActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FF6B6B",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyStateIllustration: {
    width: 200,
    height: 200,
    backgroundColor: "#E1E6EF",
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyAnimation: {
    width: 200,
    height: 200,
  },
  emptyStateText: {
    marginTop: 10,
    fontSize: 16,
    color: "#8F9BB3",
    fontWeight: "500",
    textAlign: "center",
  },
  resetSearchButton: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#F0F4FF",
    borderRadius: 8,
  },
  resetSearchText: {
    color: "#6B8BFF",
    fontWeight: "500",
  },
  skeletonContainer: {
    paddingHorizontal: 20,
  },
  skeletonCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  skeletonImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: "#E1E6EF",
    marginRight: 15,
  },
  skeletonContent: {
    flex: 1,
    justifyContent: "center",
  },
  skeletonTitle: {
    height: 16,
    width: "80%",
    backgroundColor: "#E1E6EF",
    borderRadius: 4,
    marginBottom: 8,
  },
  skeletonSubtitle: {
    height: 12,
    width: "50%",
    backgroundColor: "#E1E6EF",
    borderRadius: 4,
  },
  // Nuevos estilos para la pantalla de detalles mejorada
  detailsContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  detailsHeaderContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 50,
    zIndex: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(10px)",
  },
  detailsActionButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(10px)",
  },
  detailsScrollView: {
    flex: 1,
  },
  detailsImageContainer: {
    height: height * 0.45,
    width: "100%",
    position: "relative",
  },
  detailsImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  detailsImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsGradientOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: height * 0.2,
    justifyContent: "flex-end",
    paddingBottom: 20,
  },
  detailsTitleContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  detailsTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    marginBottom: 8,
  },
  detailsMetaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailsMeta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  detailsDuration: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 6,
  },
  favoriteButtonDetails: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsContentContainer: {
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  detailsDescriptionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 10,
  },
  detailsDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: "#4D5A76",
    marginBottom: 24,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    marginBottom: 30,
  },
  primaryActionButton: {
    flex: 1,
    marginRight: 12,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  gradientButton: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  secondaryActionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#F0F4FF",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B8BFF",
    marginLeft: 6,
  },
  recommendationsContainer: {
    marginTop: 10,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 16,
  },
  recommendationsScroll: {
    paddingRight: 20,
  },
  recommendedItem: {
    width: width * 0.4,
    marginRight: 12,
  },
  recommendedImage: {
    width: "100%",
    height: width * 0.25,
    borderRadius: 12,
    marginBottom: 8,
  },
  recommendedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2E3A59",
    marginBottom: 4,
  },
  recommendedDuration: {
    fontSize: 12,
    color: "#8F9BB3",
  },
  // Nuevos estilos para animaciones y transiciones
  moodCardContainer: {
    marginTop: 20,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  moodTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 16,
  },
  moodCardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  moodCard: {
    width: (width - 50) / 2,
    height: 120,
    borderRadius: 16,
    padding: 16,
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 10,
  },
  moodEmojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  moodEmoji: {
    fontSize: 24,
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  // Nuevos estilos para los botones de acción flotantes
  floatingActionButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#6B8BFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  // Nuevo componente de progreso diario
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
  // Nuevos componentes de estado emocional
  moodTrackerContainer: {
    marginHorizontal: 20,
    marginVertical: 10,
  },
  moodTrackerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 15,
  },
  moodOptionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  moodOption: {
    alignItems: "center",
  },
  moodCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  moodOptionText: {
    fontSize: 12,
    color: "#8F9BB3",
  },
  activeMoodOptionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2E3A59",
  },
  // Personalización de fuentes y nuevos componentes de UI
  welcomeMessage: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2E3A59",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  dateContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  dateText: {
    fontSize: 14,
    color: "#8F9BB3",
  },
  quickAccessContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  quickAccessTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 12,
  },
  quickAccessButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickAccessButton: {
    width: (width - 60) / 3,
    height: 85,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  quickAccessIcon: {
    marginBottom: 8,
  },
  quickAccessText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#2E3A59",
    textAlign: "center",
  }
});

export default Actividades;