import type { SurveyResponse } from '../types/survey.ts'
import { formatSubmittedAt, getQuestionLabel } from '../utils/results.ts'
import PetAnswersList from './PetAnswersList.tsx'
import PetBadge from './PetBadge.tsx'
import './ResponsesCards.css'

interface ResponsesCardsProps {
  /** Уже відфільтровані та відсортовані записи. */
  responses: SurveyResponse[]
  onSelect: (response: SurveyResponse) => void
}

const storyLabel = getQuestionLabel('funnyStory')

function ResponsesCards({ responses, onSelect }: ResponsesCardsProps) {
  return (
    <ul className="responses-cards" aria-label="Зібрані відповіді">
      {responses.map((response) => {
        const titleId = `response-card-title-${response.id}`

        return (
          <li key={response.id}>
            <article
              className={`response-card response-card--${response.petType}`}
              aria-labelledby={titleId}
            >
              <header className="response-card__header">
                <h2 id={titleId} className="response-card__title">
                  {response.respondentName}
                </h2>
                <div className="response-card__meta">
                  <PetBadge petType={response.petType} />
                  <time className="response-card__date" dateTime={response.submittedAt}>
                    {formatSubmittedAt(response.submittedAt)}
                  </time>
                </div>
              </header>

              <PetAnswersList response={response} className="pet-answers--compact" />

              <div className="response-card__story-block">
                <p className="response-card__story-label">{storyLabel}</p>
                <p className="response-card__story">{response.funnyStory}</p>
              </div>

              <button
                type="button"
                className="response-card__more"
                aria-label={`Детальніше: ${response.respondentName}`}
                onClick={() => onSelect(response)}
              >
                Детальніше
              </button>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

export default ResponsesCards
