import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_SCENARIO_ID, getScenario } from '../../data/scenarios';
import { getOrderTotals, reconcile } from '../../lib/totals';
import type { ScenarioId } from '../../types/scenario';

/**
 * Текущее демо-состояние заявки и всё, что из него вычисляется.
 * Состояние не сохраняется между визитами: при открытии всегда исходный сценарий B.
 */
export function useOrderScenario() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(DEFAULT_SCENARIO_ID);
  const scenario = getScenario(scenarioId);
  const totals = useMemo(() => getOrderTotals(scenario.items), [scenario.items]);
  const check = useMemo(
    () => reconcile(scenario.items, scenario.expectedTotalKopecks),
    [scenario.items, scenario.expectedTotalKopecks],
  );
  const reset = useCallback(() => setScenarioId(DEFAULT_SCENARIO_ID), []);

  return {
    scenario,
    totals,
    check,
    setScenarioId,
    reset,
    isDefault: scenarioId === DEFAULT_SCENARIO_ID,
  };
}
