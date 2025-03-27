// utils/obtenerDatosSupabase.ts
import { supabase } from "./supabase";

export interface Activity {
  id: string;
  title: string;
  duration: string;
  favorite: boolean;
  description: string;
  image: string;
  progress?: number;
  audio_url?: string;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  tab_icon: string;
  color: string;
  activities?: Activity[];
}

export const fetchCategoriesWithActivities = async (): Promise<Category[]> => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select(
        `
        id,
        title,
        icon,
        tab_icon,
        color,
        activities(
          id,
          title,
          duration,
          favorite,
          description,
          image,
          audio_url
        )
      `
      )
      .order("id");

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};

export const fetchUserProgress = async (
  userId: string
): Promise<Record<string, number>> => {
  try {
    const { data, error } = await supabase
      .from("user_activity_progress")
      .select("activity_id, progress")
      .eq("user_id", userId);

    if (error) throw error;

    return (
      data?.reduce((acc, item) => {
        acc[item.activity_id] = item.progress;
        return acc;
      }, {} as Record<string, number>) || {}
    );
  } catch (error) {
    console.error("Error fetching user progress:", error);
    return {};
  }
};

export const toggleFavoriteActivity = async (
  activityId: string,
  isFavorite: boolean
) => {
  try {
    const { error } = await supabase
      .from("activities")
      .update({ favorite: !isFavorite })
      .eq("id", activityId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return false;
  }
};

export const updateUserActivityProgress = async (
  userId: string,
  activityId: string,
  progress: number
) => {
  try {
    const { error } = await supabase.from("user_activity_progress").upsert(
      {
        user_id: userId,
        activity_id: activityId,
        progress: Math.min(100, Math.max(0, progress)),
        last_updated: new Date().toISOString(),
      },
      {
        onConflict: "user_id,activity_id",
      }
    );

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error updating progress:", error);
    return false;
  }
};
