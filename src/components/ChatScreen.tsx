import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Clock,
  GraduationCap,
  Handshake,
  Lightbulb,
  MapPin,
  MoreVertical,
  Plus,
  Send,
  Shield,
  Smile,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { fileToDataUrl } from '../lib/supabase';
import { ChatMessage, Listing, UserProfile } from '../types/market';

interface ChatScreenProps {
  listing: Listing;
  profile: UserProfile;
  messages: ChatMessage[];
  initialZone?: string;
  onBack: () => void;
  onGoMy: () => void;
  onSendMessage: (
    content: string,
    options?: {
      is_appointment_card?: boolean;
      appointment_time?: string | null;
      appointment_zone?: string | null;
    }
  ) => Promise<void>;
}

const RECOMMENDED_SLOTS = [
  { id: 'slot-1', title: '오늘 12:10 점심 공강', tag: '학식/휴게 시간' },
  { id: 'slot-2', title: '오늘 14:50 6교시 후 공강', tag: '맞춤 선택' },
  { id: 'slot-3', title: '내일 11:00 오전 공강', tag: '2교시 직후' },
];

const SAFE_CHAT_ZONES = ['7호관 앞 · CCTV 안심', '도서관 앞 광장', '학생회관 1층 로비'];

export function ChatScreen({
  listing,
  profile,
  messages,
  initialZone,
  onBack,
  onGoMy,
  onSendMessage,
}: ChatScreenProps) {
  const [selectedSlot, setSelectedSlot] = useState(RECOMMENDED_SLOTS[1].title);
  const [selectedZone, setSelectedZone] = useState(
    initialZone?.includes('도서관')
      ? '도서관 앞 광장'
      : initialZone?.includes('학생회관')
      ? '학생회관 1층 로비'
      : SAFE_CHAT_ZONES[0]
  );
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSendText = async (textOverride?: string) => {
    const content = (textOverride ?? inputText).trim();
    if (!content || isSending) return;
    if (!textOverride) setInputText('');
    setIsSending(true);
    await onSendMessage(content, {
      is_appointment_card: false,
      appointment_time: null,
      appointment_zone: null,
    });
    setIsSending(false);
  };

  const handleConfirmAppointment = async () => {
    if (isSending) return;
    setIsSending(true);
    const shortTime = selectedSlot.replace(' 점심 공강', '').replace(' 6교시 후 공강', '').replace(' 오전 공강', '');
    const shortZone = selectedZone.replace(' · CCTV 안심', '');
    await onSendMessage(`${shortTime} · ${shortZone} 직거래 약속이 확정되었어요!`, {
      is_appointment_card: true,
      appointment_time: shortTime,
      appointment_zone: shortZone,
    });
    setIsSending(false);
  };

  const handlePhotoSend = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    await onSendMessage(`[사진 첨부] ${file.name}|${dataUrl}`, {
      is_appointment_card: false,
      appointment_time: null,
      appointment_zone: null,
    });
  };

  const shortTimeBtn = selectedSlot
    .replace(' 점심 공강', '')
    .replace(' 6교시 후 공강', '')
    .replace(' 오전 공강', '');
  const shortZoneBtn = selectedZone.replace(' · CCTV 안심', '');

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const hours = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const period = hours >= 12 ? '오후' : '오전';
    const displayHour = hours % 12 === 0 ? 12 : hours % 12;
    return `${period} ${displayHour}:${mins}`;
  };

  return (
    <div className="min-h-full bg-[#F5F6FB] flex flex-col pb-32">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-100 px-4 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[16.5px] font-bold text-slate-900">Chat Scheduler</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">실시간 연동</span>
            <button
              type="button"
              onClick={onGoMy}
              aria-label="마이 페이지"
              className="w-8 h-8 rounded-full bg-[#4338CA] text-white flex items-center justify-center"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Seller Info Row */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#047857] border-2 border-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-extrabold text-slate-900 truncate">
                  {listing.seller_name}
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#EEF2FF] text-[#4338CA] text-[10.5px] font-bold tabular-nums shrink-0">
                  <Star className="w-2.5 h-2.5 fill-[#4338CA]" />
                  {listing.manner_score.toFixed(2)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {listing.seller_major}학번 · 재학생 인증
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleConfirmAppointment}
              aria-label="일정 확정"
              className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-indigo-50 hover:text-[#4338CA]"
            >
              <Calendar className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="채팅 옵션"
              onClick={() => setShowEmojiBar((p) => !p)}
              className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listing Compact Strip */}
        <div className="flex items-center justify-between gap-2.5 bg-[#F8F9FC] rounded-xl p-2 border border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={listing.image_url}
              alt={listing.title}
              className="w-10 h-10 rounded-lg object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-slate-900 truncate">{listing.title}</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-extrabold text-slate-900 tabular-nums">
                  {listing.price_krw.toLocaleString()}원
                </span>
                <span className="text-[10.5px] text-slate-400 tabular-nums">
                  정가 {listing.original_price_krw.toLocaleString()}원
                </span>
              </div>
            </div>
          </div>
          {listing.is_safe_pay && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#D1FAE5] text-[#047857] text-[10px] font-bold shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              인하안심결제 가능
            </span>
          )}
        </div>
      </header>

      {/* Chat Stream */}
      <div className="px-4 pt-3 space-y-3">
        <div className="flex justify-center">
          <span className="px-3 py-1 rounded-full bg-slate-200/70 text-[11px] font-semibold text-slate-600">
            오늘 공강 직거래 대화
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.sender_name === profile.name;

          if (msg.is_appointment_card) {
            return (
              <div
                key={msg.id}
                className="bg-white rounded-2xl p-3.5 border border-orange-200 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#EA580C]">
                    <Handshake className="w-4 h-4" />
                    공강 직거래 약속 확정 카드
                  </span>
                  <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums">
                    {formatTime(msg.created_at)}
                  </span>
                </div>
                <div className="bg-[#FFF7ED] rounded-xl p-3 space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    시간: {msg.appointment_time || shortTimeBtn}
                  </p>
                  <p className="font-bold text-[#4338CA]">
                    장소: {msg.appointment_zone || shortZoneBtn} (CCTV 안심존)
                  </p>
                </div>
                <p className="text-[11px] text-slate-500">
                  약속 10분 전 푸시 알림이 발송되며 Supabase에 안전하게 기록되었습니다.
                </p>
              </div>
            );
          }

          if (msg.content.startsWith('[사진 첨부] ')) {
            const [, payload] = msg.content.split('[사진 첨부] ');
            const [fileName, imgSrc] = payload.split('|');
            return (
              <div key={msg.id} className="flex flex-col items-end gap-1">
                <div className="max-w-[75%] rounded-2xl overflow-hidden bg-[#4338CA] p-1.5 shadow-sm">
                  <img
                    src={imgSrc}
                    alt={fileName}
                    className="w-48 h-36 object-cover rounded-xl"
                  />
                </div>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {formatTime(msg.created_at)}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              {isMe && (
                <span className="text-[10px] text-slate-400 tabular-nums pb-1">
                  {formatTime(msg.created_at)}
                </span>
              )}
              <div
                className={`max-w-[78%] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
                  isMe
                    ? 'bg-[#4338CA] text-white rounded-2xl rounded-tr-xs'
                    : 'bg-white text-slate-800 rounded-2xl rounded-tl-xs border border-slate-100'
                }`}
              >
                {msg.content}
              </div>
              {!isMe && (
                <span className="text-[10px] text-slate-400 tabular-nums pb-1">
                  {formatTime(msg.created_at)}
                </span>
              )}
            </div>
          );
        })}

        {/* Mutual Free Slots Pill */}
        <div className="flex justify-center pt-1">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8E6FF] text-[#4338CA] text-[11.5px] font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            서로 비는 공강 시간 3개를 찾았어요
          </span>
        </div>

        {/* 공강 시간 직거래 약속 잡기 Widget */}
        <div className="bg-white rounded-2xl border-t-4 border-[#4338CA] p-4 shadow-[0_4px_16px_rgba(15,23,42,0.05)] space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-extrabold text-slate-900">
                공강 시간 직거래 약속 잡기
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10.5px] font-bold">
              실시간 연동
            </span>
          </div>

          <div className="bg-[#F3F4FA] rounded-xl p-3 flex items-start gap-2">
            <Lightbulb className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-slate-600 leading-snug">
              인하공전 거래의 <strong className="font-bold text-slate-900">86%</strong>가 공강 10분
              내에 성사돼요. 부담 없이 시간을 선택해 보세요.
            </p>
          </div>

          {/* Recommended Slots */}
          <div className="space-y-2">
            <p className="text-[11.5px] font-bold text-slate-600 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              추천 공강 슬롯
            </p>
            {RECOMMENDED_SLOTS.map((slot) => {
              const active = selectedSlot === slot.title;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlot(slot.title)}
                  className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-[12.5px] border transition-all ${
                    active
                      ? 'bg-[#4338CA] border-[#4338CA] text-white font-bold shadow-sm'
                      : 'bg-[#F8F9FC] border-slate-200/80 text-slate-800 font-semibold hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {active && <CheckCircle2 className="w-4 h-4 text-white" />}
                    <span>{slot.title}</span>
                  </span>
                  <span
                    className={`text-[10.5px] px-2 py-0.5 rounded-md ${
                      active ? 'bg-white/20 text-white' : 'text-slate-400'
                    }`}
                  >
                    {slot.tag}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Safe Direct Trade Zones */}
          <div className="space-y-2">
            <p className="text-[11.5px] font-bold text-slate-600 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              안심 직거래 존 (CCTV 보장)
            </p>
            <div className="flex flex-wrap gap-2">
              {SAFE_CHAT_ZONES.map((zone) => {
                const active = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`px-3 py-1.5 rounded-full text-[11.5px] flex items-center gap-1 border transition-all ${
                      active
                        ? 'bg-[#4338CA] border-[#4338CA] text-white font-bold'
                        : 'bg-[#F3F4FA] border-slate-200 text-slate-700 font-medium'
                    }`}
                  >
                    {active && <MapPin className="w-3 h-3" />}
                    <span>{zone}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Push Check-in Notice */}
          <div className="bg-[#F3F4FA] rounded-xl px-3 py-2.5 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#047857] shrink-0" />
            <p className="text-[11px] text-slate-600 font-medium">
              약속 10분 전 자동 푸시 알림 및 현장 도착 체크인이 지원됩니다.
            </p>
          </div>

          {/* Orange Confirm CTA */}
          <button
            type="button"
            disabled={isSending}
            onClick={handleConfirmAppointment}
            className="w-full py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] text-white text-[13.5px] font-bold shadow-md shadow-orange-600/25 flex items-center justify-center gap-2 transition-all"
          >
            <Handshake className="w-4 h-4" />
            <span>
              {shortTimeBtn} · {shortZoneBtn} 약속 확정하기
            </span>
          </button>
        </div>

        <div ref={bottomRef} />
      </div>

      {/* Fixed Bottom Composer */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2">
        {showEmojiBar && (
          <div className="flex items-center gap-2 pb-1 overflow-x-auto no-scrollbar">
            {['🙌 네 좋아요!', '📍 지금 도착했어요', '💳 안심결제 완료!', '👍 감사합니다'].map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    handleSendText(preset);
                    setShowEmojiBar(false);
                  }}
                  className="px-3 py-1 rounded-full bg-indigo-50 text-[#4338CA] text-xs font-semibold whitespace-nowrap"
                >
                  {preset}
                </button>
              )
            )}
          </div>
        )}

        {/* Quick Reply Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleSendText('10분 뒤 7호관 앞 가능해요')}
            className="px-2.5 py-1.5 rounded-full bg-[#F3F4FA] hover:bg-indigo-50 text-[11px] font-semibold text-slate-700 whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <Send className="w-3 h-3 text-[#4338CA]" />
            10분 뒤 7호관 앞 가능해요
          </button>
          <button
            type="button"
            onClick={() => handleSendText('인하 안심결제로 요청드려도 될까요?')}
            className="px-2.5 py-1.5 rounded-full bg-[#F3F4FA] hover:bg-emerald-50 text-[11px] font-semibold text-slate-700 whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <Shield className="w-3 h-3 text-[#047857]" />
            안심결제 요청하기
          </button>
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-full bg-[#F3F4FA] hover:bg-slate-200 text-[11px] font-semibold text-slate-700 whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <Camera className="w-3 h-3 text-slate-600" />
            사진 전송
          </button>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoSend}
          className="hidden"
        />

        {/* Input Row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            aria-label="사진 첨부"
            className="w-9 h-9 rounded-full bg-[#F3F4FA] text-slate-600 flex items-center justify-center shrink-0 hover:bg-slate-200"
          >
            <Plus className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center bg-[#F3F4FA] rounded-full px-3.5 py-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendText();
              }}
              placeholder="메시지를 입력하세요"
              className="w-full bg-transparent text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowEmojiBar((prev) => !prev)}
              aria-label="이모티콘"
              className="text-slate-500 hover:text-[#4338CA] ml-1.5"
            >
              <Smile className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSendText()}
            aria-label="메시지 전송"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0 hover:bg-[#3730A3] shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
