import type { NumericStat } from '../utils/analytics.ts'
import { formatStatValue } from '../utils/analytics.ts'
import { getPetTypeLabel } from '../utils/results.ts'
import './AnalyticsPanel.css'

interface NumericStatsTableProps {
  stats: NumericStat[]
}

/** Середнє й медіана для числових питань; порожні поля не враховуються. */
function NumericStatsTable({ stats }: NumericStatsTableProps) {
  return (
    <div className="analytics__table-wrapper">
      <table className="analytics__table">
        <caption>Середнє і медіана для числових питань</caption>
        <thead>
          <tr>
            <th scope="col">Питання</th>
            <th scope="col" className="analytics__num">
              Середнє
            </th>
            <th scope="col" className="analytics__num">
              Медіана
            </th>
            <th scope="col" className="analytics__num">
              Відповідей з числом
            </th>
          </tr>
        </thead>
        <tbody>
          {stats.map((stat) => (
            <tr
              key={stat.questionId}
              className={stat.count === 0 ? 'analytics__muted' : undefined}
            >
              <th scope="row">
                {stat.label} ({getPetTypeLabel(stat.petType)})
              </th>
              <td className="analytics__num">{formatStatValue(stat.mean)}</td>
              <td className="analytics__num">{formatStatValue(stat.median)}</td>
              <td className="analytics__num">
                {stat.count === 0 ? '0 — немає даних' : stat.count}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default NumericStatsTable
