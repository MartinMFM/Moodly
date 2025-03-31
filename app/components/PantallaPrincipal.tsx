import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeInUp,
  SlideInRight,
} from "react-native-reanimated";
import { useChatAssistant } from "./hooks/useChatAssistant"; // Importamos nuestro hook personalizado

const { width } = Dimensions.get("window");
const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

const PantallaPrincipal = () => {
  const {
    messages,
    isLoading: isLoadingMessages,
    addMessage,
    clearMessages,
    setMessages,
  } = useChatAssistant(
    "Hola, soy tu asistente psicológico. ¿Cómo te sientes hoy?"
  );

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const flatListRef = useRef(null);

  // URL de la API del chatbot
  const BACKEND_URL = "https://backendchatbot-p5pf.onrender.com/api/chat";

  const suggestions = [
    "Me siento triste últimamente",
    "Tengo problemas para dormir",
    "Me cuesta concentrarme",
    "Me siento ansioso",
  ];

  // Función para determinar si se deben mostrar sugerencias
  useEffect(() => {
    // Mostrar sugerencias si solo hay un mensaje (el inicial)
    if (messages.length <= 1) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [messages]);

  // Función para enviar mensajes a la API
  const sendMessage = async (text) => {
    if (!text.trim()) return;

    // Ocultar sugerencias después del primer mensaje
    setShowSuggestions(false);

    // Crear mensaje del usuario
    const userMessage = {
      text: text,
      fromUser: true,
      timestamp: new Date(),
    };

    // Añadir mensaje del usuario a la interfaz y a Supabase
    await addMessage(userMessage);
    setInput("");
    setIsLoading(true);

    try {
      // Preparar el historial de la conversación para el backend
      const conversationHistory = messages.map((msg) => ({
        role: msg.fromUser ? "user" : "model",
        parts: [{ text: msg.text }],
      }));

      // Añadir el mensaje actual del usuario
      conversationHistory.push({
        role: "user",
        parts: [{ text }],
      });

      // Enviar la solicitud al backend
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          conversationHistory: conversationHistory,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Error al comunicarse con el servidor: ${response.status}`
        );
      }

      const data = await response.json();

      // Crear respuesta del bot
      const botMessage = {
        text: data.response || data.message,
        fromUser: false,
        timestamp: new Date(),
        metadata: data.metadata,
      };

      // Añadir respuesta del bot a la interfaz y a Supabase
      await addMessage(botMessage);
    } catch (error) {
      console.error("Error:", error);

      // Crear mensaje de error
      const errorMessage = {
        text: "Lo siento, ocurrió un error al procesar tu mensaje. Por favor, inténtalo de nuevo.",
        fromUser: false,
        timestamp: new Date(),
        isError: true,
      };

      // Añadir mensaje de error a la interfaz y a Supabase
      await addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Desplazamiento automático hacia abajo cuando hay nuevos mensajes
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // Formatear la hora del mensaje
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Renderizar un mensaje individual
  const renderMessage = ({ item, index }) => {
    const isUser = item.fromUser;
    const isError = item.isError;
    const isFirst = index === 0;

    return (
      <Animated.View
        entering={
          isUser
            ? SlideInRight.duration(300).delay(100)
            : FadeIn.duration(400).delay(200)
        }
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.botMessageContainer,
        ]}
      >
        {!isUser && (
          <View style={styles.avatarContainer}>
            <Image
              source={require("../assets/images/bot-avatar.png")}
              style={styles.avatar}
              defaultSource={require("../assets/images/bot-avatar.png")}
            />
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser
              ? styles.userBubble
              : isError
              ? styles.errorBubble
              : styles.botBubble,
            isFirst && !isUser && styles.welcomeBubble,
          ]}
        >
          {isFirst && !isUser && (
            <Text style={styles.welcomeTitle}>Moodly - Asistente</Text>
          )}

          <Text
            style={[
              styles.messageText,
              isUser || isError ? styles.lightText : styles.darkText,
            ]}
          >
            {item.text}
          </Text>

          {!isUser && item.metadata && item.metadata.emocion && (
            <View
              style={[
                styles.badgeContainer,
                getEmotionColor(item.metadata.emocion),
              ]}
            >
              <Text style={styles.badgeText}>
                {getEmotionIcon(item.metadata.emocion)} {item.metadata.emocion}
              </Text>
            </View>
          )}

          <Text
            style={[
              styles.timeText,
              isUser || isError ? styles.lightText : styles.darkText,
            ]}
          >
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </Animated.View>
    );
  };

  // Obtener color de fondo para la etiqueta de emoción
  const getEmotionColor = (emotion) => {
    const emotionColors = {
      Alegría: { backgroundColor: "#4CAF50" },
      Tristeza: { backgroundColor: "#5C6BC0" },
      Enojo: { backgroundColor: "#F44336" },
      Miedo: { backgroundColor: "#FF9800" },
      Sorpresa: { backgroundColor: "#9C27B0" },
      Neutral: { backgroundColor: "#78909C" },
      Ansiedad: { backgroundColor: "#FF7043" },
    };

    return emotionColors[emotion] || { backgroundColor: "#6c757d" };
  };

  // Obtener icono para la emoción
  const getEmotionIcon = (emotion) => {
    const emotionIcons = {
      Alegría: "😊",
      Tristeza: "😔",
      Enojo: "😠",
      Miedo: "😨",
      Sorpresa: "😮",
      Neutral: "😐",
      Ansiedad: "😰",
    };

    return emotionIcons[emotion] || "🧠";
  };

  // Renderizar indicador de actividad cuando está cargando
  const renderFooter = () => {
    if (!isLoading) return null;

    return (
      <View style={styles.loadingContainer}>
        <View style={styles.avatarContainer}>
          <Image
            source={require("../assets/images/bot-avatar.png")}
            style={styles.avatar}
            defaultSource={require("../assets/images/bot-avatar.png")}
          />
        </View>
        <View style={styles.loadingBubble}>
          <View style={styles.typingContainer}>
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
            <View style={styles.typingDot} />
          </View>
        </View>
      </View>
    );
  };

  // Renderizar sugerencias rápidas
  const renderSuggestions = () => {
    if (!showSuggestions || messages.length > 1) return null;

    return (
      <Animated.View
        style={styles.suggestionsContainer}
        entering={FadeInUp.duration(500).delay(500)}
      >
        <Text style={styles.suggestionsTitle}>Sugerencias:</Text>
        <View style={styles.suggestionsRow}>
          {suggestions.map((suggestion, index) => (
            <AnimatedTouchableOpacity
              key={index}
              style={styles.suggestionChip}
              onPress={() => sendMessage(suggestion)}
              entering={FadeIn.duration(400).delay(800 + index * 100)}
            >
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </AnimatedTouchableOpacity>
          ))}
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#6B8BFF" />

      <View style={styles.container}>
        {/* Header */}
        <Animated.View style={styles.header} entering={FadeIn.duration(400)}>
          <View style={styles.headerLeftContent}>
            <View style={styles.headerIconContainer}>
              <Ionicons name="brain" size={24} color="white" />
            </View>
            <View>
              <Text style={styles.headerText}>Asistente Psicológico</Text>
              <Text style={styles.headerSubtext}>
                Siempre a tu lado para ayudarte
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.newChatButton}
            onPress={() => {
              // Borrar todos los mensajes y reiniciar la conversación
              clearMessages();
            }}
          >
            <Ionicons name="refresh-outline" size={18} color="white" />
          </TouchableOpacity>
        </Animated.View>

        {/* Loader mientras se cargan mensajes */}
        {isLoadingMessages ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color="#6B8BFF" />
            <Text style={styles.loadingText}>Cargando mensajes...</Text>
          </View>
        ) : (
          <>
            {/* Messages */}
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(_, index) => index.toString()}
              style={styles.messagesList}
              contentContainerStyle={styles.messagesContent}
              ListFooterComponent={renderFooter}
              onContentSizeChange={() =>
                flatListRef.current?.scrollToEnd({ animated: true })
              }
              onLayout={() =>
                flatListRef.current?.scrollToEnd({ animated: true })
              }
            />

            {/* Sugerencias */}
            {renderSuggestions()}
          </>
        )}

        {/* Message Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 60}
        >
          <Animated.View
            style={styles.inputContainer}
            entering={FadeInUp.duration(500)}
          >
            <TextInput
              style={styles.input}
              placeholder="Escribe tu mensaje aquí..."
              value={input}
              onChangeText={setInput}
              editable={!isLoading && !isLoadingMessages}
              multiline
              placeholderTextColor="#8F9BB3"
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!input.trim() || isLoading || isLoadingMessages) &&
                  styles.disabledButton,
              ]}
              onPress={() => input.trim() && sendMessage(input)}
              disabled={!input.trim() || isLoading || isLoadingMessages}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="paper-plane" size={20} color="white" />
              )}
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

// Mantén los estilos originales y añade nuevos estilos para el loader central
const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#f0f4ff",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#6B8BFF",
    padding: 16,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerLeftContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  headerSubtext: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  newChatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 15,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: "row",
    width: "100%",
  },
  userMessageContainer: {
    justifyContent: "flex-end",
  },
  botMessageContainer: {
    justifyContent: "flex-start",
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 8,
    backgroundColor: "#F0F4FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-end",
    marginBottom: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  messageBubble: {
    padding: 14,
    borderRadius: 18,
    maxWidth: "75%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  welcomeBubble: {
    backgroundColor: "#F0F4FF",
    borderWidth: 1,
    borderColor: "#E3E5E5",
    maxWidth: "85%",
  },
  welcomeTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#6B8BFF",
    marginBottom: 6,
  },
  userBubble: {
    backgroundColor: "#6B8BFF",
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
  },
  errorBubble: {
    backgroundColor: "#FF5C8A",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  lightText: {
    color: "white",
  },
  darkText: {
    color: "#2E3A59",
  },
  timeText: {
    fontSize: 11,
    marginTop: 6,
    opacity: 0.7,
    alignSelf: "flex-end",
  },
  loadingContainer: {
    marginVertical: 8,
    alignItems: "flex-start",
    flexDirection: "row",
  },
  loadingBubble: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#f5f7fa",
    borderBottomLeftRadius: 4,
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 24,
    width: 52,
    justifyContent: "center",
  },
  typingDot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: "#999",
    marginHorizontal: 3,
    opacity: 0.8,
  },
  badgeContainer: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: "#f7f9fc",
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingRight: 40,
    maxHeight: 100,
    color: "#2E3A59",
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e3e5e5",
  },
  sendButton: {
    backgroundColor: "#6B8BFF",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    right: 18,
    shadowColor: "#6B8BFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledButton: {
    opacity: 0.5,
  },
  suggestionsContainer: {
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderTopWidth: 1,
    borderTopColor: "#e5e5e5",
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2E3A59",
    marginBottom: 8,
  },
  suggestionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },
  suggestionChip: {
    backgroundColor: "#F0F4FF",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    margin: 4,
    borderWidth: 1,
    borderColor: "#E3E5E5",
  },
  suggestionText: {
    color: "#6B8BFF",
    fontSize: 13,
  },
  // Nuevos estilos para el loader central
  centerLoader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#6B8BFF",
    fontSize: 16,
  },
});

export default PantallaPrincipal;
