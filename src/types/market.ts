export type ScreenType =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'detail'
  | 'enroll'
  | 'chat'
  | 'my';

export type SortOption = 'latest' | 'price_asc' | 'popular';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  original_price_krw: number;
  category: string;
  condition_badge: string;
  description: string;
  seller_name: string;
  seller_major: string;
  manner_score: number;
  campus_zone: string;
  free_time_slots: string[];
  urgency_badge: string | null;
  likes_count: number;
  is_safe_pay: boolean;
  image_url: string;
  image_urls: string[];
  created_at: string;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  sender_name: string;
  content: string;
  is_appointment_card: boolean;
  appointment_time: string | null;
  appointment_zone: string | null;
  created_at: string;
}

export interface UserProfile {
  name: string;
  major: string;
  studentYear: string;
  emailId: string;
  preferredZones: string;
  mannerScore: number;
  isVerified: boolean;
}

export interface PurchaseRecord {
  id: string;
  title: string;
  price_krw: number;
  seller_name: string;
  seller_major: string;
  campus_zone: string;
  date: string;
  image_url: string;
}
