import { Home, LayoutGrid, MessageSquare, Plus, User } from 'lucide-react';
import { ScreenType } from '../types/market';

interface BottomNavProps {
  activeScreen: ScreenType;
  unreadCount: number;
  onNavigate: (screen: ScreenType) => void;
}

export function BottomNav({ activeScreen, unreadCount, onNavigate }: BottomNavProps) {
  const isMyTab = activeScreen === 'my';

  return (
    <nav
      aria-label="하단 내비게이션"
      className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5"
    >
      <div className="grid grid-cols-5 items-center h-14">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
            activeScreen === 'home' ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="w-[21px] h-[21px]" strokeWidth={activeScreen === 'home' ? 2.4 : 1.9} />
          <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
            activeScreen === 'categories'
              ? 'text-[#4338CA]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutGrid
            className="w-[21px] h-[21px]"
            strokeWidth={activeScreen === 'categories' ? 2.4 : 1.9}
          />
          <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
            카테고리
          </span>
        </button>

        <div className="flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={() => onNavigate('enroll')}
            aria-label="물품 등록하기"
            className={`w-[50px] h-[50px] -mt-6 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${
              isMyTab
                ? 'bg-[#C2410C] shadow-orange-600/35 hover:bg-[#9A3412]'
                : 'bg-[#4338CA] shadow-indigo-600/35 hover:bg-[#3730A3]'
            }`}
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </button>
          <span
            className={`text-[10px] font-semibold tracking-tight mt-0.5 whitespace-nowrap ${
              isMyTab ? 'text-[#C2410C]' : 'text-transparent select-none'
            }`}
          >
            등록
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
            activeScreen === 'chat' ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <MessageSquare
              className="w-[21px] h-[21px]"
              strokeWidth={activeScreen === 'chat' ? 2.4 : 1.9}
            />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">채팅</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('my')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
            activeScreen === 'my' ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-[21px] h-[21px]" strokeWidth={activeScreen === 'my' ? 2.4 : 1.9} />
          <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">마이</span>
        </button>
      </div>
    </nav>
  );
}
