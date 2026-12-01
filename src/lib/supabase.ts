import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_LISTINGS, INITIAL_MESSAGES } from '../data/mockData';
import { ChatMessage, Listing } from '../types/market';

export const SUPABASE_URL = 'https://bvnxlltoqenvuzjhnfuj.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_t6tvsTEp6o-RluGtOOLxRQ_FaRvajnw';

const STORAGE_KEYS = {
  LISTINGS: 'inhatc_market_listings_v1',
  MESSAGES: 'inhatc_market_messages_v1',
  LIKED_IDS: 'inhatc_market_liked_ids_v1',
};

const isPlaceholderConfig =
  !SUPABASE_URL ||
  String(SUPABASE_URL) === 'YOUR_SUPABASE_URL' ||
  !SUPABASE_ANON_KEY ||
  String(SUPABASE_ANON_KEY) === 'YOUR_SUPABASE_ANON_KEY';

export const supabase: SupabaseClient | null = isPlaceholderConfig
  ? null
  : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function readLocalListings(): Listing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Listing[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage read errors
  }
  localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(INITIAL_LISTINGS));
  return INITIAL_LISTINGS;
}

function writeLocalListings(listings: Listing[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
  } catch {
    // ignore quota errors for large inline images
  }
}

function readLocalMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(INITIAL_MESSAGES));
  return INITIAL_MESSAGES;
}

function writeLocalMessages(messages: ChatMessage[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  } catch {
    // ignore
  }
}

export function getLikedListingIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LIKED_IDS);
    if (raw) return JSON.parse(raw) as string[];
  } catch {
    // ignore
  }
  return ['listing-1'];
}

export function saveLikedListingIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.LIKED_IDS, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

function normalizeListingRow(row: Record<string, unknown>): Listing {
  const imageUrlsRaw = row.image_urls;
  const imageUrls = Array.isArray(imageUrlsRaw)
    ? imageUrlsRaw.filter((item): item is string => typeof item === 'string' && item.length > 0)
    : [];
  const primaryImage =
    typeof row.image_url === 'string' && row.image_url.length > 0
      ? row.image_url
      : imageUrls[0] || '/images/c-concert.svg';

  const freeSlotsRaw = row.free_time_slots;
  const freeSlots = Array.isArray(freeSlotsRaw)
    ? freeSlotsRaw.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    id: String(row.id ?? crypto.randomUUID()),
    title: String(row.title ?? ''),
    price_krw: Number(row.price_krw ?? 0),
    original_price_krw: Number(row.original_price_krw ?? row.price_krw ?? 0),
    category: String(row.category ?? '전공서적'),
    condition_badge: String(row.condition_badge ?? '상태 A+ · 필기 거의 없음'),
    description: String(row.description ?? ''),
    seller_name: String(row.seller_name ?? '인하공전민수'),
    seller_major: String(row.seller_major ?? '컴퓨터시스템공학과 24'),
    manner_score: Number(row.manner_score ?? 4.35),
    campus_zone: String(row.campus_zone ?? '7호관 앞'),
    free_time_slots: freeSlots,
    urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
    likes_count: Number(row.likes_count ?? 0),
    is_safe_pay: Boolean(row.is_safe_pay ?? true),
    image_url: primaryImage,
    image_urls: imageUrls.length > 0 ? imageUrls : [primaryImage],
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function fetchListings(): Promise<{ data: Listing[]; fromSupabase: boolean }> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select(
          'id, title, price_krw, original_price_krw, category, condition_badge, description, seller_name, seller_major, manner_score, campus_zone, free_time_slots, urgency_badge, likes_count, is_safe_pay, image_url, image_urls, created_at'
        )
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        if (data.length > 0) {
          const normalized = data.map((row) => normalizeListingRow(row as Record<string, unknown>));
          writeLocalListings(normalized);
          return { data: normalized, fromSupabase: true };
        }
        // If remote table is empty, return local seed so demo works immediately
        return { data: readLocalListings(), fromSupabase: true };
      }
    } catch {
      // Fallback smoothly on network/schema/RLS errors
    }
  }
  return { data: readLocalListings(), fromSupabase: false };
}

export type CreateListingPayload = Omit<Listing, 'id' | 'created_at'>;

