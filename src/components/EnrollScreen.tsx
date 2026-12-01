import { ChangeEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  Barcode,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Eye,
  ImagePlus,
  Lightbulb,
  MapPin,
  Navigation,
  Shield,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_CATEGORIES,
  ENROLL_ZONES,
  FREE_TIME_SLOT_OPTIONS,
  ISBN_BOOK_PRESETS,
} from '../data/mockData';
import { CreateListingPayload, uploadItemImage } from '../lib/supabase';
import { Listing, UserProfile } from '../types/market';

interface EnrollScreenProps {
  profile: UserProfile;
  onBack: () => void;
  onGoMy: () => void;
  onSubmitListing: (payload: CreateListingPayload) => Promise<Listing>;
}

interface UploadedPhoto {
  id: string;
  url: string;
  isUploading: boolean;
}

export function EnrollScreen({
  profile,
  onBack,
  onGoMy,
  onSubmitListing,
}: EnrollScreenProps) {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([
    { id: 'seed-1', url: '/images/casio-calc.svg', isUploading: false },
    { id: 'seed-2', url: '/images/c-concert-2.svg', isUploading: false },
  ]);
  const [category, setCategory] = useState<string>('전공서적');
  const [title, setTitle] = useState('공학용 계산기 카시오 fx-570EX (케이스 포함)');
  const [priceStr, setPriceStr] = useState('18000');
  const [originalPrice, setOriginalPrice] = useState(32000);
  const [acceptOffers, setAcceptOffers] = useState(true);
  const [description, setDescription] = useState(
    '기계과 실습 수업 때 1학기만 소중히 썼습니다. 액정 필름 붙여져 있고 배터리 충분합니다! 7호관 사물함 앞에서 언제든 직거래 가능해요 :)'
  );
  const [selectedZones, setSelectedZones] = useState<string[]>(['7호관 앞', '도서관 앞']);
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>([
    '점심 공강 (12:00~13:00)',
    '오후 공강 (14:50~16:00)',
  ]);
  const [isSafePay, setIsSafePay] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPhotoSourceMenu, setShowPhotoSourceMenu] = useState(false);
  const [showIsbnModal, setShowIsbnModal] = useState(false);
  const [isbnScanning, setIsbnScanning] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [draftToast, setDraftToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const isbnCameraRef = useRef<HTMLInputElement>(null);

  const numericPrice = Math.max(0, Number(priceStr.replace(/[^0-9]/g, '')) || 0);
  const suggestedMin = Math.max(1000, Math.round((numericPrice * 0.88) / 1000) * 1000);
  const suggestedMax = Math.max(suggestedMin + 1000, Math.round((numericPrice * 1.06) / 1000) * 1000);

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setShowPhotoSourceMenu(false);
    if (files.length === 0) return;

    const remaining = 10 - photos.length;
    const filesToProcess = files.slice(0, remaining);

    for (const file of filesToProcess) {
      const tempId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const tempPreview = URL.createObjectURL(file);
      setPhotos((prev) => [...prev, { id: tempId, url: tempPreview, isUploading: true }]);

      const { url } = await uploadItemImage(file);
      setPhotos((prev) =>
        prev.map((p) => (p.id === tempId ? { ...p, url, isUploading: false } : p))
      );
      URL.revokeObjectURL(tempPreview);
    }
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePromoteCover = (index: number) => {
    if (index === 0) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(index, 1);
      return [picked, ...copy];
    });
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone)
        ? prev.length > 1
          ? prev.filter((z) => z !== zone)
          : prev
        : [...prev, zone]
    );
  };

  const toggleTimeSlot = (slot: string) => {
    setSelectedTimeSlots((prev) =>
      prev.includes(slot)
        ? prev.length > 1
          ? prev.filter((s) => s !== slot)
          : prev
        : [...prev, slot]
    );
  };

  const applyIsbnPreset = (presetIdx: number) => {
    setIsbnScanning(true);
    setTimeout(() => {
      const preset = ISBN_BOOK_PRESETS[presetIdx] || ISBN_BOOK_PRESETS[0];
      setCategory(preset.category);
      setTitle(preset.title);
      setPriceStr(String(preset.price_krw));
      setOriginalPrice(preset.original_price_krw);
      setDescription(preset.description);
      setIsbnScanning(false);
      setShowIsbnModal(false);
    }, 750);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }
    if (numericPrice <= 0) {
      setErrorMsg('판매 가격을 입력해 주세요.');
      return;
    }
    if (photos.some((p) => p.isUploading)) {
      setErrorMsg('사진 업로드가 완료될 때까지 잠시만 기다려 주세요.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    const finalImageUrls =
      photos.length > 0 ? photos.map((p) => p.url) : ['/images/c-concert.svg'];

    await onSubmitListing({
      title: title.trim(),
      price_krw: numericPrice,
      original_price_krw:
        originalPrice > numericPrice ? originalPrice : Math.round(numericPrice * 1.6),
      category,
      condition_badge: '상태 A+ · 직거래 검수 완료',
      description: description.trim() || '인하공전 교내 안전구역에서 직거래 가능합니다.',
      seller_name: profile.name,
      seller_major: `${profile.major} ${profile.studentYear.replace('학번', '')}`,
      manner_score: profile.mannerScore,
      campus_zone: selectedZones[0] || '7호관 앞',
      free_time_slots: selectedTimeSlots,
      urgency_badge: '방금 등록 · 오늘 공강 가능',
      likes_count: 0,
      is_safe_pay: isSafePay,
      image_url: finalImageUrls[0],
      image_urls: finalImageUrls,
    });

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-full bg-[#F5F6FB] flex flex-col pb-24">
      {/* Top Header */}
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
          <h1 className="text-[17px] font-bold text-slate-900">Sell Item</h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setDraftToast(true);
              setTimeout(() => setDraftToast(false), 1800);
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            임시저장
          </button>
          <button
            type="button"
            onClick={onGoMy}
            aria-label="마이 페이지"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-sm"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-4 space-y-3.5">
        {/* ISBN Smart Registration Banner */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center shrink-0">
              <Barcode className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold text-[#4338CA]">
                인하공전 학우 전용 스마트 등록
              </p>
              <p className="text-[14px] font-extrabold text-slate-900 leading-snug mt-0.5">
                다 본 전공서적, <span className="text-[#4338CA]">7호관 앞</span>에서{' '}
                <span className="text-[#4338CA]">10분</span> 만에 현금화하세요!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowIsbnModal(true)}
            className="w-full py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>ISBN 바코드 10초 자동입력</span>
            <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
          </button>
        </div>

        {/* Photo Upload Card */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[13.5px] font-bold text-slate-900">
              물품 사진 등록 <span className="text-rose-500">*</span>
            </p>
            <span className="text-[11px] font-medium text-slate-400">
              클릭하여 대표 사진 변경
            </span>
          </div>

          {/* Hidden File Inputs (Camera + Gallery) */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />

          <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {/* Upload Trigger Tile */}
            <button
              type="button"
              onClick={() => {
                if (photos.length >= 10) return;
                setShowPhotoSourceMenu(true);
              }}
              className="w-[78px] h-[78px] rounded-xl bg-[#F3F4FA] border border-dashed border-indigo-200 flex flex-col items-center justify-center gap-1 text-[#4338CA] shrink-0 hover:bg-[#EAEBF8] transition-colors"
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-[11px] font-bold tabular-nums">{photos.length} / 10</span>
            </button>

            {/* Uploaded Thumbnails */}
            {photos.map((photo, idx) => (
              <div
                key={photo.id}
                onClick={() => handlePromoteCover(idx)}
                className="relative w-[78px] h-[78px] rounded-xl overflow-hidden bg-slate-100 shrink-0 cursor-pointer border border-slate-200/70 group"
              >
                <img
                  src={photo.url}
                  alt={`등록 사진 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {photo.isUploading && (
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePhoto(photo.id);
                  }}
                  aria-label="사진 삭제"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black"
                >
                  <X className="w-3 h-3" />
                </button>

                {idx === 0 && (
                  <div className="absolute bottom-0 inset-x-0 bg-[#4338CA] text-white text-[10px] font-bold text-center py-0.5">
                    대표사진
                  </div>
                )}
              </div>
            ))}

            {/* Helpful Tip Card */}
            <div className="min-w-[116px] h-[78px] rounded-xl bg-[#F8F9FC] border border-slate-100 px-2.5 flex items-center justify-center text-center shrink-0">
              <p className="text-[10.5px] text-slate-500 leading-snug font-medium">
                상세 흠집이나 구성품을 함께 찍으면 3배 빨리 팔려요!
              </p>
            </div>
          </div>
        </div>

        {/* Form Details Card */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-4">
          {/* Category Selection */}
          <div>
            <p className="text-[12.5px] font-bold text-slate-700 mb-2">카테고리 선택</p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {CAMPUS_CATEGORIES.filter((c) => c !== '전체').map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1 transition-all ${
                      active
                        ? 'bg-[#4338CA] text-white shadow-xs'
                        : 'bg-[#F3F4FA] text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {cat === '전공서적' && <BookOpen className="w-3.5 h-3.5" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title Input */}
          <div>
            <label htmlFor="item-title" className="block text-[12.5px] font-bold text-slate-700 mb-1.5">
              글 제목
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="전공서적명, 기자재 모델명을 입력하세요"
              className="w-full bg-[#F3F4FA] rounded-xl px-3.5 py-3 text-[13.5px] font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4338CA]/30 focus:bg-white transition-all"
            />
          </div>

          {/* Price Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="item-price" className="text-[12.5px] font-bold text-slate-700">
                판매 가격
              </label>
              <button
                type="button"
                onClick={() => setAcceptOffers((prev) => !prev)}
                className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600"
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                    acceptOffers ? 'bg-[#4338CA] text-white' : 'border border-slate-300 bg-white'
                  }`}
                >
                  {acceptOffers && <span className="text-[10px]">✓</span>}
                </span>
                가격 제안 받기
              </button>
            </div>

            <div className="flex items-center bg-[#F3F4FA] rounded-xl px-3.5 py-3 focus-within:ring-2 focus-within:ring-[#4338CA]/30 focus-within:bg-white transition-all">
              <span className="text-[15px] font-bold text-slate-500 mr-2">₩</span>
              <input
                id="item-price"
                type="text"
                inputMode="numeric"
                value={numericPrice > 0 ? numericPrice.toLocaleString() : ''}
                onChange={(e) => setPriceStr(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0"
                className="w-full bg-transparent text-[16px] font-extrabold text-slate-900 focus:outline-none tabular-nums"
              />
              <span className="text-[13px] font-semibold text-slate-500 ml-2">원</span>
            </div>

            {numericPrice > 0 && (
              <div className="mt-2.5 bg-[#FFF1EB] rounded-xl px-3 py-2.5 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                <p className="text-[11.5px] font-medium text-[#7C2D12] leading-snug tabular-nums">
                  인하공전 학우 <strong className="font-bold">74%</strong>가 같은 모델을{' '}
                  <strong className="font-bold">{suggestedMin.toLocaleString()}원</strong> ~{' '}
                  <strong className="font-bold">{suggestedMax.toLocaleString()}원</strong>에
                  거래했어요! 적정 시세예요.
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="item-desc" className="block text-[12.5px] font-bold text-slate-700 mb-1.5">
              자세한 설명
            </label>
            <textarea
              id="item-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="사용 기간, 필기 여부, 희망 직거래 시간 등을 적어주세요."
              className="w-full bg-[#F3F4FA] rounded-xl px-3.5 py-3 text-[13px] text-slate-800 leading-relaxed placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4338CA]/30 focus:bg-white transition-all resize-none"
            />
          </div>
        </div>

        {/* Campus Direct Trade Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-[#4338CA]" />
              <h3 className="text-[14.5px] font-extrabold text-slate-900">캠퍼스 직거래 설정</h3>
            </div>
            <span className="text-[11.5px] font-bold text-[#4338CA]">동선 맞춤 거래</span>
          </div>

          {/* Preferred Zones */}
          <div>
            <p className="text-[12px] font-semibold text-slate-500 mb-2">
              희망 안심거래 장소 (중복 선택)
            </p>
            <div className="flex flex-wrap gap-2">
              {ENROLL_ZONES.map((zone) => {
                const active = selectedZones.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleZone(zone)}
                    className={`px-3 py-1.5 rounded-full text-[12px] flex items-center gap-1 border transition-all ${
                      active
                        ? 'bg-[#EEF2FF] border-[#4338CA] text-[#4338CA] font-bold'
                        : 'bg-[#F8F9FC] border-slate-200 text-slate-600 font-medium'
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{zone}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Free Time Slots */}
          <div>
            <p className="text-[12px] font-semibold text-slate-500 mb-2">공강 직거래 가능 시간</p>
            <div className="flex flex-wrap gap-2">
              {FREE_TIME_SLOT_OPTIONS.map((slot) => {
                const active = selectedTimeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleTimeSlot(slot)}
                    className={`px-3 py-1.5 rounded-full text-[12px] flex items-center gap-1 border transition-all ${
                      active
                        ? 'bg-[#A7F3D0]/60 border-[#10B981] text-[#065F46] font-bold'
                        : 'bg-[#F8F9FC] border-slate-200 text-slate-600 font-medium'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safe Pay Toggle */}
          <div className="bg-[#F3F4FA] rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#D1FAE5] text-[#047857] flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-900">인하 안심결제 허용</p>
                <p className="text-[11px] text-slate-500">직접 만나 확인 후 송금 완료</p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isSafePay}
              onClick={() => setIsSafePay((prev) => !prev)}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                isSafePay ? 'bg-[#4338CA]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  isSafePay ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-600 text-center">{errorMsg}</p>
        )}

        <p className="text-[11.5px] text-slate-500 font-medium text-center py-1 flex items-center justify-center gap-1.5">
          <span>🎓</span>
          <span>인하공업전문대학 포털 인증 완료 회원만 채팅 가능합니다</span>
        </p>
      </div>

      {/* Draft Saved Toast */}
      {draftToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          작성 중인 글이 임시저장되었어요
        </div>
      )}

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShowPreviewModal(true)}
          aria-label="미리보기"
          className="w-12 h-12 rounded-xl bg-[#EEF2FF] text-[#4338CA] flex items-center justify-center hover:bg-indigo-100 transition-colors shrink-0"
        >
          <Eye className="w-5 h-5" />
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSubmit}
          className="flex-1 h-12 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 text-white text-[14.5px] font-bold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-1.5 transition-all"
        >
          <span>{isSubmitting ? '캠퍼스 마켓 등록 중...' : '캠퍼스 마켓에 등록하기'}</span>
          {!isSubmitting && <ArrowRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Camera vs Gallery Bottom Sheet */}
      {showPhotoSourceMenu && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl p-5 shadow-2xl space-y-2.5">
            <div className="flex items-center justify-between pb-1">
              <h3 className="text-sm font-bold text-slate-900">물품 사진 추가 (최대 10장)</h3>
              <button
                type="button"
                onClick={() => setShowPhotoSourceMenu(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full py-3.5 rounded-xl bg-[#4338CA] text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              카메라로 직접 촬영하기
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="w-full py-3.5 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-sm font-bold flex items-center justify-center gap-2"
            >
              <ImagePlus className="w-4 h-4" />
              갤러리 / 파일 탐색기에서 여러 장 선택
            </button>
          </div>
        </div>
      )}

      {/* ISBN Barcode Scanner Modal */}
      {showIsbnModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Barcode className="w-5 h-5 text-[#4338CA]" />
                <h3 className="text-base font-bold text-slate-900">ISBN 바코드 10초 스캔</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIsbnModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-2xl bg-slate-900 text-white p-5 flex flex-col items-center justify-center min-h-[160px] text-center">
              <div className="w-48 h-20 border-2 border-indigo-400 rounded-xl flex items-center justify-center relative">
                <Barcode className="w-24 h-12 text-white/80" />
                <div className="absolute inset-x-2 top-1/2 h-0.5 bg-rose-500 animate-pulse" />
              </div>
              <p className="text-xs text-slate-300 mt-3">
                전공서적 뒷면의 ISBN 바코드를 촬영하거나 아래 인기 교재를 선택해 즉시 입력해 보세요.
              </p>

              {isbnScanning && (
                <div className="absolute inset-0 bg-slate-900/85 rounded-2xl flex flex-col items-center justify-center gap-2">
                  <div className="w-7 h-7 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-bold text-indigo-200">
                    ISBN 도서 정보 및 교내 중고 시세 조회 중...
                  </p>
                </div>
              )}
            </div>

            <input
              ref={isbnCameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={() => applyIsbnPreset(1)}
              className="hidden"
            />

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => isbnCameraRef.current?.click()}
                className="w-full py-3 rounded-xl bg-[#4338CA] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Camera className="w-4 h-4" />
                카메라로 바코드 찍기
              </button>

              <p className="text-[11px] font-bold text-slate-500 pt-1">
                인하공전 이번 학기 인기 전공서적 빠른 입력
              </p>
              {ISBN_BOOK_PRESETS.map((preset, idx) => (
                <button
                  key={preset.isbn}
                  type="button"
                  onClick={() => applyIsbnPreset(idx)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#F5F6FB] hover:bg-[#EEF2FF] flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{preset.title}</p>
                    <p className="text-[10.5px] text-slate-500 tabular-nums">
                      ISBN {preset.isbn} · 정가 {preset.original_price_krw.toLocaleString()}원
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[#4338CA] shrink-0 tabular-nums">
                    {preset.price_krw.toLocaleString()}원
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#4338CA] flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                피드 노출 미리보기
              </span>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#F5F6FB] rounded-2xl p-3 flex gap-3">
              <img
                src={photos[0]?.url || '/images/c-concert.svg'}
                alt="미리보기"
                className="w-20 h-20 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex flex-col justify-between">
                <p className="text-sm font-bold text-slate-900 truncate">{title || '제목 없음'}</p>
                <p className="text-base font-extrabold text-slate-900 tabular-nums">
                  {numericPrice.toLocaleString()}원
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {selectedZones[0]} · {profile.major}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
