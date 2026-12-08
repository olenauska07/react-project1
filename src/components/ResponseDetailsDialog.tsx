import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { sectionTitles } from '../config/questions.ts'
import type { SurveyResponse } from '../types/survey.ts'
import {
  formatSubmittedAt,
  getPetQuestionDetails,
  getPetTypeLabel,
  getQuestionLabel,
} from '../utils/results.ts'
import './ResponseDetailsDialog.css'

interface ResponseDetailsDialogProps {
  response: SurveyResponse
  /** Викликається після закриття (кнопка, Esc, клік по фону). */
  onClose: () => void
}

const EMPTY_VALUE = '—'

function ResponseDetailsDialog({ response, onClose }: ResponseDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  // Клік поза внутрішнім контейнером — це клік по фону (::backdrop).
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close()
  }

  const titleId = `response-dialog-title-${response.id}`

  return (
    <dialog
      ref={dialogRef}
      className="response-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleClick}
    >
      <div className="response-dialog__content">
        <header className="response-dialog__header">
          <h2 id={titleId} className="response-dialog__title">
            Анкета: {response.respondentName}
          </h2>
          <button type="button" className="response-dialog__close" onClick={close}>
            Закрити
          </button>
        </header>

        <dl className="response-dialog__list">
          <div className="response-dialog__item">
            <dt>Дата</dt>
            <dd>
              <time dateTime={response.submittedAt}>
                {formatSubmittedAt(response.submittedAt)}
              </time>
            </dd>
          </div>
          <div className="response-dialog__item">
            <dt>{getQuestionLabel('respondentName')}</dt>
            <dd>{response.respondentName}</dd>
          </div>
          <div className="response-dialog__item">
            <dt>{getQuestionLabel('petType')}</dt>
            <dd>{getPetTypeLabel(response.petType)}</dd>
          </div>
        </dl>

        <h3 className="response-dialog__section-title">
          {sectionTitles[response.petType]}
        </h3>
        <dl className="response-dialog__list">
          {getPetQuestionDetails(response).map((detail) => (
            <div key={detail.id} className="response-dialog__item">
              <dt>{detail.label}</dt>
              <dd className={detail.value === null ? 'response-dialog__empty' : undefined}>
                {detail.value ?? EMPTY_VALUE}
              </dd>
            </div>
          ))}
        </dl>

        <dl className="response-dialog__list response-dialog__list--story">
          <div className="response-dialog__item">
            <dt>{getQuestionLabel('funnyStory')}</dt>
            <dd className="response-dialog__story">{response.funnyStory}</dd>
          </div>
        </dl>
      </div>
    </dialog>
  )
}

export default ResponseDetailsDialog
