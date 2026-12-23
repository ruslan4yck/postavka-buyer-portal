import { Eye, RotateCcw } from 'lucide-react';
import { SCENARIO_IDS, SCENARIOS } from '../../data/scenarios';
import type { ScenarioId } from '../../types/scenario';

interface DemoSwitcherProps {
  current: ScenarioId;
  onChange: (id: ScenarioId) => void;
  onReset: () => void;
  isDefault: boolean;
}

/**
 * Инструмент проверяющего. Визуально отделён от интерфейса покупателя:
 * пунктирная рамка, серый фон и явная подпись.
 */
export function DemoSwitcher({ current, onChange, onReset, isDefault }: DemoSwitcherProps) {
  const scenario = SCENARIOS[current];
  return (
    <section aria-labelledby="demo-switcher-title" className="border-b border-dashed border-line-strong bg-[#EEF0F3]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 py-2.5 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:gap-4">
        <h2 id="demo-switcher-title" className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted">
          <Eye aria-hidden="true" className="size-3.5" />
          Для проверяющего: демо-состояния заявки
        </h2>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div role="group" aria-label="Демо-состояние" className="grid grid-cols-2 gap-1 rounded-md bg-line/70 p-0.5 sm:flex sm:flex-wrap">
            {SCENARIO_IDS.map((id) => {
              const active = id === current;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(id)}
                  data-testid={`scenario-${id}`}
                  className={`flex min-h-8 min-w-0 items-center gap-1.5 rounded-[5px] sm:whitespace-nowrap px-2.5 text-left text-xs font-medium transition-colors ${
                    active ? 'bg-surface text-ink shadow-(--shadow-card)' : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className={`tabular font-semibold ${active ? 'text-accent' : ''}`}>{id}</span>
                  {SCENARIOS[id].label}
                  {SCENARIOS[id].isOriginal ? <span className="text-faint">· исходные</span> : null}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onReset}
            disabled={isDefault}
            className="inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs font-medium text-accent transition-colors hover:bg-surface disabled:cursor-default disabled:text-faint disabled:hover:bg-transparent"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Вернуть исходное состояние
          </button>
        </div>
        <p className="hidden text-xs text-muted sm:block xl:ml-auto xl:max-w-[400px] xl:text-right" aria-live="polite">
          {scenario.reviewerNote}
        </p>
      </div>
    </section>
  );
}
