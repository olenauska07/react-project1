import type { SurveyResponse } from '../types/survey.ts'
import {
  computeAnalytics,
  formatPercent,
  getTeamInsights,
} from '../utils/analytics.ts'
import NumericStatsTable from './NumericStatsTable.tsx'
import OptionStatsTable from './OptionStatsTable.tsx'
import PetBadge from './PetBadge.tsx'
import './AnalyticsPanel.css'

interface AnalyticsPanelProps {
  /** Усі збережені відповіді, без урахування фільтрів. */
  responses: SurveyResponse[]
}

/** Аналітика без графіків: картки, таблиці, пояснення та факти для команди. */
function AnalyticsPanel({ responses }: AnalyticsPanelProps) {
  const analytics = computeAnalytics(responses)
  const insights = getTeamInsights(analytics)

  return (
    <section className="analytics" aria-labelledby="analytics-title">
      <h2 id="analytics-title">Аналітика</h2>
      <p className="analytics__note">
        Рахується за всіма збереженими відповідями, без урахування фільтрів.
      </p>

      <section className="analytics__section" aria-labelledby="analytics-overview">
        <h3 id="analytics-overview">Загальна картина</h3>
        <ul className="analytics__cards">
          <li className="analytics__card">
            <span className="analytics__card-label">Усього відповідей</span>
            <span className="analytics__card-value">{analytics.total}</span>
          </li>
          {analytics.byPetType.map((stat) => (
            <li
              key={stat.petType}
              className={`analytics__card analytics__card--${stat.petType}`}
            >
              <PetBadge petType={stat.petType} />
              <span className="analytics__card-value">{stat.count}</span>
              <span className="analytics__card-percent">
                {formatPercent(stat.percent)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="analytics__section" aria-labelledby="analytics-options">
        <h3 id="analytics-options">Популярні варіанти</h3>
        {analytics.checkbox.map((stat) => (
          <OptionStatsTable key={stat.questionId} stat={stat} />
        ))}
        <p className="analytics__note">
          Можна обрати кілька варіантів, тому сума відсотків може перевищувати 100 %.
        </p>
      </section>

      <section className="analytics__section" aria-labelledby="analytics-numeric">
        <h3 id="analytics-numeric">Середнє і медіана</h3>
        <NumericStatsTable stats={analytics.numeric} />
        <p>
          Середнє — це сума всіх значень, поділена на їх кількість. Медіана —
          значення посередині впорядкованого списку: половина відповідей менша
          або дорівнює їй, половина — більша або дорівнює. Якщо кілька
          відповідей сильно відрізняються від решти (наприклад, один дуже старий
          кіт), вони тягнуть середнє за собою, а медіана майже не змінюється.
          Тому велика різниця між ними підказує, що в даних є нетипові значення.
          Порожні необов'язкові поля в розрахунок не входять.
        </p>
      </section>

      <section className="analytics__section" aria-labelledby="analytics-team">
        <h3 id="analytics-team">Що ці цифри кажуть команді?</h3>
        <ul className="analytics__insights">
          {insights.map((insight) => (
            <li key={insight}>{insight}</li>
          ))}
        </ul>
      </section>
    </section>
  )
}

export default AnalyticsPanel
