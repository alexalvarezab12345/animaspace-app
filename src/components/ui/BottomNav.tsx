import clsx from 'clsx';

export type NavTab = 'home' | 'session' | 'progress';

interface Props {
  active: NavTab;
  onChange: (tab: NavTab) => void;
}

const TABS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'home',     label: 'Home',     icon: '🏠' },
  { id: 'session',  label: 'Breathe',  icon: '🫁' },
  { id: 'progress', label: 'Progress', icon: '📈' },
];

export function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t border-gray-100 flex justify-around py-2 safe-area-bottom z-50">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={clsx(
            'flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-colors',
            active === tab.id ? 'text-indigo-500' : 'text-gray-400 hover:text-gray-600'
          )}
        >
          <span className="text-xl">{tab.icon}</span>
          <span className="text-[10px] font-semibold">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
