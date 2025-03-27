import { useState, useEffect } from "react";
import {
  fetchCategoriesWithActivities,
  fetchUserProgress,
  toggleFavoriteActivity,
  updateUserActivityProgress,
  Activity,
  Category,
} from "../../../utils/obtenerDatosSupabase";
import { supabase } from "@/app/utils/supabase";

export const useActivities = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, number>>({});
  const [dailyProgress, setDailyProgress] = useState({
    completed: 0,
    goal: 3,
    lastUpdated: new Date().toDateString(),
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // 1. Obtener usuario y datos en paralelo
      const [
        categoriesData,
        {
          data: { user },
        },
      ] = await Promise.all([
        fetchCategoriesWithActivities(),
        supabase.auth.getUser(),
      ]);

      // 2. Obtener progreso solo si hay usuario
      let progressData: Record<string, number> = {};
      if (user) {
        progressData = await fetchUserProgress(user.id);

        // Calcular actividades completadas hoy
        const completedToday = Object.values(progressData).filter(
          (progress) => progress >= 100
        ).length;

        setDailyProgress((prev) => ({
          ...prev,
          completed: completedToday,
          lastUpdated: new Date().toDateString(),
        }));
      }

      // 3. Enriquecer datos de categorías
      const enrichedCategories = categoriesData.map((category) => ({
        ...category,
        tabIcon: category.tab_icon,
        activities:
          category.activities?.map((activity) => ({
            ...activity,
            progress: progressData[activity.id] || 0,
          })) || [],
      }));

      setCategories(enrichedCategories);
      setUserProgress(progressData);
    } catch (err) {
      setError("Error al cargar los datos");
      console.error("Error in loadData:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para actualizar progreso (ahora con lógica diaria)
  const updateProgress = async (activityId: string, progress: number) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return false;

      const clampedProgress = Math.min(100, Math.max(0, progress));
      const wasCompleted = userProgress[activityId] >= 100;
      const nowCompleted = clampedProgress >= 100;

      // Actualizar en Supabase
      const success = await updateUserActivityProgress(
        user.id,
        activityId,
        clampedProgress
      );

      if (success) {
        // Actualizar estado local
        setUserProgress((prev) => ({ ...prev, [activityId]: clampedProgress }));
        setCategories((prev) =>
          prev.map((category) => ({
            ...category,
            activities:
              category.activities?.map((a) =>
                a.id === activityId ? { ...a, progress: clampedProgress } : a
              ) || [],
          }))
        );

        // Actualizar contador diario
        if (!wasCompleted && nowCompleted) {
          setDailyProgress((prev) => ({
            ...prev,
            completed: prev.completed + 1,
            lastUpdated: new Date().toDateString(),
          }));
        } else if (wasCompleted && !nowCompleted) {
          setDailyProgress((prev) => ({
            ...prev,
            completed: Math.max(0, prev.completed - 1),
            lastUpdated: new Date().toDateString(),
          }));
        }
      }
      return success;
    } catch (err) {
      console.error("Error in updateProgress:", err);
      return false;
    }
  };

  // Reset diario automático
  useEffect(() => {
    const today = new Date().toDateString();
    if (dailyProgress.lastUpdated !== today) {
      setDailyProgress((prev) => ({
        ...prev,
        completed: 0,
        lastUpdated: today,
      }));
    }
  }, [dailyProgress.lastUpdated]);

  // Cargar datos al montar
  useEffect(() => {
    loadData();
  }, []);

  return {
    categories,
    userProgress,
    dailyProgress,
    isLoading,
    error,
    toggleFavoriteActivity,
    updateProgress,
    refresh: loadData,
  };
};
