import React from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  LayoutDashboard,
  MessageSquarePlus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PageId } from '../../types/floodwatch';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  alertCount: number;
  reportCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'analysis', label: 'Flood Analysis', Icon: Activity },
  { id: 'interventions', label: 'Intervention Studio', Icon: SlidersHorizontal },
  { id: 'reports', label: 'Community Reports', Icon: MessageSquarePlus },
  { id: 'alerts', label: 'Alert Centre', Icon: AlertTriangle },
  { id: 'model', label: 'Model Information', Icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  alertCount,
  reportCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <div className="text-base font-bold tracking-tight text-[#172B4D]">
            FLOODWATCH
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
            Lumina Town Decision-Support
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activePage === id;
          const count = id === 'alerts' ? alertCount : id === 'reports' ? reportCount : null;

          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectPage(id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#EAF0F7] text-[#2563EB]'
                  : 'text-[#172B4D] hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{label}</span>
              </span>
              {count !== null && (
                <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-[#EAF0F7]/40 text-xs text-slate-600 space-y-1.5">
        <div className="font-semibold text-[#172B4D]">Demonstration Notice</div>
        <p className="leading-relaxed">
          Analytical decision-support prototype using synthetic rainfall scenarios and provisional city parameters. Not a certified forecasting system.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#172B4D]/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
