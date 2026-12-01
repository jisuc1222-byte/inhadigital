import { ChatMessage, Listing, PurchaseRecord, UserProfile } from '../types/market';

export const CAMPUS_CATEGORIES = [
  '전체',
  '전공서적',
  '실습 기자재/노트북',
  '자취용품',
  '학과 과잠/의류',
] as const;

export const CAMPUS_ZONES = [
  { id: '7호관 앞 (도보 2분)', label: '7호관 앞 (도보 2분)', short: '7호관 앞' },
  { id: '도서관 앞', label: '도서관 앞', short: '도서관 앞' },
  { id: '학생회관 로비', label: '학생회관 로비', short: '학생회관 로비' },
  { id: '종합관 앞', label: '종합관 앞', short: '종합관 앞' },
  { id: '정문 앞', label: '정문 앞', short: '정문 앞' },
  { id: '후문 앞', label: '후문 앞', short: '후문 앞' },
];

export const ENROLL_ZONES = [
  '7호관 앞',
  '도서관 앞',
  '학생회관 로비',
  '종합관 앞',
  '정문/후문',
];

export const FREE_TIME_SLOT_OPTIONS = [
  '점심 공강 (12:00~13:00)',
  '오후 공강 (14:50~16:00)',
  '수업 후 (17:30~)',
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '인하공전민수',
  major: '컴퓨터시스템공학과',
  studentYear: '24학번',
  emailId: 'inha24',
  preferredZones: '공강 시간 7호관·도서관 선호',
  mannerScore: 4.35,
  isVerified: true,
};

export const INITIAL_LISTINGS: Listing[] = [
  {
    id: 'listing-1',
    title: 'C언어 콘서트 개정판 (실습 코드 포함, 상태 최상)',
    price_krw: 14000,
    original_price_krw: 29000,
    category: '전공서적',
    condition_badge: '상태 A+ · 필기 거의 없음',
    description:
      '이번 학기 수강 끝나서 내놓습니다. 연필 밑줄 2장 외 새책 같아요. 실습 예제 코드 USB나 이메일로 같이 보내드려요!',
    seller_name: '코딩하는공대생',
    seller_major: '컴퓨터시스템공학과 24',
    manner_score: 4.45,
    campus_zone: '도서관 앞',
    free_time_slots: ['점심 공강 (12:00~13:00)', '오후 공강 (14:50~16:00)'],
    urgency_badge: '채팅 3 · 오늘 공강 가능',
    likes_count: 12,
    is_safe_pay: true,
    image_url: '/images/c-concert.svg',
    image_urls: [
      '/images/c-concert.svg',
      '/images/c-concert-2.svg',
      '/images/c-concert.svg',
      '/images/c-concert-2.svg',
    ],
    created_at: '2026-12-01T00:05:00.000Z',
  },
  {
    id: 'listing-2',
    title: '맥북 에어 M2 13인치 + 파우치 (실습용 강추)',
    price_krw: 890000,
    original_price_krw: 1390000,
    category: '실습 기자재/노트북',
    condition_badge: '상태 A+ · 배터리 96%',
    description:
      '배터리 성능 최대치 96%, 사이클 38회입니다. CAD 및 코딩 과제용으로 사용했고 기스 없이 깨끗합니다. 정품 충전기와 톰톡 파우치 포함!',
    seller_name: '기계과23선배',
    seller_major: '기계공학과 23',
    manner_score: 4.42,
    campus_zone: '7호관 앞',
    free_time_slots: ['점심 공강 (12:00~13:00)', '수업 후 (17:30~)'],
    urgency_badge: '관심 19',
    likes_count: 19,
    is_safe_pay: true,
    image_url: '/images/macbook-m2.svg',
    image_urls: ['/images/macbook-m2.svg', '/images/c-concert-2.svg'],
    created_at: '2026-11-30T22:40:00.000Z',
  },
  {
    id: 'listing-3',
    title: '인하공전 항공운항과 과잠 L (실착 2회)',
    price_krw: 42000,
    original_price_krw: 78000,
    category: '학과 과잠/의류',
    condition_badge: '상태 A+ · 드라이 완료',
    description:
      '사이즈 미스로 2번만 입고 보관했습니다. 소매 가죽 부분 오염 전혀 없고 보풀도 없습니다. 학생회관 로비에서 바로 입어보고 결정하셔도 돼요.',
    seller_name: '윙스25',
    seller_major: '항공운항과 25',
    manner_score: 4.38,
    campus_zone: '학생회관 로비',
    free_time_slots: ['오후 공강 (14:50~16:00)'],
    urgency_badge: '1벌 남음',
    likes_count: 8,
    is_safe_pay: true,
    image_url: '/images/inha-jacket.svg',
    image_urls: ['/images/inha-jacket.svg'],
    created_at: '2026-11-30T19:15:00.000Z',
  },
  {
    id: 'listing-4',
    title: '자취용 미니 전자레인지 20L (인하대 후문)',
    price_krw: 35000,
    original_price_krw: 79000,
    category: '자취용품',
    condition_badge: '상태 A · 내부 세척 완료',
    description:
      '원룸 계약 만료로 급처합니다. 내부 스팀 세척 깨끗하게 해두었고 작동 매우 잘 됩니다. 후문 앞 직거래 희망합니다.',
    seller_name: '건축학도23',
    seller_major: '건축학과 23',
    manner_score: 4.4,
    campus_zone: '후문 앞',
    free_time_slots: ['수업 후 (17:30~)'],
    urgency_badge: null,
    likes_count: 6,
    is_safe_pay: false,
    image_url: '/images/microwave.svg',
    image_urls: ['/images/microwave.svg'],
    created_at: '2026-11-30T15:10:00.000Z',
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    listing_id: 'listing-1',
    sender_name: '코딩하는공대생',
    content: '안녕하세요! 오늘 오후 2시 50분쯤 7호관 앞 공강 시간 가능하신가요?',
    is_appointment_card: false,
    appointment_time: null,
    appointment_zone: null,
    created_at: '2026-12-01T03:14:00.000Z',
  },
  {
    id: 'msg-2',
    listing_id: 'listing-1',
    sender_name: '인하공전민수',
    content: '네 좋아요! 마침 6교시 공강이라 7호관 앞에서 바로 뵐 수 있어요 🙌',
    is_appointment_card: false,
    appointment_time: null,
    appointment_zone: null,
    created_at: '2026-12-01T03:15:00.000Z',
  },
];

