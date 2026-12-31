// Legacy shape used by the static DATA.BLOGS entries on the home page.
export interface BlogData {
  DATE: string;
  TIME: string;
  LINK: string;
  DESCRIPTION: string;
  CONTENT?: string;
  TAGS?: string[];
  STATUS?: "draft" | "published";
  AUTHOR?: string;
  CREATED_AT?: string;
  UPDATED_AT?: string;
  IMAGE?: string;
  IMAGE_ALT?: string;
  CATEGORY?: string;
  VIEWS?: number;
  LIKES?: number;
}

export interface BlogsData {
  [key: string]: BlogData;
}

// Database-backed blog post shape (matches the `blogs` table).
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  image: string | null;
  image_alt: string | null;
  tags: string[];
  category: string | null;
  status: "draft" | "published";
  reading_time: number;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface BlogFormData {
  title: string;
  description: string;
  content: string;
  image?: string | null;
  image_alt?: string | null;
  tags: string[];
  category?: string | null;
  status: "draft" | "published";
  reading_time: number;
  date: string;
}

export interface BlogFilters {
  category?: string;
  status?: "draft" | "published";
  tags?: string[];
  search?: string;
}
