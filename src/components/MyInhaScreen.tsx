import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Heart,
  HelpCircle,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
  X,
} from 'lucide-react';
import { MOCK_PURCHASE_HISTORY } from '../data/mockData';
import { ChatMessage, Listing, UserProfile } from '../types/market';

interface MyInhaScreenProps {
  profile: UserProfile;
  listings: Listing[];
  likedIds: string[];
  appointments: ChatMessage[];
  onUpdateProfile: (next: UserProfile) => void;
  onSelectListing: (listing: Listing) => void;
  onGoChat: () => void;
  onGoOnboarding: () => void;
}

type ActivityModalType = 'appointments' | 'selling' | 'purchases' | 'likes' | null;

const MANNER_COMPLIMENTS = [
  { emoji: '⏱️', text: '공강 시간 약속을 칼같이 지켜요', count: 19 },
  { emoji: '📘', text: '전공책 상태가 설명과 똑같아요', count: 14 },
  { emoji: '😊', text: '7호관 앞에서 친절하게 거래했어요', count: 11 },
];

export function MyInhaScreen({
  profile,
  listings,
  likedIds,
  appointments,
  onUpdateProfile,
  onSelectListing,
  onGoChat,
  onGoOnboarding,
}: MyInhaScreenProps) {
  const [activeActivity, setActiveActivity] = useState<ActivityModalType>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showMannerHelp, setShowMannerHelp] = useState(false);
  const [showAllCompliments, setShowAllCompliments] = useState(false);
  const [showVerifyCenter, setShowVerifyCenter] = useState(false);

  const [editName, setEditName] = useState(profile.name);
  const [editMajor, setEditMajor] = useState(profile.major);
  const [editYear, setEditYear] = useState(profile.studentYear);
  const [editZones, setEditZones] = useState(profile.preferredZones);

  const likedListings = listings.filter((item) => likedIds.includes(item.id));
  const mySellingListings = listings.filter((item) => item.seller_name === profile.name);
  const latestAppointment = appointments[0];
  const appointmentBadgeText = latestAppointment
    ? `${latestAppointment.appointment_time || '오늘 14:50'} · ${
        latestAppointment.appointment_zone || '7호관 앞'
      }`
    : '오늘 14:50 · 7호관 앞';

  const scorePct = Math.min(100, Math.max(10, (profile.mannerScore / 4.5) * 100));

  const saveProfile = () => {
    onUpdateProfile({
      ...profile,
      name: editName.trim() || profile.name,
      major: editMajor.trim() || profile.major,
      studentYear: editYear.trim() || profile.studentYear,
      preferredZones: editZones.trim() || profile.preferredZones,
    });
    setShowEditProfile(false);
  };

  return (
    <div className="min-h-full bg-[#F5F6FB] pb-8">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-[#F5F6FB]/95 backdrop-blur-md px-4 pt-3.5 pb-2.5 flex items-center justify-between">
        <h1 className="text-[18px] font-extrabold text-slate-900 tracking-tight">
          My Campus Profile
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEditProfile(true)}
            aria-label="프로필 설정"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-white transition-colors"
          >
            <Settings className="w-[19px] h-[19px]" />
          </button>
          <button
            type="button"
            onClick={() => setShowVerifyCenter(true)}
            aria-label="학생증 인증 상태"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-sm"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-4 space-y-3.5">
        {/* Profile Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center text-[#4338CA] text-lg font-extrabold shrink-0">
                {profile.name.slice(0, 2)}
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-[#047857] text-white flex items-center justify-center border-2 border-white">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[17px] font-extrabold text-slate-900 truncate">
                    {profile.name}
                  </h2>
                  <ShieldCheck className="w-4 h-4 text-[#4338CA] shrink-0" />
                </div>
                <p className="text-[11.5px] font-medium text-slate-500 truncate mt-0.5">
                  {profile.preferredZones}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEditProfile(true)}
              className="px-3 py-1.5 rounded-xl bg-[#F3F4FA] hover:bg-slate-200/70 text-[11.5px] font-bold text-slate-700 flex items-center gap-1 shrink-0"
            >
              <Edit3 className="w-3 h-3" />
              편집
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11.5px] font-bold">
              🎓 {profile.major} {profile.studentYear}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#047857] text-white text-[11.5px] font-bold">
              <CheckCircle2 className="w-3 h-3" />
              @itc.ac.kr 인증 완료
            </span>
          </div>
        </section>

        {/* Campus Manner Score Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowMannerHelp(true)}
              className="flex items-center gap-1 text-[14.5px] font-extrabold text-slate-900"
            >
              <span>캠퍼스 매너학점</span>
              <HelpCircle className="w-4 h-4 text-slate-400" />
            </button>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFE4DC] text-[#C2410C] text-[11px] font-bold">
              <Award className="w-3 h-3" />
              캠퍼스 상위 8% 신뢰 학우
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-[30px] font-extrabold text-[#4338CA] leading-none tabular-nums">
                {profile.mannerScore.toFixed(2)}
              </span>
              <span className="text-[14px] font-bold text-slate-400 tabular-nums">/ 4.50</span>
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#4338CA] text-white text-[12px] font-bold">
              <Star className="w-3.5 h-3.5 fill-white" />
              A+ 최우수 등급
            </span>
          </div>

          {/* Gauge Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden relative">
              <div
                style={{ width: `${scorePct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#4338CA] via-[#6366F1] to-[#60A5FA]"
              />
            </div>
            <div className="flex items-center justify-between text-[10.5px] font-medium text-slate-400 tabular-nums">
              <span>F (0.0)</span>
              <span>B (3.0)</span>
              <span className="font-bold text-[#4338CA]">
                {profile.name.replace('인하공전', '')}님 {profile.mannerScore.toFixed(2)}
              </span>
              <span>A+ (4.5)</span>
            </div>
          </div>

          {/* 3 Metric Mini Cards */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-[#F5F6FB] rounded-xl p-2.5 text-center">
              <p className="text-[10.5px] font-semibold text-slate-500">재거래 희망률</p>
              <p className="text-[16px] font-extrabold text-[#4338CA] mt-0.5 tabular-nums">98%</p>
              <p className="text-[10px] text-slate-400 mt-0.5">학우 41명 추천</p>
            </div>
            <div className="bg-[#F5F6FB] rounded-xl p-2.5 text-center">
              <p className="text-[10.5px] font-semibold text-slate-500">평균 응답속도</p>
              <p className="text-[16px] font-extrabold text-[#EA580C] mt-0.5 tabular-nums">
                4분 이내
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">공강시간 즉시답변</p>
            </div>
            <div className="bg-[#F5F6FB] rounded-xl p-2.5 text-center">
              <p className="text-[10.5px] font-semibold text-slate-500">직거래·노쇼</p>
              <p className="text-[16px] font-extrabold text-[#047857] mt-0.5 tabular-nums">24회</p>
              <p className="text-[10px] text-slate-400 mt-0.5">노쇼 0건 (클린)</p>
            </div>
          </div>
        </section>

        {/* Manner Compliments Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-[14.5px] font-extrabold text-slate-900">학우들이 남긴 매너 칭찬</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11px] font-bold tabular-nums">
                44
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAllCompliments(true)}
              className="text-[11.5px] font-semibold text-slate-500 hover:text-slate-800 flex items-center"
            >
              전체보기 <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {MANNER_COMPLIMENTS.map((item) => (
              <div
                key={item.text}
                className="bg-[#F8F9FC] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-[12.5px]"
              >
                <span className="font-semibold text-slate-800">
                  <span className="mr-1.5">{item.emoji}</span>
                  {item.text}
                </span>
                <span className="font-extrabold text-[#4338CA] tabular-nums">{item.count}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#F3F4FA] rounded-xl p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4338CA]" />
                기계공학과 23 · 도서관 앞 직거래
              </span>
              <span className="text-slate-400">어제</span>
            </div>
            <p className="text-[12px] text-slate-600 leading-relaxed">
              &quot;수업 끝나고 바로 맞춰주셔서 감사했어요! 전공서적 필기감도 깨끗하고
              친절하십니다.&quot;
            </p>
          </div>
        </section>

        {/* My Campus Activity Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-1">
          <h3 className="text-[14.5px] font-extrabold text-slate-900 pb-2">
            나의 캠퍼스 거래 활동
          </h3>

          <button
            type="button"
            onClick={() => setActiveActivity('appointments')}
            className="w-full py-2.5 flex items-center justify-between hover:bg-slate-50 rounded-xl px-1 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#FFE4DC] text-[#EA580C] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-[13.5px] font-semibold text-slate-800">예정된 공강 직거래</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-[#EA580C] text-white text-[10.5px] font-bold">
                {appointmentBadgeText}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveActivity('selling')}
            className="w-full py-2.5 flex items-center justify-between hover:bg-slate-50 rounded-xl px-1 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
              <span className="text-[13.5px] font-semibold text-slate-800">판매 내역</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-extrabold text-[#4338CA] tabular-nums">
                {Math.max(mySellingListings.length, listings.length)}건
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveActivity('purchases')}
            className="w-full py-2.5 flex items-center justify-between hover:bg-slate-50 rounded-xl px-1 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#F1F5F9] text-slate-700 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-[13.5px] font-semibold text-slate-800">구매 내역</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-extrabold text-slate-800 tabular-nums">
                {MOCK_PURCHASE_HISTORY.length}건
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveActivity('likes')}
            className="w-full py-2.5 flex items-center justify-between hover:bg-slate-50 rounded-xl px-1 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
              <span className="text-[13.5px] font-semibold text-slate-800">관심 목록 (찜)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-extrabold text-slate-800 tabular-nums">
                {likedListings.length}개
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>
        </section>

        {/* Bottom Student ID Auto Verification Banner */}
        <button
          type="button"
          onClick={() => setShowVerifyCenter(true)}
          className="w-full bg-[#E8E6FF] hover:bg-[#DFDCFF] rounded-2xl p-4 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/70 text-[#4338CA] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[13px] font-extrabold text-[#3730A3]">
                인하공전 학생증 자동 인증센터
              </p>
              <p className="text-[11px] font-medium text-[#4338CA]">
                2학기 수강신청 학적 상태 유지 중
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#4338CA] shrink-0" />
        </button>
      </div>

      {/* Activity Detail Modal */}
      {activeActivity && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="w-full max-w-[430px] max-h-[80vh] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {activeActivity === 'appointments' && '예정된 공강 직거래'}
                {activeActivity === 'selling' && '판매 내역'}
                {activeActivity === 'purchases' && '구매 내역'}
                {activeActivity === 'likes' && '관심 목록 (찜)'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveActivity(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto py-3 space-y-2.5">
              {activeActivity === 'appointments' && (
                <>
                  {appointments.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-[#FFF7ED] space-y-2">
                      <p className="text-xs font-extrabold text-[#EA580C]">
                        기본 예약 일정 · 오늘 14:50 · 7호관 앞
                      </p>
                      <p className="text-xs text-slate-600">
                        채팅방에서 공강 약속을 확정하면 이곳에 실시간으로 표시됩니다.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveActivity(null);
                          onGoChat();
                        }}
                        className="px-3 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
                      >
                        채팅 약속 위젯 열기
                      </button>
                    </div>
                  ) : (
                    appointments.map((apt) => (
                      <div
                        key={apt.id}
                        onClick={() => {
                          setActiveActivity(null);
                          onGoChat();
                        }}
                        className="p-3.5 rounded-2xl bg-[#FFF7ED] border border-orange-200 cursor-pointer space-y-1"
                      >
                        <p className="text-xs font-extrabold text-[#EA580C]">
                          {apt.appointment_time || '오늘 14:50'} ·{' '}
                          {apt.appointment_zone || '7호관 앞'}
                        </p>
                        <p className="text-xs text-slate-700">{apt.content}</p>
                      </div>
                    ))
                  )}
                </>
              )}

              {activeActivity === 'selling' &&
                listings.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setActiveActivity(null);
                      onSelectListing(item);
                    }}
                    className="p-3 rounded-2xl bg-[#F8F9FC] flex items-center gap-3 cursor-pointer hover:bg-[#EEF2FF]"
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      <p className="text-sm font-extrabold text-[#4338CA] tabular-nums">
                        {item.price_krw.toLocaleString()}원
                      </p>
                      <p className="text-[11px] text-slate-500">{item.campus_zone}</p>
                    </div>
                  </div>
                ))}

              {activeActivity === 'purchases' &&
                MOCK_PURCHASE_HISTORY.map((buy) => (
                  <div
                    key={buy.id}
                    className="p-3 rounded-2xl bg-[#F8F9FC] flex items-center gap-3"
                  >
                    <img
                      src={buy.image_url}
                      alt={buy.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{buy.title}</p>
                      <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {buy.price_krw.toLocaleString()}원
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {buy.campus_zone} · {buy.date} 거래완료
                      </p>
                    </div>
                  </div>
                ))}

              {activeActivity === 'likes' && (
                <>
                  {likedListings.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">
                      아직 찜한 캠퍼스 매물이 없어요.
                    </p>
                  ) : (
                    likedListings.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setActiveActivity(null);
                          onSelectListing(item);
                        }}
                        className="p-3 rounded-2xl bg-[#F8F9FC] flex items-center gap-3 cursor-pointer hover:bg-[#EEF2FF]"
                      >
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                          <p className="text-sm font-extrabold text-rose-600 tabular-nums">
                            {item.price_krw.toLocaleString()}원
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.campus_zone} · 관심 {item.likes_count}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">캠퍼스 프로필 편집</h3>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">닉네임</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl bg-[#F5F6FB] px-3 py-2.5 font-semibold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">학과</label>
                  <input
                    type="text"
                    value={editMajor}
                    onChange={(e) => setEditMajor(e.target.value)}
                    className="w-full rounded-xl bg-[#F5F6FB] px-3 py-2.5 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">학번</label>
                  <input
                    type="text"
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full rounded-xl bg-[#F5F6FB] px-3 py-2.5 font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">선호 직거래 안내</label>
                <input
                  type="text"
                  value={editZones}
                  onChange={(e) => setEditZones(e.target.value)}
                  className="w-full rounded-xl bg-[#F5F6FB] px-3 py-2.5 font-semibold"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={saveProfile}
              className="w-full py-3 rounded-xl bg-[#4338CA] text-white text-xs font-bold"
            >
              저장하기
            </button>
          </div>
        </div>
      )}

      {/* Manner Help / Compliments / Verify Modals */}
      {(showMannerHelp || showAllCompliments || showVerifyCenter) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {showMannerHelp && '캠퍼스 매너학점 기준'}
                {showAllCompliments && '학우 매너 칭찬 전체보기'}
                {showVerifyCenter && '인하공전 학생증 자동 인증센터'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowMannerHelp(false);
                  setShowAllCompliments(false);
                  setShowVerifyCenter(false);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {showMannerHelp && (
              <p className="text-xs text-slate-600 leading-relaxed">
                기본 학점 B+(3.50)에서 시작해 공강 직거래 시간 준수, 빠른 채팅 응답, 인하안심결제
                거래 완료 시 최대 4.50 A+까지 상승합니다. 노쇼 발생 시 즉시 차감됩니다.
              </p>
            )}

            {showAllCompliments && (
              <div className="space-y-2">
                {MANNER_COMPLIMENTS.map((c) => (
                  <div
                    key={c.text}
                    className="p-2.5 rounded-xl bg-[#F5F6FB] flex justify-between text-xs font-semibold"
                  >
                    <span>
                      {c.emoji} {c.text}
                    </span>
                    <span className="text-[#4338CA] font-bold tabular-nums">{c.count}명</span>
                  </div>
                ))}
              </div>
            )}

            {showVerifyCenter && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 font-semibold">
                  ✅ {profile.emailId}@itc.ac.kr · {profile.major} {profile.studentYear} 재학 상태가
                  정상 인증되어 있습니다.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowVerifyCenter(false);
                    onGoOnboarding();
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#EEF2FF] text-[#4338CA] font-bold"
                >
                  인증 화면으로 이동 / 재인증하기
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
