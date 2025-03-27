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
  category_id?: string;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  tab_icon: string;
  color: string;
  activities?: Activity[];
}

export interface ActivityHistory {
  id: number;
  user_id: string;
  activity_id: string;
  progress: number;
  last_updated: string;
  activity_title?: string;
  activity_duration?: string;
  category_name?: string;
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
          audio_url,
          category_id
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

export const fetchUserActivityHistory = async (
  userId: string
): Promise<ActivityHistory[]> => {
  try {
    const { data, error } = await supabase
      .from("user_activity_progress")
      .select(
        `
        id,
        user_id,
        activity_id,
        progress,
        last_updated,
        activities:activity_id(title, duration, category_id),
        categories:activities!inner(category_id:categories(title))
      `
      )
      .eq("user_id", userId)
      .order("last_updated", { ascending: false });

    if (error) throw error;

    return (
      data?.map((item) => ({
        id: item.id,
        user_id: item.user_id,
        activity_id: item.activity_id,
        progress: item.progress,
        last_updated: item.last_updated,
        activity_title: item.activities?.title,
        activity_duration: item.activities?.duration,
        category_name: item.categories?.title,
      })) || []
    );
  } catch (error) {
    console.error("Error fetching activity history:", error);
    return [];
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