export const MOCK_PURCHASE_HISTORY: PurchaseRecord[] = [
  {
    id: 'buy-1',
    title: '공학용 계산기 카시오 fx-570EX (케이스 포함)',
    price_krw: 18000,
    seller_name: '기계공22학번',
    seller_major: '기계공학과 22',
    campus_zone: '7호관 앞',
    date: '2026.11.24',
    image_url: '/images/casio-calc.svg',
  },
  {
    id: 'buy-2',
    title: '쉽게 배우는 운영체제 2판 (거의 새책)',
    price_krw: 16000,
    seller_name: '컴시과23',
    seller_major: '컴퓨터시스템공학과 23',
    campus_zone: '도서관 앞',
    date: '2026.11.12',
    image_url: '/images/c-concert-2.svg',
  },
  {
    id: 'buy-3',
    title: '데이터통신과 네트워킹 전공서적',
    price_krw: 15000,
    seller_name: '정통과24',
    seller_major: '정보통신공학과 24',
    campus_zone: '종합관 앞',
    date: '2026.10.29',
    image_url: '/images/c-concert.svg',
  },
];

export const ISBN_BOOK_PRESETS = [
  {
    isbn: '9791156645122',
    title: '공학용 계산기 카시오 fx-570EX (케이스 포함)',
    category: '전공서적',
    original_price_krw: 32000,
    price_krw: 18000,
    description:
      '기계과 실습 수업 때 1학기만 소중히 썼습니다. 액정 필름 붙여져 있고 배터리 충분합니다! 7호관 사물함 앞에서 언제든 직거래 가능해요 :)',
  },
  {
    isbn: '9791162245651',
    title: '혼자 공부하는 파이썬 개정판 (실습 코드북 포함)',
    category: '전공서적',
    original_price_krw: 22000,
    price_krw: 11000,
    description:
      '1학년 전공 기초 때 1학기만 사용했습니다. 필기 흔적 거의 없고 별책 부록도 그대로 있습니다. 도서관 앞이나 7호관 앞 직거래 가능합니다!',
  },
  {
    isbn: '9788970509280',
    title: 'HTML5+CSS3+JavaScript 웹 프로그래밍 정석',
    category: '전공서적',
    original_price_krw: 30000,
    price_krw: 15000,
    description:
      '웹 개발 실습 과목 A+ 받고 내놓습니다. 모서리 구김 없이 깨끗하며 핵심 요약본 PDF도 공유해 드립니다.',
  },
];
