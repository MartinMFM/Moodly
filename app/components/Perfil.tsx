import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
  Alert,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { supabase } from "../utils/supabase";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { subirDatosBasicos } from "../utils/subirDatosSupabase";
import { useAvatarUpload } from "./perfil/hooks/useAvatarUpload";
import PremiumComparison from "./perfil/components/PremiumComparison";

// Definir interfaz para el perfil
interface ProfileData {
  id?: string;
  nombre?: string;
  email?: string;
  fecha_registro?: string;
  ultimo_acceso?: string;
  avatar_url?: string;
}

const Perfil = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activitiesCompleted: 0,
    streak: 0,
    minutesPracticed: 0,
    favoriteActivity: "Meditación",
  });
  const { uploadAvatar, isUploading: isAvatarUploading } = useAvatarUpload();
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Obtener el usuario autenticado
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          setUser(user);

          // Obtener el perfil del usuario desde la tabla `usuarios`
          const { data: profileData, error } = await supabase
            .from("usuarios")
            .select("*")
            .eq("id", user.id)
            .single();

          if (error) {
            console.error("Error fetching profile:", error.message);
          } else {
            setProfile(profileData);

            // Simulación de datos de estadísticas
            // En una app real, estos vendrían de la base de datos
            setStats({
              activitiesCompleted: 12,
              streak: 4,
              minutesPracticed: 85,
              favoriteActivity: "Meditación de atención plena",
            });
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro que deseas cerrar sesión?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Cerrar sesión",
        onPress: async () => {
          setLoading(true);
          const { error } = await supabase.auth.signOut();
          setLoading(false);
          if (!error) {
            router.push("/");
          } else {
            Alert.alert("Error", "No se pudo cerrar sesión correctamente");
          }
        },
        style: "destructive",
      },
    ]);
  };

  const handleEditProfile = async () => {
    if (!user?.id) return;

    try {
      const avatarUrl = await uploadAvatar(user.id);

      if (avatarUrl) {
        // Actualiza el estado local inmediatamente
        setProfile((prev) => ({
          ...prev,
          avatar_url: avatarUrl,
        }));

        Alert.alert("Éxito", "Avatar actualizado correctamente");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "No se pudo actualizar el avatar");
    }
  };

  const handleSettings = async () => {
    const exito = await subirDatosBasicos();
    alert(exito ? "Datos subidos!" : "Error al subir datos");
  };

  const renderMenuItem = (
    icon: string,
    title: string,
    onPress: () => void,
    iconType: "Ionicons" | "MaterialCommunity" = "Ionicons"
  ) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIconContainer}>
        {iconType === "Ionicons" ? (
          <Ionicons name={icon as any} size={22} color="#6B8BFF" />
        ) : (
          <MaterialCommunityIcons
            name={icon as any}
            size={22}
            color="#6B8BFF"
          />
        )}
      </View>
      <Text style={styles.menuItemText}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color="#C5CEE0" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B8BFF" />
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FB" />

      {/* Header con acciones */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi perfil</Text>
        <TouchableOpacity style={styles.headerButton} onPress={handleSettings}>
          <Ionicons name="settings-outline" size={24} color="#2E3A59" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Perfil superior con avatar */}
        <Animated.View
          style={styles.profileHeader}
          entering={FadeIn.duration(500)}
        >
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitial}>
                    {profile?.nombre?.charAt(0) ||
                      user?.email?.charAt(0).toUpperCase() ||
                      "?"}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.editAvatarButton}
                onPress={handleEditProfile}
              >
                <Ionicons name="camera" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>
                {profile?.nombre || "Usuario de Moodly"}
              </Text>
              <Text style={styles.profileEmail}>
                {profile?.email || user?.email}
              </Text>
              {/* Contenedor de botones */}
              <View style={styles.buttonsContainer}>
                <TouchableOpacity
                  style={styles.editProfileButton}
                  onPress={handleEditProfile}
                >
                  <Text style={styles.editProfileText}>Editar perfil</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.premiumButton}
                  onPress={() => setShowPremiumModal(true)}
                >
                  <Ionicons name="sparkles" size={16} color="#2E3A59" />
                  <Text style={styles.premiumButtonText}>Premium</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Tarjetas de estadísticas */}
        <Animated.View
          style={styles.statsContainer}
          entering={FadeInUp.delay(200).duration(500)}
        >
          <Text style={styles.sectionTitle}>Tu progreso</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statsCard}>
              <View
                style={[
                  styles.statsIconContainer,
                  { backgroundColor: "#E3F2FD" },
                ]}
              >
                <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
              </View>
              <Text style={styles.statsValue}>{stats.activitiesCompleted}</Text>
              <Text style={styles.statsLabel}>Actividades completadas</Text>
            </View>

            <View style={styles.statsCard}>
              <View
                style={[
                  styles.statsIconContainer,
                  { backgroundColor: "#E8F5E9" },
                ]}
              >
                <Ionicons name="flame" size={24} color="#4CAF50" />
              </View>
              <Text style={styles.statsValue}>{stats.streak}</Text>
              <Text style={styles.statsLabel}>Racha actual</Text>
            </View>

            <View style={styles.statsCard}>
              <View
                style={[
                  styles.statsIconContainer,
                  { backgroundColor: "#F3E5F5" },
                ]}
              >
                <Ionicons name="time" size={24} color="#9C27B0" />
              </View>
              <Text style={styles.statsValue}>{stats.minutesPracticed}</Text>
              <Text style={styles.statsLabel}>Minutos totales</Text>
            </View>

            <View style={styles.statsCard}>
              <View
                style={[
                  styles.statsIconContainer,
                  { backgroundColor: "#FFF3E0" },
                ]}
              >
                <Ionicons name="heart" size={24} color="#FF9800" />
              </View>
              <Text style={styles.statsValue}>
                <Ionicons name="star" size={16} color="#FFC107" />
              </Text>
              <Text style={styles.statsLabel}>Actividad favorita</Text>
            </View>
          </View>
        </Animated.View>

        {/* Menú de opciones */}
        <Animated.View
          style={styles.menuContainer}
          entering={FadeInUp.delay(300).duration(500)}
        >
          <Text style={styles.sectionTitle}>Configuración</Text>

          {renderMenuItem("notifications-outline", "Notificaciones", () =>
            Alert.alert("Notificaciones", "Configura tus notificaciones")
          )}

          {renderMenuItem("moon-outline", "Modo oscuro", () =>
            Alert.alert("Modo oscuro", "Cambia entre modo claro y oscuro")
          )}

          {renderMenuItem("lock-closed-outline", "Privacidad y seguridad", () =>
            Alert.alert("Privacidad", "Configura tus opciones de privacidad")
          )}

          {renderMenuItem("help-circle-outline", "Ayuda y soporte", () =>
            Alert.alert("Ayuda", "Contacta con nuestro equipo de soporte")
          )}

          {renderMenuItem(
            "information-circle-outline",
            "Acerca de Moodly",
            () => Alert.alert("Acerca de", "Versión 1.0.0\nDesarrollado con ♥")
          )}
        </Animated.View>

        {/* Botón para cerrar sesión */}
        <Animated.View
          style={styles.logoutContainer}
          entering={FadeInUp.delay(400).duration(500)}
        >
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
            <Text style={styles.logoutButtonText}>Cerrar sesión</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
      {/* Modal de comparación de planes */}
      {showPremiumModal && (
        <PremiumComparison onClose={() => setShowPremiumModal(false)} />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FB",
  },
  scrollContent: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2E3A59",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F7F9FC",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FB",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#8F9BB3",
  },
  profileHeader: {
    margin: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#6B8BFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: 32,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#6B8BFF",
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: "#8F9BB3",
    marginBottom: 12,
  },
  // editProfileButton: {
  //   backgroundColor: "#F0F4FF",
  //   paddingVertical: 8,
  //   paddingHorizontal: 16,
  //   borderRadius: 8,
  //   alignSelf: "flex-start",
  // },
  editProfileText: {
    color: "#6B8BFF",
    fontWeight: "600",
    fontSize: 14,
  },
  statsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statsCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statsIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statsValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2E3A59",
    marginBottom: 4,
  },
  statsLabel: {
    fontSize: 13,
    color: "#8F9BB3",
    textAlign: "center",
  },
  menuContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F4FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
    fontWeight: "500",
  },
  logoutContainer: {
    margin: 20,
    marginTop: 0,
    marginBottom: 40,
  },
  logoutButton: {
    backgroundColor: "#FF5C8A",
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FF5C8A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  buttonsContainer: {
    flexDirection: "row",
    marginTop: 12,
  },
  editProfileButton: {
    backgroundColor: "#F0F4FF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  premiumButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFD700",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  premiumButtonText: {
    color: "#2E3A59",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 6,
  },
});

export default Perfil;
