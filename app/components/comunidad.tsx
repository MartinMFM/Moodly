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
import Animated, { FadeIn } from "react-native-reanimated";
import { useCommunity } from "./comunidad/hooks/useCommunity";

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
    ({ item }) => (
      <Animated.View style={styles.postCard} entering={FadeIn.duration(500)}>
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
            <Text style={styles.actionText}>{commentCounts[item.id]}</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    ),
    [user.id]
  );

  const renderComment = useCallback(
    ({ item }) => (
      <View style={styles.commentCard}>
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
      </View>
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
      {console.log("user", user)}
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
        animationType="fade"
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
        animationType="fade"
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
                  <Text style={styles.emptyListText}>
                    No hay usuarios disponibles
                  </Text>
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
        animationType="fade"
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
        animationType="fade"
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
    marginTop: 4,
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
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 12,
    padding: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    borderRadius: 8,
    position: "relative",
  },
  activeTab: {
    backgroundColor: "#F7F9FC",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#8F9BB3",
  },
  activeTabText: {
    color: "#2E3A59",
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
    padding: 16,
    margin: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  createPostText: {
    marginLeft: 12,
    color: "#8F9BB3",
    fontSize: 15,
  },
  postCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  smallAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  postUserInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E3A59",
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
    fontSize: 15,
    color: "#2E3A59",
    lineHeight: 22,
    marginBottom: 16,
  },
  postActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  actionText: {
    fontSize: 14,
    color: "#8F9BB3",
    marginLeft: 4,
  },
  groupButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    margin: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  groupIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F4F8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  groupButtonText: {
    color: "#2E3A59",
    fontSize: 15,
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  commentsModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "85%",
    width: "100%",
  },
  usersModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "85%",
    width: "100%",
  },
  groupModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "85%",
    width: "100%",
  },
  postModal: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "60%",
    width: "100%",
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2E3A59",
  },
  closeButton: {
    padding: 4,
  },
  commentsList: {
    paddingBottom: 16,
  },
  commentCard: {
    flexDirection: "row",
    paddingVertical: 12,
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2E3A59",
  },
  commentText: {
    fontSize: 14,
    color: "#2E3A59",
    marginTop: 4,
    lineHeight: 20,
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
    borderRadius: 20,
    padding: 12,
    marginTop: 12,
  },
  commentInput: {
    flex: 1,
    marginHorizontal: 12,
    fontSize: 15,
    color: "#2E3A59",
    maxHeight: 100,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 16,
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
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  userAvatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  mutualFriends: {
    fontSize: 12,
    color: "#8F9BB3",
    marginTop: 2,
  },
  groupNameInput: {
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#2E3A59",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8F9BB3",
    marginBottom: 12,
    marginTop: 8,
    textTransform: "uppercase",
  },
  groupUsersList: {
    paddingBottom: 20,
  },
  createGroupButton: {
    backgroundColor: "#6B8BFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  createGroupButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  postInputContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  postInput: {
    flex: 1,
    fontSize: 16,
    color: "#2E3A59",
    maxHeight: 150,
    padding: 0,
    marginLeft: 12,
  },
  postOptions: {
    flexDirection: "row",
    marginBottom: 20,
  },
  postOption: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
    padding: 8,
    borderRadius: 8,
  },
  postOptionText: {
    color: "#6B8BFF",
    fontSize: 14,
    marginLeft: 6,
  },
  postButton: {
    backgroundColor: "#6B8BFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  postButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F4F8",
    marginHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "#FF3B30",
    marginBottom: 10,
  },
  retryText: {
    color: "#6B8BFF",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    color: "#2E3A59",
    fontSize: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    color: "#8F9BB3",
    fontSize: 14,
    textAlign: "center",
  },
  noCommentsText: {
    textAlign: "center",
    color: "#8F9BB3",
    marginTop: 20,
  },
  emptyListText: {
    textAlign: "center",
    color: "#8F9BB3",
    marginTop: 20,
  },
  developmentContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  developmentText: {
    color: "#8F9BB3",
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});

export default Comunidad;
