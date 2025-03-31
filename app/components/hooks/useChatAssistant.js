import { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase"; // Asegúrate de que esta ruta sea correcta

/**
 * Hook personalizado para manejar la persistencia de mensajes en Supabase
 * @param {string} initialMessage - Mensaje inicial del asistente
 * @returns {Object} Objeto con mensajes y funciones para manejarlos
 */
export const useChatAssistant = (
  initialMessage = "Hola, soy tu asistente psicológico. ¿Cómo te sientes hoy?"
) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para cargar los mensajes al iniciar la aplicación
  const loadMessages = async () => {
    try {
      setIsLoading(true);

      // Verificar si hay un usuario autenticado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("No hay un usuario autenticado");
      }

      // Cargar los mensajes del usuario desde Supabase
      const { data, error } = await supabase
        .from("chat_assistant")
        .select("*")
        .eq("user_id", user.id)
        .order("timestamp", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        // Formatear los mensajes para que coincidan con la estructura esperada
        const formattedMessages = data.map((msg) => ({
          text: msg.text,
          fromUser: msg.from_user,
          timestamp: new Date(msg.timestamp),
          metadata: msg.metadata,
          isError: false,
        }));

        setMessages(formattedMessages);
      } else {
        // Si no hay mensajes, establecer el mensaje inicial
        const initialMsg = {
          text: initialMessage,
          fromUser: false,
          timestamp: new Date(),
          isError: false,
        };

        setMessages([initialMsg]);

        // Guardar el mensaje inicial en Supabase
        await saveMessage(initialMsg);
      }
    } catch (err) {
      console.error("Error al cargar mensajes:", err);
      setError(err);

      // Establecer mensaje inicial en caso de error
      setMessages([
        {
          text: initialMessage,
          fromUser: false,
          timestamp: new Date(),
          isError: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para guardar un mensaje en Supabase
  const saveMessage = async (message) => {
    try {
      // Verificar si hay un usuario autenticado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("No hay un usuario autenticado");
      }

      // Guardar el mensaje en Supabase
      const { error } = await supabase.from("chat_assistant").insert({
        user_id: user.id,
        text: message.text,
        from_user: message.fromUser,
        timestamp: message.timestamp.toISOString(),
        metadata: message.metadata || null,
      });

      if (error) throw error;
    } catch (err) {
      console.error("Error al guardar mensaje:", err);
      setError(err);
    }
  };

  // Función para añadir un mensaje nuevo
  const addMessage = async (message) => {
    try {
      setMessages((prevMessages) => [...prevMessages, message]);
      await saveMessage(message);
    } catch (err) {
      console.error("Error al añadir mensaje:", err);
      setError(err);
    }
  };

  // Función para borrar todos los mensajes
  const clearMessages = async () => {
    try {
      setIsLoading(true);

      // Verificar si hay un usuario autenticado
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("No hay un usuario autenticado");
      }

      // Eliminar todos los mensajes del usuario
      const { error } = await supabase
        .from("chat_assistant")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      // Establecer mensaje inicial
      const initialMsg = {
        text: initialMessage,
        fromUser: false,
        timestamp: new Date(),
        isError: false,
      };

      setMessages([initialMsg]);

      // Guardar el mensaje inicial en Supabase
      await saveMessage(initialMsg);
    } catch (err) {
      console.error("Error al borrar mensajes:", err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Cargar los mensajes al iniciar
  useEffect(() => {
    loadMessages();
  }, []);

  return {
    messages,
    isLoading,
    error,
    addMessage,
    clearMessages,
    setMessages,
  };
};
