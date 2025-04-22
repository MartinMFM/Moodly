import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Image,
  FlatList,
  Modal,
  StatusBar,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useCommunity } from "./comunidad/hooks/useCommunity";

const { width } = Dimensions.get("window");

const Comunidad = ({ user }) => {
  console.log("User object:", user);
  // Estados
  const [activeTab, setActiveTab] = useState("posts");
  const [showComments, setShowComments] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showAddFriendsModal, setShowAddFriendsModal] = useState(false);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newPostText, setNewPostText] = useState("");
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [postComments, setPostComments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [commentCounts, setCommentCounts] = useState({});
  
  // Hook para manejar la comunidad
  const {
    posts,
    loading,
    error,
    addPost,
    addComment,
    likePost,
    fetchPosts,
    fetchComments,
    fetchCommentCounts,
  } = useCommunity();
  
  // Función para obtener el avatar del usuario
  const getUserAvatar = useCallback(() => {
    // Verifica si el usuario actual tiene posts con avatar
    const userPost = posts?.find(
      (post) => post.user_id === user.id && post.user?.avatar_url
    );

    // Si se encuentra un post con avatar, úsalo
    if (userPost && userPost.user.avatar_url) {
      return userPost.user.avatar_url;
    }

    // Si no se encuentra, usa el avatar predeterminado
    return "https://i.imgur.com/mCHMpLT.png";
  }, [posts]);

  // Cargar posts al montar el componente y al refrescar
  const loadPosts = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchPosts();
    } finally {
      setRefreshing(false);
    }
  }, [fetchPosts]);

  // Cargar comentarios de un post específico
  const loadPostComments = useCallback(
    async (postId) => {
      try {
        const comments = await fetchComments(postId);
        setPostComments(comments);
      } catch (err) {
        Alert.alert("Error", "No se pudieron cargar los comentarios");
      }
    },
    [fetchComments]
  );

  // Efectos
  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      loadPostComments(selectedPost.id);
    }
  }, [selectedPost]);

  useEffect(() => {
    const loadCommentCounts = async () => {
      if (posts && posts.length > 0) {
        const counts = await fetchCommentCounts();
        setCommentCounts(counts);
      }
    };

    loadCommentCounts();
  }, [posts]);

  // Funciones de interacción
  const handleCreatePost = async () => {
    if (!newPostText.trim()) return;

    try {
      await addPost(newPostText, user.id);
      setShowNewPostModal(false);
      setNewPostText("");
      await loadPosts();
    } catch (error) {
      Alert.alert("Error", "No se pudo crear la publicación");
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedPost) return;

    try {
      await addComment(selectedPost.id, newComment, user.id);
      setNewComment("");
      await loadPostComments(selectedPost.id);
    } catch (error) {
      Alert.alert("Error", "No se pudo agregar el comentario");
    }
  };

  const handleLikePost = async (postId) => {
    try {
      await likePost(postId, user.id);
      await loadPosts();
    } catch (error) {
      Alert.alert("Error", "No se pudo dar like al post");
    }
  };

  const handleCreateGroup = () => {
    if (!groupName || selectedUsers.length < 2) {
      Alert.alert(
        "Datos incompletos",
        "Debes ingresar un nombre y seleccionar al menos 2 miembros"
      );
      return;
    }

    Alert.alert(
      "Grupo creado",
      `"${groupName}" creado con ${selectedUsers.length} miembros`
    );

    setShowNewGroupModal(false);
    setGroupName("");
    setSelectedUsers([]);
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  // Componentes de renderizado
  const renderPost = useCallback(
    ({ item, index }) => (
      <Animated.View 
        style={styles.postCard} 
        entering={FadeInDown.duration(400).delay(index * 100)}
      >
        <View style={styles.postHeader}>
          <Image
            source={{
              uri: item.user?.avatar_url || "https://i.imgur.com/mCHMpLT.png",
            }}
            style={styles.avatar}
          />
          <View style={styles.postUserInfo}>
            <Text style={styles.userName}>
              {item.user?.nombre || "Usuario"}
            </Text>
            <View style={styles.moodTimeContainer}>
              <Ionicons name="time-outline" size={14} color="#8F9BB3" />
              <Text style={styles.postTime}>
                {new Date(item.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.postContent}>{item.content}</Text>

        <View style={styles.postActions}>
          <TouchableOpacity
            style={styles.actionButton}
            activeOpacity={0.7}
            onPress={() => handleLikePost(item.id)}
          >
            <Ionicons
              name={item.likes?.includes(user.id) ? "heart" : "heart-outline"}
              size={20}
              color={item.likes?.includes(user.id) ? "#FF3B30" : "#8F9BB3"}
            />
            <Text style={styles.actionText}>{item.likes?.length || 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setSelectedPost(item);
              setShowComments(true);
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-outline" size={20} color="#8F9BB3" />
            <Text style={styles.actionText}>{commentCounts[item.id] || 0}</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    ),
    [user.id, commentCounts]
  );

  const renderComment = useCallback(
    ({ item, index }) => (
      <Animated.View 
        style={styles.commentCard}
        entering={FadeIn.duration(300).delay(index * 50)}
      >
        <Image
          source={{
            uri: item.user?.avatar_url || "https://i.imgur.com/mCHMpLT.png",
          }}
          style={styles.smallAvatar}
        />
        <View style={styles.commentContent}>
          <Text style={styles.commentName}>
            {item.user?.nombre || "Usuario"}
          </Text>
          <Text style={styles.commentText}>{item.content}</Text>
          <View style={styles.commentFooter}>
            <Text style={styles.commentTime}>
              {new Date(item.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>
      </Animated.View>
    ),
    []
  );

  const renderUserItem = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={styles.userItem}
        onPress={() => toggleUserSelection(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.userAvatarContainer}>
          <Image
            source={{
              uri: item.avatar_url || "https://i.imgur.com/mCHMpLT.png",
            }}
            style={styles.smallAvatar}
          />
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.nombre}</Text>
          <Text style={styles.mutualFriends}>{item.email}</Text>
        </View>

        {selectedUsers.includes(item.id) ? (
          <Ionicons name="checkbox" size={24} color="#6B8BFF" />
        ) : (
          <Ionicons name="square-outline" size={24} color="#E4E9F2" />
        )}
      </TouchableOpacity>
    ),
    [selectedUsers]
  );

  // Render principal
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Comunidad</Text>
        <Text style={styles.headerSubtitle}>Conecta con otros</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} activeOpacity={0.7}>
            <Ionicons name="search-outline" size={22} color="#2E3A59" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowAddFriendsModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="person-add-outline" size={22} color="#2E3A59" />
          </TouchableOpacity>
        </View>
      </View>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "posts" && styles.activeTab]}
          onPress={() => setActiveTab("posts")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "posts" && styles.activeTabText,
            ]}
          >
            Publicaciones
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === "chats" && styles.activeTab]}
          onPress={() => setActiveTab("chats")}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "chats" && styles.activeTabText,
            ]}
          >
            Mensajes
          </Text>
        </TouchableOpacity>
      </View>
      {/* Contenido principal */}
      {activeTab === "posts" ? (
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={loadPosts}
              colors={["#6B8BFF"]}
              tintColor="#6B8BFF"
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          {/* Crear nuevo post */}
          <TouchableOpacity
            style={styles.createPostButton}
            onPress={() => setShowNewPostModal(true)}
            activeOpacity={0.7}
          >
            <Image
              source={{
                uri: getUserAvatar(),
              }}
              style={styles.smallAvatar}
            />
            <Text style={styles.createPostText}>¿Cómo te sientes hoy?</Text>
          </TouchableOpacity>

          {/* Lista de posts */}
          {loading && posts.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6B8BFF" />
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>
                Error al cargar publicaciones
              </Text>
              <TouchableOpacity onPress={loadPosts}>
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          ) : posts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No hay publicaciones aún</Text>
              <Text style={styles.emptySubtext}>
                Sé el primero en compartir algo con la comunidad
              </Text>
            </View>
          ) : (
            <FlatList
              data={posts}
              renderItem={renderPost}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          )}
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          {/* Botón crear grupo */}
          <TouchableOpacity
            style={styles.groupButton}
            onPress={() => setShowNewGroupModal(true)}
            activeOpacity={0.7}
          >
            <View style={styles.groupIcon}>
              <Ionicons name="people-outline" size={24} color="#6B8BFF" />
            </View>
            <Text style={styles.groupButtonText}>Crear nuevo grupo</Text>
          </TouchableOpacity>

          {/* Mensaje de que la funcionalidad de mensajes está en desarrollo */}
          <View style={styles.developmentContainer}>
            <Ionicons name="construct-outline" size={50} color="#8F9BB3" />
            <Text style={styles.developmentText}>
              Funcionalidad de mensajes en desarrollo
            </Text>
          </View>
        </ScrollView>
      )}
      {/* Modal de comentarios */}
      <Modal
        visible={showComments}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowComments(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalOverlay}
          >
            <View style={styles.commentsModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Comentarios</Text>
                <TouchableOpacity
                  onPress={() => setShowComments(false)}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#8F9BB3" />
                </TouchableOpacity>
              </View>

              <FlatList
                data={postComments}
                renderItem={renderComment}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.commentsList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <Text style={styles.noCommentsText}>
                    No hay comentarios aún
                  </Text>
                }
              />

              <View style={styles.commentInputContainer}>
                <Image
                  source={{
                    uri: user.avatar_url || "https://i.imgur.com/mCHMpLT.png",
                  }}
                  style={styles.smallAvatar}
                />
                <TextInput
                  style={styles.commentInput}
                  placeholder="Escribe un comentario..."
                  placeholderTextColor="#A0A0A0"
                  value={newComment}
                  onChangeText={setNewComment}
                  multiline
                  returnKeyType="send"
                  onSubmitEditing={handleAddComment}
                />
                <TouchableOpacity
                  onPress={handleAddComment}
                  disabled={!newComment.trim()}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="send"
                    size={24}
                    color={newComment.trim() ? "#6B8BFF" : "#C5CEE0"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
      {/* Modal para nuevo grupo */}
      <Modal
        visible={showNewGroupModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNewGroupModal(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalOverlay}
          >
            <View style={styles.groupModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Crear grupo</Text>
                <TouchableOpacity
                  onPress={() => setShowNewGroupModal(false)}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#8F9BB3" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.groupNameInput}
                placeholder="Nombre del grupo"
                placeholderTextColor="#A0A0A0"
                value={groupName}
                onChangeText={setGroupName}
                returnKeyType="next"
              />

              <Text style={styles.sectionTitle}>
                Seleccionar miembros ({selectedUsers.length})
              </Text>

              <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#A0A0A0" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar usuarios..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholderTextColor="#A0A0A0"
                />
              </View>

              <FlatList
                data={[]} // Aquí deberías cargar la lista de usuarios disponibles
                renderItem={renderUserItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.groupUsersList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="people" size={40} color="#DFE3EB" />
                    <Text style={styles.emptyListText}>
                      No hay usuarios disponibles
                    </Text>
                  </View>
                }
              />

              <TouchableOpacity
                style={[
                  styles.createGroupButton,
                  (!groupName || selectedUsers.length < 2) &&
                    styles.disabledButton,
                ]}
                onPress={handleCreateGroup}
                disabled={!groupName || selectedUsers.length < 2}
                activeOpacity={0.7}
              >
                <Text style={styles.createGroupButtonText}>
                  {selectedUsers.length < 2
                    ? "Selecciona 2 o más"
                    : "Crear grupo"}
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
      {/* Modal para añadir amigos */}
      <Modal
        visible={showAddFriendsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddFriendsModal(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalOverlay}
          >
            <View style={styles.usersModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Añadir amigos</Text>
                <TouchableOpacity
                  onPress={() => setShowAddFriendsModal(false)}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#8F9BB3" />
                </TouchableOpacity>
              </View>

              {/* Buscador */}
              <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#A0A0A0" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar personas..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholderTextColor="#A0A0A0"
                />
              </View>

              {/* Mensaje de que la funcionalidad está en desarrollo */}
              <View style={styles.developmentContainer}>
                <Ionicons name="construct-outline" size={50} color="#8F9BB3" />
                <Text style={styles.developmentText}>
                  Funcionalidad de amigos en desarrollo
                </Text>
              </View>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
      {/* Modal para nuevo post */}
      <Modal
        visible={showNewPostModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNewPostModal(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalOverlay}
          >
            <View style={styles.postModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nueva publicación</Text>
                <TouchableOpacity
                  onPress={() => setShowNewPostModal(false)}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#8F9BB3" />
                </TouchableOpacity>
              </View>

              <View style={styles.postInputContainer}>
                <Image
                  source={{
                    uri: user.avatar_url || "https://i.imgur.com/mCHMpLT.png",
                  }}
                  style={styles.smallAvatar}
                />
                <TextInput
                  style={styles.postInput}
                  placeholder="¿Qué quieres compartir con la comunidad?"
                  placeholderTextColor="#A0A0A0"
                  value={newPostText}
                  onChangeText={setNewPostText}
                  multiline
                  autoFocus
                />
              </View>

              <View style={styles.postOptions}>
                <TouchableOpacity style={styles.postOption} activeOpacity={0.7}>
                  <Ionicons name="image-outline" size={24} color="#6B8BFF" />
                  <Text style={styles.postOptionText}>Foto</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postOption} activeOpacity={0.7}>
                  <Ionicons name="happy-outline" size={24} color="#6B8BFF" />
                  <Text style={styles.postOptionText}>Estado</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.postButton,
                  !newPostText.trim() && styles.disabledButton,
                ]}
                onPress={handleCreatePost}
                disabled={!newPostText.trim()}
                activeOpacity={0.7}
              >
                <Text style={styles.postButtonText}>Publicar</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

// Estilos mejorados con principios UX/UI
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FB",
  },
  header: {
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 5,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1A2138",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#8F9BB3",
    marginTop: 4,
    letterSpacing: -0.2,
  },
  headerActions: {
    flexDirection: "row",
    position: "absolute",
    right: 20,
    top: 20,
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F7F9FC",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 10,
    borderRadius: 16,
    padding: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    padding: 14,
    alignItems: "center",
    borderRadius: 12,
    position: "relative",
  },
  activeTab: {
    backgroundColor: "#EEF2FF",
  },
  tabText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#8F9BB3",
  },
  activeTabText: {
    color: "#6B8BFF",
    fontWeight: "600",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 20,
  },
  createPostButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 18,
    margin: 16,
    borderRadius: 16,
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F4F8",
  },
  createPostText: {
    marginLeft: 14,
    color: "#8F9BB3",
    fontSize: 16,
    letterSpacing: -0.2,
  },
  postCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F4F8",
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 14,
    borderWidth: 2,
    borderColor: "#F3F6FF",
  },
  smallAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: "#F3F6FF",
  },
  postUserInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E3A59",
    letterSpacing: -0.3,
  },
  moodTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  postTime: {
    fontSize: 12,
    color: "#8F9BB3",
    marginLeft: 6,
  },
  postContent: {
    fontSize: 16,
    color: "#2E3A59",
    lineHeight: 24,
    marginBottom: 18,
    letterSpacing: -0.2,
  },
  postActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 24,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#F8F9FB",
  },
  actionText: {
    fontSize: 14,
    color: "#8F9BB3",
    marginLeft: 4,
    fontWeight: "500",
  },
  groupButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 18,
    margin: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F1F4F8",
  },
  groupIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  groupButtonText: {
    color: "#2E3A59",
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: -0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  commentsModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "85%",
    width: "100%",
  },
  usersModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "85%",
    width: "100%",
  },
  groupModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "85%",
    width: "100%",
  },
  postModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: "60%",
    width: "100%",
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F4F8",
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1A2138",
    letterSpacing: -0.5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F7F9FC",
    alignItems: "center",
    justifyContent: "center",
  },
  commentsList: {
    paddingBottom: 16,
  },
  commentCard: {
    flexDirection: "row",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F4F8",
  },
  commentContent: {
    flex: 1,
    marginLeft: 14,
  },
  commentName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2E3A59",
    letterSpacing: -0.3,
  },
  commentText: {
    fontSize: 15,
    color: "#2E3A59",
    marginTop: 6,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  commentFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  commentTime: {
    fontSize: 12,
    color: "#8F9BB3",
    marginRight: 16,
  },
  commentLike: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
  },
  commentLikesCount: {
    fontSize: 12,
    color: "#FF3B30",
    marginLeft: 2,
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    borderRadius: 24,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#EEF2FF",
  },
  commentInput: {
    flex: 1,
    marginHorizontal: 12,
    fontSize: 16,
    color: "#2E3A59",
    maxHeight: 100,
    padding: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EEF2FF",
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
    padding: 0,
    height: 40,
    marginLeft: 10,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F4F8",
  },
  userAvatarContainer: {
    position: "relative",
    marginRight: 14,
  },
  userInfo: {
    flex: 1,
  },
  mutualFriends: {
    fontSize: 13,
    color: "#8F9BB3",
    marginTop: 2,
  },
  groupNameInput: {
    backgroundColor: "#F7F9FC",
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: "#2E3A59",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#EEF2FF",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8F9BB3",
    marginBottom: 12,
    marginTop: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  groupUsersList: {
    paddingBottom: 20,
  },
  createGroupButton: {
    backgroundColor: "#6B8BFF",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  disabledButton: {
    backgroundColor: "#BDC8E5",
    shadowOpacity: 0.1,
  },
  createGroupButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  postInputContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  postInput: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
    maxHeight: 150,
    minHeight: 80,
    padding: 0,
    marginLeft: 14,
    lineHeight: 24,
  },
  postOptions: {
    flexDirection: "row",
    marginBottom: 24,
  },
  postOption: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 24,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#F7F9FC",
  },
  postOptionText: {
    color: "#6B8BFF",
    fontSize: 15,
    marginLeft: 8,
    fontWeight: "500",
  },
  postButton: {
    backgroundColor: "#6B8BFF",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  postButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F4F8",
    marginHorizontal: 16,
  },
  loadingContainer: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  errorText: {
    color: "#FF3B30",
    marginBottom: 12,
    fontSize: 16,
  },
  retryText: {
    color: "#6B8BFF",
    fontWeight: "600",
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#EEF2FF",
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
    marginTop: 30,
  },
  emptyText: {
    color: "#2E3A59",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  emptySubtext: {
    color: "#8F9BB3",
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: '80%',
  },
  noCommentsText: {
    textAlign: "center",
    color: "#8F9BB3",
    marginTop: 20,
    fontSize: 15,
  },
  emptyListText: {
    textAlign: "center",
    color: "#8F9BB3",
    marginTop: 12,
    fontSize: 15,
  },
  developmentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
    marginTop: 20,
  },
  developmentText: {
    color: "#8F9BB3",
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
    lineHeight: 22,
  },
});

export default Comunidad;