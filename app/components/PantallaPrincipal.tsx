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
  StatusBar
} from "react-native";
import { Ionicons } from '@expo/vector-icons'; // Asegúrate de tener instalado: expo install @expo/vector-icons

const PantallaPrincipal = () => {
  const [messages, setMessages] = useState([
    {
      text: "Hola, soy tu asistente psicológico. ¿Cómo te sientes hoy?",
      fromUser: false,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef(null);
  
  // URL del backend - ajusta según tu configuración
  const BACKEND_URL = 'https://backendchatbot-p5pf.onrender.com/api/chat';

  // Función para enviar mensajes a la API
  const sendMessage = async (text) => {
    if (!text.trim()) return;
    
    // Agregar mensaje del usuario
    const userMessage = {
      text: text,
      fromUser: true,
      timestamp: new Date()
    };
    
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setInput("");
    setIsLoading(true);
    
    try {
      // Preparar el historial de la conversación para el backend
      const conversationHistory = messages.map(msg => ({
        role: msg.fromUser ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      
      // Añadir el mensaje actual del usuario
      conversationHistory.push({
        role: "user",
        parts: [{ text }]
      });
      
      // Enviar la solicitud al backend
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          conversationHistory: conversationHistory
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error al comunicarse con el servidor: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Agregar respuesta del bot
      const botMessage = {
        text: data.response || data.message,
        fromUser: false,
        timestamp: new Date(),
        metadata: data.metadata
      };
      
      setMessages(prevMessages => [...prevMessages, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      
      // Mensaje de error en caso de fallo
      const errorMessage = {
        text: "Lo siento, ocurrió un error al procesar tu mensaje. Por favor, inténtalo de nuevo.",
        fromUser: false,
        timestamp: new Date(),
        isError: true
      };
      
      setMessages(prevMessages => [...prevMessages, errorMessage]);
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
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Renderizar un mensaje individual
  const renderMessage = ({ item }) => {
    const isUser = item.fromUser;
    const isError = item.isError;
    
    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.botMessageContainer
      ]}>
        <View style={[
          styles.messageBubble, 
          isUser ? styles.userBubble : isError ? styles.errorBubble : styles.botBubble
        ]}>
          <Text style={[
            styles.messageText,
            isUser || isError ? styles.lightText : styles.darkText
          ]}>
            {item.text}
          </Text>
          
          {!isUser && item.metadata && item.metadata.emocion && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{item.metadata.emocion}</Text>
            </View>
          )}
          
          <Text style={[
            styles.timeText,
            isUser || isError ? styles.lightText : styles.darkText
          ]}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  // Renderizar indicador de actividad cuando está cargando
  const renderFooter = () => {
    if (!isLoading) return null;
    
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingBubble}>
          <View style={styles.typingContainer}>
            <View style={[styles.typingDot, styles.typingDot1]} />
            <View style={[styles.typingDot, styles.typingDot2]} />
            <View style={[styles.typingDot, styles.typingDot3]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#0d6efd" />
      
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="brain" size={24} color="white" style={styles.headerIcon} />
          <Text style={styles.headerText}>Asistente Psicológico</Text>
          <TouchableOpacity 
            style={styles.newChatButton}
            onPress={() => setMessages([{
              text: "Hola, soy tu asistente psicológico. ¿Cómo te sientes hoy?",
              fromUser: false,
              timestamp: new Date()
            }])}
          >
            <Ionicons name="trash-outline" size={18} color="white" />
            <Text style={styles.newChatText}>Nueva</Text>
          </TouchableOpacity>
        </View>
        
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(_, index) => index.toString()}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          ListFooterComponent={renderFooter}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
        
        {/* Message Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 60}
        >
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Escribe tu mensaje aquí..."
              value={input}
              onChangeText={setInput}
              editable={!isLoading}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!input.trim() || isLoading) && styles.disabledButton
              ]}
              onPress={() => input.trim() && sendMessage(input)}
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="paper-plane" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#f0f2f5',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0d6efd',
    padding: 16,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  headerIcon: {
    marginRight: 8,
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderColor: 'white',
    borderWidth: 1,
  },
  newChatText: {
    color: 'white',
    fontSize: 12,
    marginLeft: 4,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 10,
    paddingBottom: 15,
  },
  messageContainer: {
    marginBottom: 12,
    flexDirection: 'row',
    width: '100%',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  botMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 18,
    maxWidth: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  userBubble: {
    backgroundColor: '#0d6efd',
  },
  botBubble: {
    backgroundColor: '#fff',
  },
  errorBubble: {
    backgroundColor: '#dc3545',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  lightText: {
    color: 'white',
  },
  darkText: {
    color: '#212529',
  },
  timeText: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
    alignSelf: 'flex-end',
  },
  loadingContainer: {
    marginVertical: 8,
    alignItems: 'flex-start',
  },
  loadingBubble: {
    padding: 12,
    borderRadius: 18,
    backgroundColor: '#f1f1f1',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
    width: 40,
  },
  typingDot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: '#888',
    marginHorizontal: 3,
    opacity: 0.8,
  },
  typingDot1: {
    animationName: 'bounce',
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
    animationDelay: '0s',
  },
  typingDot2: {
    animationName: 'bounce',
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
    animationDelay: '0.2s',
  },
  typingDot3: {
    animationName: 'bounce',
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
    animationDelay: '0.4s',
  },
  badgeContainer: {
    backgroundColor: '#6c757d',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
  input: {
    flex: 1,
    backgroundColor: '#f1f1f1',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#0d6efd',
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default PantallaPrincipal;