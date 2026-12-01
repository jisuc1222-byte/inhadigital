import { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CAMPUS_CATEGORIES } from '../data/mockData';
import { Listing, SortOption } from '../types/market';

interface HomeScreenProps {
  mode: 'home' | 'categories';
  listings: Listing[];
  likedIds: string[];
  isLoading: boolean;
  onSelectListing: (listing: Listing) => void;
  onToggleLike: (listingId: string) => void;
  onGoMy: () => void;
  onGoEnroll: () => void;
}

const ZONE_FILTERS = [
  '인하공전 캠퍼스 · 미추홀구',
  '7호관 앞',
  '도서관 앞',
  '학생회관 로비',
  '종합관 앞',
  '후문 앞',
];

const SORT_LABELS: Record<SortOption, string> = {
  latest: '최신순',
  price_asc: '낮은가격순',
  popular: '인기순',
};

export function HomeScreen({
  mode,
  listings,
  likedIds,
  isLoading,
  onSelectListing,
  onToggleLike,
  onGoMy,
  onGoEnroll,
}: HomeScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>(ZONE_FILTERS[0]);
  const [showZoneDropdown, setShowZoneDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 전체: listings.length };
    listings.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [listings]);

  const filteredListings = useMemo(() => {
    let result = [...listings];

    if (selectedCategory !== '전체') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (selectedZoneFilter !== ZONE_FILTERS[0]) {
      const target = selectedZoneFilter.replace(' (도보 2분)', '');
      result = result.filter((item) => item.campus_zone.includes(target));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.seller_major.toLowerCase().includes(q) ||
          item.campus_zone.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price_asc') {
      result.sort((a, b) => a.price_krw - b.price_krw);
    } else if (sortBy === 'popular') {
      result.sort((a, b) => b.likes_count - a.likes_count);
    } else {
      result.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return result;
  }, [listings, selectedCategory, selectedZoneFilter, searchQuery, sortBy]);

  return (
    <div className="min-h-full bg-[#F5F6FB] pb-6">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-[#F5F6FB]/95 backdrop-blur-md px-4 pt-3.5 pb-2.5 flex items-center justify-between">
        <h1 className="text-[20px] font-extrabold text-slate-900 tracking-tight">
          {mode === 'categories' ? 'Categories' : 'Home'}
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotifications(true)}
            aria-label="알림 보기"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-white transition-colors relative"
          >
            <Bell className="w-[20px] h-[20px]" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
          </button>
          <button
            type="button"
            onClick={onGoMy}
            aria-label="마이 페이지로 이동"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-sm hover:bg-[#3730A3] transition-colors"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-4 space-y-3.5">
        {/* Location Filter + Search Button */}
        <div className="relative flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setShowZoneDropdown((prev) => !prev);
              setShowSortDropdown(false);
            }}
            className="flex items-center gap-2 bg-white rounded-full px-3.5 py-2 shadow-[0_2px_8px_rgba(15,23,42,0.04)] border border-slate-100 text-[13px] font-semibold text-slate-800 hover:bg-slate-50 transition-colors max-w-[calc(100%-3rem)]"
          >
            <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
            <span className="truncate">{selectedZoneFilter}</span>
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            aria-label="상품 검색"
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(15,23,42,0.04)] border transition-colors shrink-0 ${
              showSearch
                ? 'bg-[#4338CA] text-white border-[#4338CA]'
                : 'bg-white text-slate-700 border-slate-100 hover:bg-slate-50'
            }`}
          >
            {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {showZoneDropdown && (
            <div className="absolute left-0 top-12 z-30 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5">
              {ZONE_FILTERS.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => {
                    setSelectedZoneFilter(zone);
                    setShowZoneDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedZoneFilter === zone
                      ? 'bg-[#EEF2FF] text-[#4338CA]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{zone}</span>
                  {selectedZoneFilter === zone && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4338CA]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Expandable Search Input */}
        {showSearch && (
          <div className="bg-white rounded-2xl px-3.5 py-2.5 shadow-sm border border-indigo-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#4338CA] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 학과명, 7호관 등 검색..."
              autoFocus
              className="w-full text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700 shrink-0"
              >
                지우기
              </button>
            )}
          </div>
        )}

        {/* Categories Grid when in Categories Tab */}
        {mode === 'categories' && (
          <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100">
            <p className="text-xs font-bold text-slate-500 mb-3">인하공전 인기 카테고리 바로가기</p>
            <div className="grid grid-cols-2 gap-2.5">
              {CAMPUS_CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`p-3 rounded-xl text-left border transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#EEF2FF] border-[#4338CA] text-[#4338CA]'
                      : 'bg-[#F8F9FC] border-slate-100 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-[13px] font-bold truncate">{cat}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5 tabular-nums">
                    등록 매물 {categoryCounts[cat] || 0}건
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {CAMPUS_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#4338CA] text-white shadow-sm shadow-indigo-500/20'
                    : 'bg-white text-slate-700 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Campus Stat Promo Banner */}
        <div className="bg-[#E8E6FF] rounded-2xl px-3.5 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#D7D4FF] flex items-center justify-center text-[#4338CA] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-[12px] font-semibold text-[#3730A3] leading-snug">
            인하공전 재학생 10명 중 8명은 전공서적을 캠퍼스 중고로 먼저 찾아요 · 이번 주 공강 직거래
            412건
          </p>
        </div>

        {/* Feed Section Header + Sort */}
        <div className="flex items-center justify-between pt-1 relative">
          <h2 className="text-[16px] font-extrabold text-slate-900 tracking-tight">
            우리 캠퍼스 실시간 인기 매물
          </h2>
          <button
            type="button"
            onClick={() => {
              setShowSortDropdown((prev) => !prev);
              setShowZoneDropdown(false);
            }}
            className="flex items-center gap-1 text-[12px] font-semibold text-slate-600 hover:text-slate-900 py-1 px-1.5"
          >
            <span>{SORT_LABELS[sortBy]}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {showSortDropdown && (
            <div className="absolute right-0 top-9 z-30 w-32 bg-white rounded-xl shadow-lg border border-slate-100 p-1">
              {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSortBy(key);
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold ${
                    sortBy === key ? 'bg-[#EEF2FF] text-[#4338CA]' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {SORT_LABELS[key]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Listing Cards */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-3.5 flex gap-3.5 animate-pulse border border-slate-100"
              >
                <div className="w-24 h-24 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-5 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-100 space-y-3">
            <p className="text-sm font-bold text-slate-800">조건에 맞는 매물이 아직 없어요</p>
            <p className="text-xs text-slate-500">
              필터를 초기화하거나 첫 번째 캠퍼스 매물을 등록해 보세요.
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setSelectedZoneFilter(ZONE_FILTERS[0]);
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                필터 초기화
              </button>
              <button
                type="button"
                onClick={onGoEnroll}
                className="px-4 py-2 rounded-xl bg-[#4338CA] text-white text-xs font-semibold"
              >
                물품 등록하기
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredListings.map((item) => {
              const isLiked = likedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] border border-slate-100/80 flex gap-3.5 cursor-pointer hover:border-indigo-200 active:scale-[0.995] transition-all"
                >
                  <div className="w-[88px] h-[88px] rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <h3 className="text-[14.5px] font-bold text-slate-900 truncate leading-snug">
                      {item.title}
                    </h3>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15.5px] font-extrabold text-slate-900 tabular-nums">
                        {item.price_krw.toLocaleString()}원
                      </span>
                      {item.urgency_badge && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10.5px] font-bold whitespace-nowrap">
                          {item.urgency_badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F1F5F9] text-slate-700 text-[11px] font-medium shrink-0">
                          <MapPin className="w-3 h-3 text-[#E11D48]" />
                          {item.campus_zone}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 truncate">
                          {item.seller_major} · 매너 {item.manner_score.toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(item.id);
                        }}
                        aria-label={`${item.title} 관심 등록`}
                        className="flex items-center gap-1 text-[11.5px] font-semibold text-slate-500 hover:text-rose-500 shrink-0 pl-1"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                          }`}
                        />
                        <span className="tabular-nums">{item.likes_count}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Notification Sheet */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">캠퍼스 실시간 알림</h3>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#EEF2FF] text-xs space-y-1">
                <p className="font-bold text-[#4338CA]">오늘 14:50 · 7호관 앞 공강 직거래 예정</p>
                <p className="text-slate-600">
                  코딩하는공대생님과 C언어 콘서트 개정판 직거래 약속이 3시간 뒤 예정되어 있어요.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 text-xs space-y-1">
                <p className="font-bold text-slate-800">관심 상품 가격 인하 알림</p>
                <p className="text-slate-600">
                  맥북 에어 M2 13인치 + 파우치 매물에 새로운 관심 학우가 추가되었습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
