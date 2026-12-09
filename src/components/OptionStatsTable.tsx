import type { CheckboxStat } from '../utils/analytics.ts'
import { formatPercent } from '../utils/analytics.ts'
import { getPetTypeLabel } from '../utils/results.ts'
import './AnalyticsPanel.css'

interface OptionStatsTableProps {
  stat: CheckboxStat
}

/** Усі варіанти checkbox-питання за спаданням кількості. */
function OptionStatsTable({ stat }: OptionStatsTableProps) {
  const optional = stat.questionId === 'otherCare' ? ' (необов\'язкове)' : ''

  return (
    <div className="analytics__table-wrapper">
      <table className="analytics__table">
        <caption>
          {stat.label} ({getPetTypeLabel(stat.petType)}){optional} — відповіли{' '}
          {stat.respondents}
        </caption>
        <thead>
          <tr>
            <th scope="col">Варіант</th>
            <th scope="col" className="analytics__num">
              Кількість
            </th>
            <th scope="col" className="analytics__num">
              Частка
            </th>
          </tr>
        </thead>
        <tbody>
          {stat.options.map((option) => (
            <tr
              key={option.value}
              className={option.count === 0 ? 'analytics__muted' : undefined}
            >
              <th scope="row">{option.label}</th>
              <td className="analytics__num">{option.count}</td>
              <td className="analytics__num">{formatPercent(option.percent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OptionStatsTable
