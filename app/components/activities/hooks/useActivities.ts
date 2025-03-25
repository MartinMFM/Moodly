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

      let progressData: Record<string, number> = {};
      if (user) {
        progressData = await fetchUserProgress(user.id);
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

  const toggleFavorite = async (activityId: string) => {
    try {
      const activity = categories
        .flatMap((c) => c.activities || [])
        .find((a) => a.id === activityId);

      if (!activity) return false;

      const success = await toggleFavoriteActivity(
        activityId,
        activity.favorite
      );
      if (success) {
        setCategories((prev) =>
          prev.map((category) => ({
            ...category,
            activities:
              category.activities?.map((a) =>
                a.id === activityId ? { ...a, favorite: !a.favorite } : a
              ) || [],
          }))
        );
      }
      return success;
    } catch (err) {
      console.error("Error in toggleFavorite:", err);
      return false;
    }
  };

  const updateProgress = async (activityId: string, progress: number) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return false;

      const success = await updateUserActivityProgress(
        user.id,
        activityId,
        progress
      );
      if (success) {
        setUserProgress((prev) => ({ ...prev, [activityId]: progress }));
        setCategories((prev) =>
          prev.map((category) => ({
            ...category,
            activities:
              category.activities?.map((a) =>
                a.id === activityId ? { ...a, progress } : a
              ) || [],
          }))
        );
      }
      return success;
    } catch (err) {
      console.error("Error in updateProgress:", err);
      return false;
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    categories,
    userProgress,
    isLoading,
    error,
    toggleFavorite,
    updateProgress,
    refresh: loadData,
  };
};
