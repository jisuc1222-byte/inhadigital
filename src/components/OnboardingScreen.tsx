import { ChangeEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  HelpCircle,
  Lock,
  QrCode,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { UserProfile } from '../types/market';

interface OnboardingScreenProps {
  profile: UserProfile;
  onCompleteAuth: (updated: Partial<UserProfile>) => void;
  onSkipDemo: () => void;
}

export function OnboardingScreen({
  profile,
  onCompleteAuth,
  onSkipDemo,
}: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'student_id'>('webmail');
  const [emailId, setEmailId] = useState(profile.emailId || 'inha24');
  const [codeSent, setCodeSent] = useState(false);
  const [verifyCode, setVerifyCode] = useState('482910');
  const [showStudentIdModal, setShowStudentIdModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'verified'>('idle');
  const [scannedPreview, setScannedPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleWebmailAction = () => {
    const trimmed = emailId.trim();
    if (!trimmed) {
      setErrorMsg('학교 웹메일 아이디를 입력해 주세요.');
      return;
    }
    setErrorMsg(null);
    if (!codeSent) {
      setCodeSent(true);
      return;
    }
    onCompleteAuth({
      emailId: trimmed,
      isVerified: true,
    });
  };

  const handleStudentIdFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setScannedPreview(String(reader.result));
      setScanStatus('scanning');
      setTimeout(() => {
        setScanStatus('verified');
      }, 900);
    };
    reader.readAsDataURL(file);
  };

  const handleQuickQrSim = () => {
    setScanStatus('scanning');
    setTimeout(() => {
      setScanStatus('verified');
    }, 850);
  };

  const confirmStudentIdAuth = () => {
    setShowStudentIdModal(false);
    onCompleteAuth({
      major: '컴퓨터시스템공학과',
      studentYear: '24학번',
      emailId: emailId || 'inha24',
      isVerified: true,
    });
  };

  return (
    <div className="min-h-full bg-[#F5F6FB] flex flex-col px-5 pt-4 pb-8">
      {/* Top Brand Header */}
      <header className="flex items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#4338CA] flex items-center justify-center text-white shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[15px] font-bold text-slate-900 leading-tight truncate">
              인하공전 마켓
            </h1>
            <p className="text-[11px] font-medium text-slate-500 leading-tight">InhaTC Market</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSkipDemo}
            className="px-3 py-1.5 rounded-xl bg-white/80 border border-slate-200/80 text-xs font-semibold text-indigo-700 hover:bg-white transition-colors whitespace-nowrap"
          >
            체험하기
          </button>
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            도움말
          </button>
        </div>
      </header>

      {/* Savings Pill */}
      <div className="mb-3.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8E6FF] text-[#4338CA] text-xs font-semibold">
          <Tag className="w-3.5 h-3.5" />
          이번 학기 평균 64,000원 절약 중
        </span>
      </div>

      {/* Hero Headline */}
      <div className="mb-5">
        <h2 className="text-[24px] font-extrabold text-slate-900 leading-[1.32] tracking-tight text-balance">
          외부인·업자 0%,
          <br />
          인하공전 선후배끼리만 안전한 캠퍼스 마켓
        </h2>
        <p className="mt-2.5 text-[13.5px] font-medium text-slate-500">
          이번 학기 재학생 평균 전공서적 64,000원 절약 중
        </p>
      </div>

      {/* Campus Proof Strip */}
      <div className="bg-white rounded-2xl px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100 flex items-center gap-3 mb-4">
        <span className="w-2.5 h-2.5 rounded-full bg-[#047857] shrink-0" aria-hidden="true" />
        <p className="text-[12.5px] font-medium text-slate-700 leading-snug">
          현재 인하공전 재학생 <span className="font-bold text-[#4338CA] tabular-nums">3,840명</span>{' '}
          인증 완료 · 오늘 <span className="font-bold text-[#047857] tabular-nums">127건</span> 직거래
          성사
        </p>
      </div>

      {/* Auth Card */}
      <div className="bg-white rounded-3xl p-4 shadow-[0_4px_16px_rgba(15,23,42,0.05)] border border-slate-100 mb-4">
        {/* Segmented Control */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F3F9] rounded-xl mb-4">
          <button
            type="button"
            onClick={() => {
              setAuthTab('webmail');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-2 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap ${
              authTab === 'webmail'
                ? 'bg-[#4338CA] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            @itc.ac.kr 웹메일 인증
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('student_id');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-2 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap ${
              authTab === 'student_id'
                ? 'bg-[#4338CA] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            모바일 학생증 인증
          </button>
        </div>

        {authTab === 'webmail' ? (
          <div>
            <label
              htmlFor="webmail-id"
              className="block text-[12px] font-bold text-slate-800 mb-2"
            >
              학교 웹메일 아이디
            </label>
            <div className="flex items-center bg-[#F3F4FA] rounded-xl px-4 py-3 border border-transparent focus-within:border-[#4338CA] focus-within:bg-white transition-colors">
              <input
                id="webmail-id"
                type="text"
                value={emailId}
                onChange={(e) => setEmailId(e.target.value)}
                placeholder="inha24"
                className="w-full bg-transparent text-[14px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <span className="text-[13px] font-semibold text-[#4338CA] shrink-0 ml-2">
                @itc.ac.kr
              </span>
            </div>

            {codeSent && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {emailId}@itc.ac.kr 로 인증번호 발송 완료
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                    02:58
                  </span>
                </div>
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="인증번호 6자리"
                  className="w-full bg-white rounded-lg px-3 py-2 text-sm font-bold tracking-widest text-slate-900 border border-emerald-200 focus:outline-none focus:border-[#4338CA] tabular-nums"
                />
              </div>
            )}

            {errorMsg && <p className="mt-2 text-xs font-medium text-red-600">{errorMsg}</p>}
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-[#F3F4FA] text-center space-y-2.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-[#4338CA] flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[13px] font-bold text-slate-900">
                인하공전 스마트 캠퍼스 모바일 학생증
              </p>
              <p className="text-[11.5px] text-slate-500 mt-0.5">
                학생증 QR 또는 실물 학생증 촬영 시 학과·입학년도가 즉시 자동 인식됩니다.
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setScanStatus('idle');
            setScannedPreview(null);
            setShowStudentIdModal(true);
          }}
          className="mt-3 w-full flex items-center justify-between bg-[#F3F4FA] hover:bg-[#EAEBF6] rounded-xl px-4 py-3 text-[12px] text-slate-700 transition-colors"
        >
          <span>
            모바일 학생증 QR/촬영으로 <strong className="font-bold text-slate-900">30초</strong> 만에
            인증하기
          </span>
          <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
        </button>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-[#E9E7FF] rounded-2xl px-4 py-3.5 flex items-start gap-3 mb-5">
        <Lock className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" />
        <p className="text-[12px] font-medium text-[#3730A3] leading-relaxed">
          안심하세요! 실명·학번 숫자·이메일은 절대 공개되지 않으며, &apos;학과명 + 입학년도 인증
          배지&apos;만 표시됩니다.
        </p>
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={
          authTab === 'student_id'
            ? () => {
                setScanStatus('idle');
                setShowStudentIdModal(true);
              }
            : handleWebmailAction
        }
        className="w-full py-4 rounded-2xl bg-[#4338CA] hover:bg-[#3730A3] active:scale-[0.99] text-white text-[15px] font-bold shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all"
      >
        <span>
          {authTab === 'student_id'
            ? '모바일 학생증 스캔 시작하기'
            : codeSent
            ? '인증 완료하고 마켓 입장하기'
            : '인증번호 받기'}
        </span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Mobile Student ID Camera/QR Scan Modal */}
      {showStudentIdModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#4338CA]" />
                <h3 className="text-base font-bold text-slate-900">모바일 학생증 QR · 촬영 인증</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentIdModal(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-2xl bg-slate-900 text-white p-5 flex flex-col items-center justify-center min-h-[210px] overflow-hidden">
              {scannedPreview ? (
                <img
                  src={scannedPreview}
                  alt="촬영된 학생증"
                  className="w-full h-44 object-cover rounded-xl opacity-85"
                />
              ) : (
                <div className="flex flex-col items-center text-center gap-2">
                  <div className="w-28 h-28 rounded-2xl border-2 border-dashed border-indigo-400 flex items-center justify-center bg-indigo-950/50">
                    <QrCode className="w-14 h-14 text-indigo-300" />
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    카메라로 실물/모바일 학생증을 촬영하거나 QR 스캔을 실행하세요.
                  </p>
                </div>
              )}

              {scanStatus === 'scanning' && (
                <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center gap-2">
                  <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-semibold text-indigo-200">
                    인하공전 학적 정보 대조 중...
                  </p>
                </div>
              )}

              {scanStatus === 'verified' && (
                <div className="absolute inset-0 bg-emerald-950/90 flex flex-col items-center justify-center gap-2 p-4 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  <p className="text-sm font-bold text-white">재학생 인증 완료!</p>
                  <p className="text-xs text-emerald-200">
                    컴퓨터시스템공학과 · 24학번 (@itc.ac.kr) 확인됨
                  </p>
                </div>
              )}
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleStudentIdFile}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleStudentIdFile}
              className="hidden"
            />

            {scanStatus === 'verified' ? (
              <button
                type="button"
                onClick={confirmStudentIdAuth}
                className="w-full py-3.5 rounded-xl bg-[#4338CA] text-white text-sm font-bold"
              >
                인증 완료 · 홈 마켓으로 이동
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-3 px-3 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-4 h-4" />
                  카메라로 촬영
                </button>
                <button
                  type="button"
                  onClick={handleQuickQrSim}
                  className="py-3 px-3 rounded-xl bg-[#4338CA] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  QR 즉시 스캔
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="col-span-2 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  앨범에서 학생증 캡처 이미지 선택
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#4338CA]" />
                <h3 className="text-base font-bold text-slate-900">인하공전 재학생 인증 안내</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <li>• 학교 포털 웹메일(@itc.ac.kr) 아이디만 입력하면 즉시 인증번호를 받을 수 있어요.</li>
              <li>• 모바일 학생증 촬영/QR 스캔을 이용하면 30초 만에 학과와 입학년도가 자동 인증됩니다.</li>
              <li>• 모든 거래는 7호관 앞, 도서관 앞 등 교내 CCTV 안심존에서 안전하게 진행됩니다.</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="w-full py-3 rounded-xl bg-[#4338CA] text-white text-xs font-bold"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
