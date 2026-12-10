import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { sectionTitles } from '../config/questions.ts'
import type { SurveyResponse } from '../types/survey.ts'
import {
  formatSubmittedAt,
  getPetTypeLabel,
  getQuestionLabel,
} from '../utils/results.ts'
import ConfirmDialog from './ConfirmDialog.tsx'
import PetAnswersList from './PetAnswersList.tsx'
import './ResponseDetailsDialog.css'

interface ResponseDetailsDialogProps {
  response: SurveyResponse
  /** Викликається після закриття (кнопка, Esc, клік по фону). */
  onClose: () => void
  /** Перехід до редагування: батько замінює цей діалог формою редагування. */
  onEdit: () => void
  /** Видаляє запис після підтвердження; false — помилка сховища (діалог лишається відкритим). */
  onDelete: () => boolean
}

function ResponseDetailsDialog({
  response,
  onClose,
  onEdit,
  onDelete,
}: ResponseDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  // Клік поза внутрішнім контейнером — це клік по фону (::backdrop).
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) close()
  }

  const handleDeleteConfirm = () => {
    setConfirmDeleteOpen(false)
    setDeleteError(!onDelete())
  }

  const titleId = `response-dialog-title-${response.id}`
  const submittedAtText = formatSubmittedAt(response.submittedAt)

  return (
    <>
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
                  {submittedAtText}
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
          <PetAnswersList response={response} />

          <dl className="response-dialog__list response-dialog__list--story">
            <div className="response-dialog__item">
              <dt>{getQuestionLabel('funnyStory')}</dt>
              <dd className="response-dialog__story">{response.funnyStory}</dd>
            </div>
          </dl>

          <footer className="response-dialog__actions">
            <button
              type="button"
              className="response-dialog__action response-dialog__action--primary"
              onClick={onEdit}
            >
              Редагувати
            </button>
            <button
              type="button"
              className="response-dialog__action response-dialog__action--danger"
              onClick={() => setConfirmDeleteOpen(true)}
            >
              Видалити
            </button>
          </footer>

          {deleteError && (
            <p role="alert" className="response-dialog__error">
              Не вдалося видалити відповідь. Перевірте, чи доступне сховище браузера.
            </p>
          )}
        </div>
      </dialog>

      {confirmDeleteOpen && (
        <ConfirmDialog
          title="Видалити відповідь?"
          message={`Анкету «${response.respondentName}» від ${submittedAtText} буде видалено. Цю дію не можна скасувати.`}
          confirmLabel="Видалити"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      )}
    </>
  )
}

export default ResponseDetailsDialog
