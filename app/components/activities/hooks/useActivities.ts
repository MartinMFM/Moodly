import { useState, useEffect } from "react";
import {
  fetchCategoriesWithActivities,
  fetchUserProgress,
  fetchUserActivityHistory,
  toggleFavoriteActivity,
  updateUserActivityProgress,
  Activity,
  Category,
  ActivityHistory,
} from "../../../utils/obtenerDatosSupabase";
import { supabase } from "@/app/utils/supabase";

export const useActivities = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, number>>({});
  const [activityHistory, setActivityHistory] = useState<ActivityHistory[]>([]);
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

      const [
        categoriesData,
        {
          data: { user },
        },
      ] = await Promise.all([
        fetchCategoriesWithActivities(),
        supabase.auth.getUser(),
      ]);
      console.log("categoriesData", categoriesData);

      let progressData: Record<string, number> = {};
      let historyData: ActivityHistory[] = [];

      if (user) {
        [progressData, historyData] = await Promise.all([
          fetchUserProgress(user.id),
          fetchUserActivityHistory(user.id),
        ]);

        const today = new Date().toDateString();
        const completedToday = historyData.filter((item) => {
          const itemDate = new Date(item.last_updated).toDateString();
          return item.progress >= 100 && itemDate === today;
        }).length;

        setDailyProgress({
          completed: completedToday,
          goal: 3,
          lastUpdated: today,
        });
        setActivityHistory(historyData);
      }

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

  const updateProgress = async (activityId: string, progress: number) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return false;

      const clampedProgress = Math.min(100, Math.max(0, progress));
      const wasCompleted = userProgress[activityId] >= 100;
      const nowCompleted = clampedProgress >= 100;

      const success = await updateUserActivityProgress(
        user.id,
        activityId,
        clampedProgress
      );

      if (success) {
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

        if (!wasCompleted && nowCompleted) {
          const today = new Date().toDateString();
          setDailyProgress((prev) => ({
            ...prev,
            completed: prev.completed + 1,
            lastUpdated: today,
          }));

          // Actualizar el historial
          const newHistoryItem = {
            id: Date.now(), // Temporal hasta que se actualice con la respuesta real
            user_id: user.id,
            activity_id: activityId,
            progress: clampedProgress,
            last_updated: new Date().toISOString(),
            activity_title: categories
              .flatMap((c) => c.activities || [])
              .find((a) => a.id === activityId)?.title,
            activity_duration: categories
              .flatMap((c) => c.activities || [])
              .find((a) => a.id === activityId)?.duration,
            category_name: categories.find((c) =>
              c.activities?.some((a) => a.id === activityId)
            )?.title,
          };

          setActivityHistory((prev) => [newHistoryItem, ...prev]);
        } else if (wasCompleted && !nowCompleted) {
          setDailyProgress((prev) => ({
            ...prev,
            completed: Math.max(0, prev.completed - 1),
            lastUpdated: new Date().toDateString(),
          }));
        }

        // Recargar el historial para obtener los datos actualizados
        const updatedHistory = await fetchUserActivityHistory(user.id);
        setActivityHistory(updatedHistory);
      }
      return success;
    } catch (err) {
      console.error("Error in updateProgress:", err);
      return false;
    }
  };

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

  useEffect(() => {
    loadData();
  }, []);

  return {
    categories,
    userProgress,
    dailyProgress,
    activityHistory,
    isLoading,
    error,
    toggleFavoriteActivity,
    updateProgress,
    refresh: loadData,
  };
};
