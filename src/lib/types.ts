import { rebrandContent } from './rebrand';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  display_order: number;
  icon: string | null;
  color: string | null;
  created_at: string;
  children?: Category[];
}

export interface BodySection {
  id: string;
  title?: string;
  content: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  body_sections: BodySection[];
  footer: string | null;
  video_url: string | null;
  attachments: string[];
  image_url: string | null;
  category_id: string | null;
  is_published: boolean;
  is_breaking: boolean;
  is_featured: boolean;
  author_name: string;
  views: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  categories?: Category;
}

// Helper function to parse article data from Supabase
export const parseArticle = (data: unknown): Article => {
  const raw = data as Record<string, unknown>;
  
  let bodySections: BodySection[] = [];
  if (raw.body_sections && Array.isArray(raw.body_sections)) {
    bodySections = (raw.body_sections as Array<Record<string, unknown>>).map((s) => ({
      id: (s.id as string) || Math.random().toString(36).substring(2, 9),
      title: (s.title as string) || '',
      content: (s.content as string) || '',
    }));
  }

  // Legacy rows still carry the previous publisher's copy; normalise strings
  // (author names, titles, excerpts, body text) as they are parsed.
  return rebrandContent({
    id: raw.id as string,
    title: raw.title as string,
    slug: raw.slug as string,
    excerpt: raw.excerpt as string | null,
    content: raw.content as string,
    body_sections: bodySections,
    footer: raw.footer as string | null,
    video_url: raw.video_url as string | null,
    attachments: (raw.attachments as string[]) || [],
    image_url: raw.image_url as string | null,
    category_id: raw.category_id as string | null,
    is_published: raw.is_published as boolean,
    is_breaking: raw.is_breaking as boolean,
    is_featured: raw.is_featured as boolean,
    author_name: raw.author_name as string,
    views: raw.views as number,
    created_at: raw.created_at as string,
    updated_at: raw.updated_at as string,
    published_at: raw.published_at as string | null,
    categories: raw.categories as Category | undefined,
  });
};

export const parseArticles = (data: unknown[]): Article[] => {
  return data.map(parseArticle);
};

export interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'editor' | 'user';
}

export interface Advertisement {
  id: string;
  title: string;
  image_url: string;
  link_url: string;
  is_active: boolean;
  position: string;
  created_at: string;
  updated_at: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface ArticleSubmission {
  id: string;
  discord_username: string;
  rp_name: string;
  title: string;
  excerpt: string | null;
  content: string;
  category_id: string | null;
  attachments: string[];
  status: SubmissionStatus;
  admin_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  categories?: Category;
}

export type LiveContentType = 'text' | 'image' | 'video' | 'embed';

export interface LiveUpdate {
  id: string;
  title: string;
  content: string;
  content_type: LiveContentType;
  media_url: string | null;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
}

export type PollPosition = 'sidebar' | 'homepage_top' | 'homepage_bottom' | 'article_end';

export interface Newspaper {
  id: string;
  title: string;
  headline: string | null;
  subheadline: string | null;
  edition_date: string;
  article_ids: string[];
  cover_image_url: string | null;
  is_published: boolean;
  edition_type: string;
  created_at: string;
  updated_at: string;
}

export interface Poll {
  id: string;
  question: string;
  options: string[];
  position: PollPosition;
  is_active: boolean;
  ends_at: string | null;
  created_at: string;
}

export interface PollVote {
  id: string;
  poll_id: string;
  option_index: number;
  voter_ip: string | null;
  created_at: string;
}

export const CATEGORY_COLORS: Record<string, string> = {
  politics: 'bg-category-politics',
  environment: 'bg-category-environment',
  sports: 'bg-category-sports',
  'daily-news': 'bg-category-daily',
  'world-news': 'bg-category-world',
};

export const getCategoryColor = (slug: string): string => {
  return CATEGORY_COLORS[slug] || 'bg-primary';
};
