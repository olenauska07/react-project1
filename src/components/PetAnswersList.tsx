import type { SurveyResponse } from '../types/survey.ts'
import { getPetQuestionDetails } from '../utils/results.ts'
import './PetAnswersList.css'

interface PetAnswersListProps {
  response: SurveyResponse
  /** Додатковий клас, наприклад компактний варіант на картці. */
  className?: string
}

const EMPTY_VALUE = '—'

/** Питання про тварину та відповіді на них; без відповіді — приглушене «—». */
function PetAnswersList({ response, className }: PetAnswersListProps) {
  const listClassName = className ? `pet-answers ${className}` : 'pet-answers'

  return (
    <dl className={listClassName}>
      {getPetQuestionDetails(response).map((detail) => (
        <div key={detail.id} className="pet-answers__item">
          <dt>{detail.label}</dt>
          <dd className={detail.value === null ? 'pet-answers__empty' : undefined}>
            {detail.value ?? EMPTY_VALUE}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default PetAnswersList
