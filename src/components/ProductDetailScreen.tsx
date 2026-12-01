import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  MapPin,
  MoreVertical,
  Share2,
  Shield,
  User,
  Video,
  X,
} from 'lucide-react';
import { CAMPUS_ZONES } from '../data/mockData';
import { Listing } from '../types/market';

interface ProductDetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (listingId: string) => void;
  onStartChat: (listing: Listing, selectedZone: string) => void;
  onGoMy: () => void;
}

export function ProductDetailScreen({
  listing,
  isLiked,
  onBack,
  onToggleLike,
  onStartChat,
  onGoMy,
}: ProductDetailScreenProps) {
  const images =
    listing.image_urls && listing.image_urls.length > 0
      ? listing.image_urls
      : [listing.image_url];

  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [selectedZone, setSelectedZone] = useState<string>(
    CAMPUS_ZONES.find((z) => z.label.includes(listing.campus_zone))?.label ||
      '7호관 앞 (도보 2분)'
  );
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reserveConfirmed, setReserveConfirmed] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const discountPct =
    listing.original_price_krw > listing.price_krw
      ? Math.round(
          ((listing.original_price_krw - listing.price_krw) / listing.original_price_krw) * 100
        )
      : 0;

  const handleShare = () => {
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  return (
    <div className="min-h-full bg-[#F5F6FB] flex flex-col pb-24">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-[#F5F6FB]/95 backdrop-blur-md px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-800 hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17px] font-bold text-slate-900">Product Detail</h1>
        </div>
        <button
          type="button"
          onClick={onGoMy}
          aria-label="마이 페이지"
          className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-sm"
        >
          <User className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 space-y-3">
        {/* Multi-image Carousel */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-200 aspect-[4/3] shadow-sm">
          <img
            src={images[currentImageIdx]}
            alt={`${listing.title} 이미지 ${currentImageIdx + 1}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />

          {/* Top Left Condition Badge */}
          <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs rounded-full px-3 py-1.5 shadow-sm flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
            <span className="text-[11.5px] font-bold text-slate-800">
              {listing.condition_badge}
            </span>
          </div>

          {/* Top Right Actions */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleShare}
              aria-label="공유하기"
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-700 shadow-sm hover:bg-white"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowReserveModal(true)}
              aria-label="더보기"
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-700 shadow-sm hover:bg-white"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          {/* Left / Right Controls */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setCurrentImageIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1))
                }
                aria-label="이전 사진"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentImageIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1))
                }
                aria-label="다음 사진"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Bottom Dots & Counter */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentImageIdx(idx)}
                aria-label={`${idx + 1}번 이미지`}
                className={`h-2 rounded-full transition-all ${
                  idx === currentImageIdx ? 'w-4 bg-white' : 'w-2 bg-white/55'
                }`}
              />
            ))}
          </div>
          <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-semibold tabular-nums">
            {currentImageIdx + 1} / {images.length}
          </div>
        </div>

        {/* Urgency Strip */}
        <div className="bg-[#FFE4DC] rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-[#B45309]">
          <Flame className="w-4 h-4 text-[#EA580C] shrink-0" />
          <p className="text-[11.5px] font-medium text-[#9A3412] leading-snug">
            지금 <strong className="font-bold">14명</strong>이 보는 중 ·{' '}
            <strong className="font-bold">3명</strong> 채팅 진행 중 · 오늘{' '}
            <strong className="font-bold">14:50</strong> {selectedZone.replace(' (도보 2분)', '')}{' '}
            즉시 수령 가능
          </p>
        </div>

        {/* Seller Info Card */}
        <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-[#4338CA] font-extrabold text-sm shrink-0">
              {listing.seller_name.slice(0, 1)}
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#047857] text-white flex items-center justify-center border-2 border-white">
                <CheckCircle2 className="w-2.5 h-2.5" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-bold text-slate-900 truncate">
                  {listing.seller_name}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-[#047857] text-[10px] font-bold shrink-0">
                  재학생 인증
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                @itc.ac.kr 인증 · {listing.seller_major}
              </p>
              <p className="text-[11px] font-medium text-slate-400">캠퍼스 직거래 18회</p>
            </div>
          </div>

          <div className="bg-[#EEF2FF] rounded-xl px-2.5 py-1.5 text-right shrink-0">
            <p className="text-[10px] font-semibold text-slate-500">매너학점</p>
            <p className="text-[12.5px] font-extrabold text-[#4338CA] tabular-nums">
              {listing.manner_score.toFixed(2)} / 4.50 A+
            </p>
          </div>
        </div>

        {/* Product Title, Price & Description */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-2.5">
          <h2 className="text-[17px] font-extrabold text-slate-900 leading-snug">
            {listing.title}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[22px] font-extrabold text-slate-900 tabular-nums">
              {listing.price_krw.toLocaleString()}원
            </span>
            {discountPct > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[11.5px] font-bold tabular-nums">
                정가 {listing.original_price_krw.toLocaleString()}원 대비 {discountPct}% 절약
              </span>
            )}
          </div>
          <p className="text-[13px] text-slate-600 leading-relaxed pt-1 whitespace-pre-line">
            {listing.description}
          </p>
        </div>

        {/* Campus Safe Zone Selector */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-bold text-slate-900">인하공전 안전거래 구역 선택</h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#047857] text-[10.5px] font-bold shrink-0">
              <Video className="w-3 h-3" />
              CCTV·유동인구 안심
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {CAMPUS_ZONES.map((zone) => {
              const active = selectedZone === zone.label;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZone(zone.label)}
                  className={`py-2.5 px-3 rounded-xl text-[12px] flex items-center justify-center gap-1.5 border transition-all ${
                    active
                      ? 'bg-[#EEF2FF] border-[#4338CA] text-[#4338CA] font-bold shadow-xs'
                      : 'bg-[#F8F9FC] border-slate-100 text-slate-700 font-medium hover:bg-slate-100'
                  }`}
                >
                  <MapPin className={`w-3.5 h-3.5 ${active ? 'text-[#4338CA]' : 'text-slate-400'}`} />
                  <span className="truncate">{zone.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inha Safe Pay Protection Box */}
        <div className="bg-[#E8E6FF] rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-[13.5px] font-bold text-slate-900">인하안심결제 보호 적용</h4>
            <p className="text-[12px] text-[#3730A3] leading-relaxed mt-0.5">
              캠퍼스 안전거래 구역에서 물건 상태를 직접 확인하고 구매 확정할 때까지 결제 대금이
              안전하게 보관됩니다.
            </p>
          </div>
        </div>
      </div>

      {/* Share Toast */}
      {shareToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg">
          상품 링크가 클립보드에 복사되었어요!
        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onToggleLike(listing.id)}
          aria-label="관심 상품 찜하기"
          className="flex flex-col items-center justify-center min-w-[44px] h-11 text-slate-600 hover:text-rose-500 transition-colors"
        >
          <Heart
            className={`w-5 h-5 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
          />
          <span className="text-[11px] font-bold tabular-nums">{listing.likes_count}</span>
        </button>

        <button
          type="button"
          onClick={() => onStartChat(listing, selectedZone)}
          className="px-4 h-11 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-[13.5px] font-bold hover:bg-indigo-100 transition-colors whitespace-nowrap"
        >
          채팅하기
        </button>

        <button
          type="button"
          onClick={() => {
            setReserveConfirmed(false);
            setShowReserveModal(true);
          }}
          className="flex-1 h-11 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-[13.5px] font-bold shadow-md shadow-indigo-600/20 transition-colors whitespace-nowrap"
        >
          안전거래 구역 예약·결제
        </button>
      </div>

      {/* Safe Pay Reservation Modal */}
      {showReserveModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">인하안심결제 · 구역 예약</h3>
              <button
                type="button"
                onClick={() => setShowReserveModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reserveConfirmed ? (
              <div className="py-4 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-[#047857] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <p className="text-base font-bold text-slate-900">안전거래 구역 예약 완료!</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  선택하신 <strong>{selectedZone}</strong> 구역으로 에스크로 안심결제 예약이
                  접수되었습니다. 채팅방에서 공강 시간을 바로 확정해 보세요.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowReserveModal(false);
                    onStartChat(listing, selectedZone);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#4338CA] text-white text-sm font-bold"
                >
                  채팅방에서 공강 약속 잡기
                </button>
              </div>
            ) : (
              <>
                <div className="bg-[#F5F6FB] rounded-2xl p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">거래 물품</span>
                    <span className="font-bold text-slate-900 truncate max-w-[200px]">
                      {listing.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">선택 안전구역</span>
                    <span className="font-bold text-[#4338CA]">{selectedZone}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200">
                    <span className="font-bold text-slate-700">안심결제 예치 금액</span>
                    <span className="text-base font-extrabold text-slate-900 tabular-nums">
                      {listing.price_krw.toLocaleString()}원
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReserveConfirmed(true)}
                  className="w-full py-3.5 rounded-xl bg-[#4338CA] text-white text-sm font-bold"
                >
                  {listing.price_krw.toLocaleString()}원 인하안심결제 예약하기
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
