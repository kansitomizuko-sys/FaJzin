import React from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import { RAINFALL_SCENARIOS } from '../../data/scenarios';
import { PageId, ScenarioId } from '../../types/floodwatch';

interface HeaderProps {
  activePage: PageId;
  selectedScenarioId: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
  hasInterventions: boolean;
  onResetAll: () => void;
  onOpenMobileMenu: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  overview: 'Overview',
  analysis: 'Flood Analysis',
  interventions: 'Intervention Studio',
  reports: 'Community Reports',
  alerts: 'Alert Centre',
  model: 'Model Information',
};

export const Header: React.FC<HeaderProps> = ({
  activePage,
  selectedScenarioId,
  onSelectScenario,
  hasInterventions,
  onResetAll,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 rounded-md text-[#172B4D] hover:bg-slate-100 cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-[#172B4D] leading-tight">
              {PAGE_TITLES[activePage]}
            </h1>
            <div className="text-xs text-slate-500">
              Lumina Town · Urban Flood Analysis &amp; Drainage Decision-Support
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="global-scenario-select"
              className="text-xs font-medium text-slate-600 whitespace-nowrap"
            >
              Scenario:
            </label>
            <select
              id="global-scenario-select"
              value={selectedScenarioId}
              onChange={(e) => onSelectScenario(e.target.value as ScenarioId)}
              className="text-xs font-medium text-[#172B4D] bg-white border border-slate-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer"
            >
              {RAINFALL_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            title="Reset scenario, active interventions, and local preferences"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasInterventions
                ? 'border-[#2563EB] text-[#2563EB] bg-[#EAF0F7]/50 hover:bg-[#EAF0F7]'
                : 'border-slate-300 text-[#172B4D] bg-white hover:bg-slate-50'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulation</span>
          </button>
        </div>
      </div>
    </header>
  );
};
