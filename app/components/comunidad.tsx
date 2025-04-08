import React, { useState } from "react";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  SlideInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

const Comunidad = () => {
  // Estados
  const [activeTab, setActiveTab] = useState("posts");
  const [showComments, setShowComments] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showAddFriendsModal, setShowAddFriendsModal] = useState(false);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newPostText, setNewPostText] = useState("");
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Animaciones
  const modalScale = useSharedValue(0.9);
  const modalOpacity = useSharedValue(0);

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: modalScale.value }],
    opacity: modalOpacity.value,
  }));

  const openModal = () => {
    modalScale.value = withSpring(1, { damping: 15 });
    modalOpacity.value = withTiming(1, { duration: 200 });
  };

  const closeModal = () => {
    modalScale.value = withTiming(0.9);
    modalOpacity.value = withTiming(0);
  };

  // Datos de prueba
  const currentUser = {
    id: "user0",
    name: "Tú",
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
    online: true,
  };

  const usersData = [
    {
      id: "user1",
      name: "Ana Martínez",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      online: true,
    },
    {
      id: "user2",
      name: "Carlos Ruiz",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      online: false,
    },
    {
      id: "user3",
      name: "Sofía Vargas",
      avatar: "https://randomuser.me/api/portraits/women/12.jpg",
      online: true,
    },
    {
      id: "user4",
      name: "David López",
      avatar: "https://randomuser.me/api/portraits/men/65.jpg",
      online: true,
    },
    {
      id: "user5",
      name: "Elena Castro",
      avatar: "https://randomuser.me/api/portraits/women/63.jpg",
      online: false,
    },
    {
      id: "group1",
      name: "Grupo de Apoyo",
      avatar: "https://randomuser.me/api/portraits/lego/5.jpg",
      isGroup: true,
      members: 8,
    },
  ];

  const postsData = [
    {
      id: "post1",
      user: usersData[0],
      content:
        "Hoy completé mi rutina de meditación por 7 días seguidos. ¡Me siento genial! 😊",
      likes: 24,
      comments: [
        {
          id: "comment1",
          user: usersData[3],
          text: "¡Felicidades Ana! Es un gran logro 👏",
          time: "1h",
          likes: 3,
        },
        {
          id: "comment2",
          user: usersData[2],
          text: "Genial! yo también estoy intentando meditar mas seguido",
          time: "45m",
          likes: 0,
        },
      ],
      time: "2h",
    },
    {
      id: "post2",
      user: usersData[1],
      content:
        "Alguien más ha probado la técnica de respiración 4-7-8? Me ayudó mucho con la ansiedad esta semana.",
      likes: 18,
      comments: [
        {
          id: "comment3",
          user: currentUser,
          text: "Sí, a mí también me funciona muy bien en momentos de estrés",
          time: "30m",
          likes: 2,
        },
      ],
      time: "5h",
    },
    {
      id: "post3",
      user: usersData[2],
      content:
        "Comparto este artículo interesante sobre manejo del estrés: https://medlineplus.gov/spanish/ency/article/001942.htm",
      likes: 12,
      comments: [],
      time: "1d",
    },
  ];

  const chatsData = [
    {
      id: "chat1",
      user: usersData[5], // Grupo
      lastMessage: "Luisa: Hola a todos! ¿Cómo están hoy?",
      time: "11:30 AM",
      unread: 3,
    },
    {
      id: "chat2",
      user: usersData[3],
      lastMessage: "Gracias por el consejo!",
      time: "Ayer",
      unread: 0,
    },
  ];

  const suggestedUsers = [
    {
      id: "user6",
      name: "Javier Mora",
      avatar: "https://randomuser.me/api/portraits/men/87.jpg",
      mutualFriends: 2,
    },
    {
      id: "user7",
      name: "María González",
      avatar: "https://randomuser.me/api/portraits/women/33.jpg",
      mutualFriends: 5,
    },
  ];

  // Funciones
  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = () => {
    if (!groupName || selectedUsers.length < 2) {
      Alert.alert(
        "Datos incompletos",
        "Debes ingresar un nombre y seleccionar al menos 2 miembros"
      );
      return;
    }

    const members = usersData.filter((user) => selectedUsers.includes(user.id));
    Alert.alert(
      "Grupo creado",
      `"${groupName}" creado con ${members.length} miembros:\n${members
        .map((m) => m.name)
        .join(", ")}`
    );

    setShowNewGroupModal(false);
    setGroupName("");
    setSelectedUsers([]);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const newCommentObj = {
      id: `comment${Date.now()}`,
      user: currentUser,
      text: newComment,
      time: "Ahora",
      likes: 0,
    };

    setSelectedPost((prev) => ({
      ...prev,
      comments: [...prev.comments, newCommentObj],
    }));

    setNewComment("");
  };

  const handleCreatePost = () => {
    if (!newPostText.trim()) return;

    const newPost = {
      id: `post${Date.now()}`,
      user: currentUser,
      content: newPostText,
      likes: 0,
      comments: [],
      time: "Ahora",
    };

    // En una app real, aquí enviarías el post al backend
    setShowNewPostModal(false);
    setNewPostText("");
    Alert.alert(
      "Publicación creada",
      "Tu post se ha compartido con la comunidad"
    );
  };

  // Componentes de renderizado
  const renderPost = ({ item }) => (
    <Animated.View style={styles.postCard} entering={FadeIn.duration(500)}>
      <View style={styles.postHeader}>
        <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
        <View style={styles.postUserInfo}>
          <Text style={styles.userName}>{item.user.name}</Text>
          <View style={styles.moodTimeContainer}>
            <Ionicons name="time-outline" size={14} color="#8F9BB3" />
            <Text style={styles.postTime}>{item.time}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.postContent}>{item.content}</Text>

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
          <Ionicons name="heart-outline" size={20} color="#8F9BB3" />
          <Text style={styles.actionText}>{item.likes}</Text>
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
          <Text style={styles.actionText}>{item.comments.length}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderComment = ({ item }) => (
    <View style={styles.commentCard}>
      <Image source={{ uri: item.user.avatar }} style={styles.smallAvatar} />
      <View style={styles.commentContent}>
        <Text style={styles.commentName}>{item.user.name}</Text>
        <Text style={styles.commentText}>{item.text}</Text>
        <View style={styles.commentFooter}>
          <Text style={styles.commentTime}>{item.time}</Text>
          <TouchableOpacity style={styles.commentLike} activeOpacity={0.7}>
            <Ionicons
              name={item.likes > 0 ? "heart" : "heart-outline"}
              size={16}
              color={item.likes > 0 ? "#FF3B30" : "#8F9BB3"}
            />
            {item.likes > 0 && (
              <Text style={styles.commentLikesCount}>{item.likes}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderChat = ({ item }) => (
    <TouchableOpacity style={styles.chatCard} activeOpacity={0.7}>
      <View style={styles.chatAvatarContainer}>
        <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
        {!item.user.isGroup && item.unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread}</Text>
          </View>
        )}
      </View>

      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.userName}>{item.user.name}</Text>
          <Text style={styles.chatTime}>{item.time}</Text>
        </View>
        <Text
          style={[styles.lastMessage, item.unread > 0 && styles.unreadMessage]}
          numberOfLines={1}
        >
          {item.lastMessage}
        </Text>
      </View>

      {item.user.isGroup && item.unread > 0 && (
        <View style={styles.groupUnreadBadge}>
          <Text style={styles.unreadText}>{item.unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => toggleUserSelection(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.userAvatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.smallAvatar} />
        {item.online && !item.isGroup && (
          <View style={styles.onlineIndicator} />
        )}
      </View>

      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        {item.mutualFriends ? (
          <Text style={styles.mutualFriends}>
            {item.mutualFriends} amigos en común
          </Text>
        ) : item.isGroup ? (
          <Text style={styles.groupMembers}>{item.members} miembros</Text>
        ) : null}
      </View>

      {selectedUsers.includes(item.id) ? (
        <Ionicons name="checkbox" size={24} color="#6B8BFF" />
      ) : (
        <Ionicons name="square-outline" size={24} color="#E4E9F2" />
      )}
    </TouchableOpacity>
  );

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
          {chatsData.some((chat) => chat.unread > 0) && (
            <View style={styles.unreadIndicator} />
          )}
        </TouchableOpacity>
      </View>

      {/* Contenido principal */}
      {activeTab === "posts" ? (
        <ScrollView
          style={styles.content}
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
              source={{ uri: currentUser.avatar }}
              style={styles.smallAvatar}
            />
            <Text style={styles.createPostText}>¿Cómo te sientes hoy?</Text>
          </TouchableOpacity>

          {/* Lista de posts */}
          <FlatList
            data={postsData}
            renderItem={renderPost}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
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

          {/* Lista de chats */}
          <FlatList
            data={chatsData}
            renderItem={renderChat}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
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
                data={selectedPost?.comments || []}
                renderItem={renderComment}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.commentsList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              />

              <View style={styles.commentInputContainer}>
                <Image
                  source={{ uri: currentUser.avatar }}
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

              <FlatList
                data={usersData.filter(
                  (user) =>
                    !user.isGroup && // Excluir grupos
                    user.name.toLowerCase().includes(searchQuery.toLowerCase())
                )}
                renderItem={renderUserItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.groupUsersList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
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

              {/* Título de la sección */}
              <Text style={styles.sectionTitle}>Usuarios recomendados</Text>

              <FlatList
                data={suggestedUsers.filter((user) =>
                  user.name.toLowerCase().includes(searchQuery.toLowerCase())
                )}
                renderItem={({ item }) => (
                  <View style={styles.userItem}>
                    <Image
                      source={{ uri: item.avatar }}
                      style={styles.smallAvatar}
                    />
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{item.name}</Text>
                      <Text style={styles.mutualFriends}>
                        {item.mutualFriends} amigos en común
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.addFriendButton}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.addFriendText}>Añadir</Text>
                    </TouchableOpacity>
                  </View>
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.usersList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              />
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
        onShow={openModal}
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
                  onPress={() => {
                    closeModal();
                    setTimeout(() => setShowNewPostModal(false), 200);
                  }}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color="#8F9BB3" />
                </TouchableOpacity>
              </View>

              <View style={styles.postInputContainer}>
                <Image
                  source={{ uri: currentUser.avatar }}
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
    fontFamily: "System", // Considerar fuente personalizada
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#8F9BB3",
    marginTop: 4,
    fontFamily: "System",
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
    fontFamily: "System",
  },
  activeTabText: {
    color: "#2E3A59",
  },
  unreadIndicator: {
    position: "absolute",
    top: 8,
    right: 20,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF3B30",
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
    fontFamily: "System",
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
    fontFamily: "System",
  },
  postContent: {
    fontSize: 15,
    color: "#2E3A59",
    lineHeight: 22,
    marginBottom: 16,
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  chatAvatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  chatInfo: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  chatTime: {
    fontSize: 12,
    color: "#8F9BB3",
    fontFamily: "System",
  },
  lastMessage: {
    fontSize: 14,
    color: "#8F9BB3",
    fontFamily: "System",
  },
  unreadMessage: {
    color: "#2E3A59",
    fontWeight: "500",
  },
  unreadBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    backgroundColor: "#FF3B30",
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  groupUnreadBadge: {
    backgroundColor: "#6B8BFF",
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  unreadText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
  },
  commentText: {
    fontSize: 14,
    color: "#2E3A59",
    marginTop: 4,
    lineHeight: 20,
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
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
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4CD964",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  userInfo: {
    flex: 1,
  },
  mutualFriends: {
    fontSize: 12,
    color: "#8F9BB3",
    marginTop: 2,
    fontFamily: "System",
  },
  groupMembers: {
    fontSize: 12,
    color: "#8F9BB3",
    marginTop: 2,
    fontFamily: "System",
  },
  usersList: {
    paddingBottom: 20,
  },
  groupNameInput: {
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#2E3A59",
    marginBottom: 20,
    fontFamily: "System",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8F9BB3",
    marginBottom: 12,
    marginTop: 8, // Espaciado superior
    textTransform: "uppercase",
    fontFamily: "System",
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
    fontFamily: "System",
  },
  addFriendButton: {
    backgroundColor: "#F7F9FC",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  addFriendText: {
    color: "#6B8BFF",
    fontSize: 14,
    fontWeight: "500",
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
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
    fontFamily: "System",
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F4F8",
    marginHorizontal: 16,
  },
});

export default Comunidad;
