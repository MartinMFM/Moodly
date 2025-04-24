import { useState, useEffect, useCallback } from "react";
import { supabase } from "../../../utils/supabase";

export const useFriends = (userId) => {
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const loadFriendsData = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    try {
      // Obtener amigos aceptados
      const { data: friendsData, error: friendsError } = await supabase
        .from("friends")
        .select(
          `
          id,
          status,
          created_at,
          user:user_id(id, nombre, email, avatar_url),
          friend:friend_id(id, nombre, email, avatar_url)
        `
        )
        .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
        .eq("status", "accepted");

      if (friendsError) throw friendsError;

      const formattedFriends = friendsData.map((item) =>
        item.user_id === userId ? item.friend : item.user
      );
      setFriends(formattedFriends);

      // Obtener solicitudes pendientes
      const { data: requestsData, error: requestsError } = await supabase
        .from("friends")
        .select(
          `
          id,
          created_at,
          sender:user_id(id, nombre, email, avatar_url)
        `
        )
        .eq("friend_id", userId)
        .eq("status", "pending");

      if (requestsError) throw requestsError;
      setFriendRequests(requestsData);
    } catch (err) {
      setError(err.message);
      console.error("Error loading friends data:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const searchUsersFriends = useCallback(
    async (query) => {
      if (!query.trim() || !userId) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);
      try {
        // Obtener IDs de amigos/existing requests
        const { data: existingConnections, error: connError } = await supabase
          .from("friends")
          .select("user_id, friend_id")
          .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

        if (connError) throw connError;

        const connectedUserIds = existingConnections.map((conn) =>
          conn.user_id === userId ? conn.friend_id : conn.user_id
        );

        // Buscar usuarios no conectados
        const { data, error } = await supabase
          .from("usuarios")
          .select("id, nombre, email, avatar_url")
          .or(`nombre.ilike.%${query}%,email.ilike.%${query}%`)
          .neq("id", userId)
          .not("id", "in", `(${connectedUserIds.join(",")})`)
          .limit(10);

        if (error) throw error;
        setSearchResults(data || []);
      } catch (err) {
        setError(err.message);
        console.error("Error searching users:", err);
      } finally {
        setSearchLoading(false);
      }
    },
    [userId]
  );

  const sendFriendRequest = useCallback(
    async (friendId) => {
      if (!userId || !friendId) return;

      try {
        // Verificar si ya existe una relación
        const { data: existing, error: existingError } = await supabase
          .from("friends")
          .select("id, status")
          .or(
            `and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`
          )
          .single();

        if (existing) {
          if (existing.status === "pending") {
            throw new Error(
              "Ya existe una solicitud pendiente con este usuario"
            );
          }
          throw new Error("Ya están conectados con este usuario");
        }

        const { error } = await supabase.from("friends").insert([
          {
            user_id: userId,
            friend_id: friendId,
            status: "pending",
          },
        ]);

        if (error) throw error;

        await loadFriendsData();
        return true;
      } catch (err) {
        setError(err.message);
        console.error("Error sending friend request:", err);
        return false;
      }
    },
    [userId, loadFriendsData]
  );

  const respondToRequest = useCallback(
    async (requestId, accept) => {
      try {
        if (accept) {
          const { error } = await supabase
            .from("friends")
            .update({ status: "accepted" })
            .eq("id", requestId);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("friends")
            .delete()
            .eq("id", requestId);
          if (error) throw error;
        }

        await loadFriendsData();
        return true;
      } catch (err) {
        setError(err.message);
        console.error("Error responding to friend request:", err);
        return false;
      }
    },
    [loadFriendsData]
  );

  useEffect(() => {
    loadFriendsData();
  }, [loadFriendsData]);

  return {
    friends,
    friendRequests,
    loading,
    error,
    searchUsersFriends,
    searchResults,
    searchLoading,
    sendFriendRequest,
    respondToRequest,
    loadFriendsData,
  };
};
