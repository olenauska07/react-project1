import type { KeyboardEvent } from 'react'
import type { SurveyResponse } from '../types/survey.ts'
import {
  formatSubmittedAt,
  getPetTypeLabel,
  getResponseSummary,
} from '../utils/results.ts'
import './ResponsesTable.css'

interface ResponsesTableProps {
  /** Уже відфільтровані та відсортовані записи. */
  responses: SurveyResponse[]
  onSelect: (response: SurveyResponse) => void
}

function ResponsesTable({ responses, onSelect }: ResponsesTableProps) {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    response: SurveyResponse,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(response)
    }
  }

  return (
    <div className="responses-table__wrapper">
      <table className="responses-table">
        <caption className="responses-table__caption">Зібрані відповіді</caption>
        <thead>
          <tr>
            <th scope="col">Дата</th>
            <th scope="col">Ім'я</th>
            <th scope="col">Тварина</th>
            <th scope="col">Короткий підсумок відповідей</th>
          </tr>
        </thead>
        <tbody>
          {responses.map((response) => (
            <tr
              key={response.id}
              className="responses-table__row"
              tabIndex={0}
              aria-label={`Відкрити анкету: ${response.respondentName}`}
              onClick={() => onSelect(response)}
              onKeyDown={(event) => handleKeyDown(event, response)}
            >
              <td className="responses-table__date">
                <time dateTime={response.submittedAt}>
                  {formatSubmittedAt(response.submittedAt)}
                </time>
              </td>
              <td>{response.respondentName}</td>
              <td>{getPetTypeLabel(response.petType)}</td>
              <td>{getResponseSummary(response)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ResponsesTable