export async function createListing(payload: CreateListingPayload): Promise<{
  listing: Listing;
  savedToSupabase: boolean;
}> {
  const newLocalListing: Listing = {
    ...payload,
    id: `listing-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const insertRow = {
        title: payload.title,
        price_krw: payload.price_krw,
        original_price_krw: payload.original_price_krw,
        category: payload.category,
        condition_badge: payload.condition_badge,
        description: payload.description,
        seller_name: payload.seller_name,
        seller_major: payload.seller_major,
        manner_score: payload.manner_score,
        campus_zone: payload.campus_zone,
        free_time_slots: payload.free_time_slots,
        urgency_badge: payload.urgency_badge,
        likes_count: payload.likes_count,
        is_safe_pay: payload.is_safe_pay,
        image_url: payload.image_url,
        image_urls: payload.image_urls,
      };

      const { data, error } = await supabase
        .from('listings')
        .insert([insertRow])
        .select(
          'id, title, price_krw, original_price_krw, category, condition_badge, description, seller_name, seller_major, manner_score, campus_zone, free_time_slots, urgency_badge, likes_count, is_safe_pay, image_url, image_urls, created_at'
        )
        .single();

      if (!error && data) {
        const saved = normalizeListingRow(data as Record<string, unknown>);
        const current = readLocalListings();
        writeLocalListings([saved, ...current]);
        return { listing: saved, savedToSupabase: true };
      }
    } catch {
      // Fall back to local persistence
    }
  }

  const current = readLocalListings();
  writeLocalListings([newLocalListing, ...current]);
  return { listing: newLocalListing, savedToSupabase: false };
}

export async function updateListingLikes(listingId: string, nextLikesCount: number): Promise<void> {
  const current = readLocalListings();
  const updated = current.map((item) =>
    item.id === listingId ? { ...item, likes_count: nextLikesCount } : item
  );
  writeLocalListings(updated);

  if (supabase && !listingId.startsWith('listing-')) {
    try {
      await supabase
        .from('listings')
        .update({ likes_count: nextLikesCount })
        .eq('id', listingId);
    } catch {
      // ignore if offline/RLS
    }
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadItemImage(file: File): Promise<{
  url: string;
  uploadedToStorage: boolean;
}> {
  if (supabase) {
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `items/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('item-images').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (!error) {
        const { data } = supabase.storage.from('item-images').getPublicUrl(filePath);
        if (data?.publicUrl) {
          return { url: data.publicUrl, uploadedToStorage: true };
        }
      }
    } catch {
      // Fall back cleanly to DataURL so preview & submit work seamlessly
    }
  }

  const dataUrl = await fileToDataUrl(file);
  return { url: dataUrl, uploadedToStorage: false };
}

export async function fetchMessages(listingId: string): Promise<ChatMessage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(
          'id, listing_id, sender_name, content, is_appointment_card, appointment_time, appointment_zone, created_at'
        )
        .eq('listing_id', listingId)
        .order('created_at', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((row) => ({
          id: String(row.id),
          listing_id: String(row.listing_id),
          sender_name: String(row.sender_name),
          content: String(row.content),
          is_appointment_card: Boolean(row.is_appointment_card),
          appointment_time: row.appointment_time ? String(row.appointment_time) : null,
          appointment_zone: row.appointment_zone ? String(row.appointment_zone) : null,
          created_at: String(row.created_at),
        }));
      }
    } catch {
      // Fallback below
    }
  }

  const local = readLocalMessages().filter((m) => m.listing_id === listingId);
  if (local.length > 0) return local;
  return [];
}

export async function fetchAllAppointments(): Promise<ChatMessage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(
          'id, listing_id, sender_name, content, is_appointment_card, appointment_time, appointment_zone, created_at'
        )
        .eq('is_appointment_card', true)
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return data as ChatMessage[];
      }
    } catch {
      // fallback
    }
  }
  return readLocalMessages().filter((m) => m.is_appointment_card);
}

export interface SendMessagePayload {
  listing_id: string;
  sender_name: string;
  content: string;
  is_appointment_card: boolean;
  appointment_time: string | null;
  appointment_zone: string | null;
}

export async function sendMessage(payload: SendMessagePayload): Promise<ChatMessage> {
  const localMessage: ChatMessage = {
    ...payload,
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([
          {
            listing_id: payload.listing_id,
            sender_name: payload.sender_name,
            content: payload.content,
            is_appointment_card: payload.is_appointment_card,
            appointment_time: payload.appointment_time,
            appointment_zone: payload.appointment_zone,
          },
        ])
        .select(
          'id, listing_id, sender_name, content, is_appointment_card, appointment_time, appointment_zone, created_at'
        )
        .single();

      if (!error && data) {
        const saved: ChatMessage = {
          id: String(data.id),
          listing_id: String(data.listing_id),
          sender_name: String(data.sender_name),
          content: String(data.content),
          is_appointment_card: Boolean(data.is_appointment_card),
          appointment_time: data.appointment_time ? String(data.appointment_time) : null,
          appointment_zone: data.appointment_zone ? String(data.appointment_zone) : null,
          created_at: String(data.created_at),
        };
        const current = readLocalMessages();
        writeLocalMessages([...current, saved]);
        return saved;
      }
    } catch {
      // Fallback below
    }
  }

  const current = readLocalMessages();
  writeLocalMessages([...current, localMessage]);
  return localMessage;
}
