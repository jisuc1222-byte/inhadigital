/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatScreen } from './components/ChatScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { HomeScreen } from './components/HomeScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { DEFAULT_USER_PROFILE, INITIAL_LISTINGS } from './data/mockData';
import {
  createListing,
  CreateListingPayload,
  fetchAllAppointments,
  fetchListings,
  fetchMessages,
  getLikedListingIds,
  saveLikedListingIds,
  sendMessage,
  supabase,
  updateListingLikes,
} from './lib/supabase';
import { ChatMessage, Listing, ScreenType, UserProfile } from './types/market';

export default function App() {
  const [screen, setScreen] = useState<ScreenType>('onboarding');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState<boolean>(true);
  const [likedIds, setLikedIds] = useState<string[]>(() => getLikedListingIds());
  const [selectedListing, setSelectedListing] = useState<Listing>(INITIAL_LISTINGS[0]);
  const [chatZoneContext, setChatZoneContext] = useState<string>('7호관 앞 (도보 2분)');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [appointments, setAppointments] = useState<ChatMessage[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  // Initial load from Supabase (with automatic local fallback)
  useEffect(() => {
    let mounted = true;
    const loadInitial = async () => {
      setIsLoadingListings(true);
      const { data } = await fetchListings();
      if (!mounted) return;
      setListings(data);
      if (data.length > 0) {
        setSelectedListing(data[0]);
      }
      const apts = await fetchAllAppointments();
      if (mounted) setAppointments(apts);
      setIsLoadingListings(false);
    };
    loadInitial();
    return () => {
      mounted = false;
    };
  }, []);

  // Load messages when entering chat or switching selected listing
  useEffect(() => {
    if (!selectedListing?.id) return;
    let mounted = true;

    const loadChat = async () => {
      const msgs = await fetchMessages(selectedListing.id);
      if (!mounted) return;
      if (msgs.length > 0) {
        setMessages(msgs);
      } else {
        setMessages([
          {
            id: `welcome-${selectedListing.id}`,
            listing_id: selectedListing.id,
            sender_name: selectedListing.seller_name,
            content: `안녕하세요! '${selectedListing.title}' 문의 감사해요. 오늘 공강 시간에 ${selectedListing.campus_zone}에서 직거래 가능해요 :)`,
            is_appointment_card: false,
            appointment_time: null,
            appointment_zone: null,
            created_at: new Date().toISOString(),
          },
        ]);
      }
    };
    loadChat();

    // Subscribe to Supabase Realtime messages if connected
    const channel = supabase
      ? supabase
          .channel(`messages:${selectedListing.id}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'messages',
              filter: `listing_id=eq.${selectedListing.id}`,
            },
            (payload) => {
              const incoming = payload.new as ChatMessage;
              setMessages((prev) => {
                if (prev.some((m) => m.id === incoming.id)) return prev;
                return [...prev, incoming];
              });
              if (incoming.is_appointment_card) {
                setAppointments((prev) =>
                  prev.some((a) => a.id === incoming.id) ? prev : [incoming, ...prev]
                );
              }
            }
          )
          .subscribe()
      : null;

    return () => {
      mounted = false;
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [selectedListing?.id, selectedListing?.seller_name, selectedListing?.title, selectedListing?.campus_zone]);

  const handleCompleteAuth = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated, isVerified: true }));
    setScreen('home');
    showToast('인하공전 재학생 인증이 완료되었어요!');
  };

  const handleToggleLike = async (listingId: string) => {
    const alreadyLiked = likedIds.includes(listingId);
    const nextLikedIds = alreadyLiked
      ? likedIds.filter((id) => id !== listingId)
      : [...likedIds, listingId];

    setLikedIds(nextLikedIds);
    saveLikedListingIds(nextLikedIds);

    let updatedCount = 0;
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        updatedCount = Math.max(0, item.likes_count + (alreadyLiked ? -1 : 1));
        return { ...item, likes_count: updatedCount };
      })
    );

    if (selectedListing.id === listingId) {
      setSelectedListing((prev) => ({
        ...prev,
        likes_count: Math.max(0, prev.likes_count + (alreadyLiked ? -1 : 1)),
      }));
    }

    await updateListingLikes(listingId, updatedCount);
  };

  const handleCreateListing = async (payload: CreateListingPayload) => {
    const { listing, savedToSupabase } = await createListing(payload);
    setListings((prev) => [listing, ...prev]);
    setSelectedListing(listing);
    setScreen('home');
    showToast(
      savedToSupabase
        ? '캠퍼스 마켓(Supabase)에 매물이 등록되었어요!'
        : '캠퍼스 마켓에 매물이 등록되었어요!'
    );
    return listing;
  };

  const handleSendMessage = async (
    content: string,
    options?: {
      is_appointment_card?: boolean;
      appointment_time?: string | null;
      appointment_zone?: string | null;
    }
  ) => {
    const sent = await sendMessage({
      listing_id: selectedListing.id,
      sender_name: profile.name,
      content,
      is_appointment_card: Boolean(options?.is_appointment_card),
      appointment_time: options?.appointment_time ?? null,
      appointment_zone: options?.appointment_zone ?? null,
    });

    setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    if (sent.is_appointment_card) {
      setAppointments((prev) => [sent, ...prev]);
      showToast('공강 직거래 약속이 확정되었어요!');
    }
  };

  const showBottomNav = screen === 'home' || screen === 'categories' || screen === 'my';

  return (
    <div className="min-h-screen w-full bg-[#ECEEF6] flex flex-col items-center justify-start md:py-5">
      {/* Desktop Quick Screen Switcher for effortless review of all 6 screens */}
      <div className="hidden md:flex items-center gap-1.5 mb-3 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md shadow-xs border border-slate-200/70">
        {(
          [
            ['onboarding', '1. 온보딩 인증'],
            ['home', '2. 홈 마켓'],
            ['detail', '3. 상품 상세'],
            ['enroll', '4. 물품 등록'],
            ['chat', '5. 채팅·공강약속'],
            ['my', '6. 마이 인하'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setScreen(key)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              screen === key
                ? 'bg-[#4338CA] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mobile App Viewport Container */}
      <div className="w-full max-w-[430px] min-h-screen md:min-h-[844px] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(15,23,42,0.14)] md:border md:border-white bg-[#F5F6FB] flex flex-col overflow-x-hidden relative">
        <main className="flex-1">
          {screen === 'onboarding' && (
            <OnboardingScreen
              profile={profile}
              onCompleteAuth={handleCompleteAuth}
              onSkipDemo={() => setScreen('home')}
            />
          )}

          {(screen === 'home' || screen === 'categories') && (
            <HomeScreen
              mode={screen === 'categories' ? 'categories' : 'home'}
              listings={listings}
              likedIds={likedIds}
              isLoading={isLoadingListings}
              onSelectListing={(item) => {
                setSelectedListing(item);
                setScreen('detail');
              }}
              onToggleLike={handleToggleLike}
              onGoMy={() => setScreen('my')}
              onGoEnroll={() => setScreen('enroll')}
            />
          )}

          {screen === 'detail' && (
            <ProductDetailScreen
              listing={selectedListing}
              isLiked={likedIds.includes(selectedListing.id)}
              onBack={() => setScreen('home')}
              onToggleLike={handleToggleLike}
              onStartChat={(item, zone) => {
                setSelectedListing(item);
                setChatZoneContext(zone);
                setScreen('chat');
              }}
              onGoMy={() => setScreen('my')}
            />
          )}

          {screen === 'enroll' && (
            <EnrollScreen
              profile={profile}
              onBack={() => setScreen('home')}
              onGoMy={() => setScreen('my')}
              onSubmitListing={handleCreateListing}
            />
          )}

          {screen === 'chat' && (
            <ChatScreen
              listing={selectedListing}
              profile={profile}
              messages={messages}
              initialZone={chatZoneContext}
              onBack={() => setScreen('detail')}
              onGoMy={() => setScreen('my')}
              onSendMessage={handleSendMessage}
            />
          )}

          {screen === 'my' && (
            <MyInhaScreen
              profile={profile}
              listings={listings}
              likedIds={likedIds}
              appointments={appointments}
              onUpdateProfile={(next) => {
                setProfile(next);
                showToast('프로필 정보가 수정되었어요!');
              }}
              onSelectListing={(item) => {
                setSelectedListing(item);
                setScreen('detail');
              }}
              onGoChat={() => setScreen('chat')}
              onGoOnboarding={() => setScreen('onboarding')}
            />
          )}
        </main>

        {showBottomNav && (
          <BottomNav
            activeScreen={screen}
            unreadCount={2}
            onNavigate={(nextScreen) => setScreen(nextScreen)}
          />
        )}

        {toastMessage && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl whitespace-nowrap">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
