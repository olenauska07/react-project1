import { useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent, SyntheticEvent } from 'react'
import type { QuestionId, SurveyResponse } from '../types/survey.ts'
import {
  applyFieldChange,
  buildEditedResponse,
  getActiveQuestions,
  isFormDirty,
  pruneBadInputs,
  responseToFormValues,
  setBadInput,
} from '../utils/surveyForm.ts'
import { validateForm } from '../utils/validation.ts'
import type { BadInputs, FormValue, FormValues } from '../utils/validation.ts'
import ConfirmDialog from './ConfirmDialog.tsx'
import SurveyFields from './SurveyFields.tsx'
import '../pages/SurveyPage.css'
import './EditResponseDialog.css'

interface EditResponseDialogProps {
  response: SurveyResponse
  /** Зберігає запис; false — помилка сховища (форма лишається відкритою). */
  onSave: (updated: SurveyResponse) => boolean
  /** Закриття без збереження (після підтвердження, якщо були зміни). */
  onCancel: () => void
}

/** Модальна форма редагування анкети на нативному <dialog>; відкривається під час монтування. */
function EditResponseDialog({ response, onSave, onCancel }: EditResponseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [initialValues] = useState<FormValues>(() => responseToFormValues(response))
  const [values, setValues] = useState<FormValues>(initialValues)
  const [badInputs, setBadInputs] = useState<BadInputs>({})
  const [submitted, setSubmitted] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const activeQuestions = getActiveQuestions(values)

  // Помилки похідні: показуються після першої спроби зберегти й оновлюються на льоту.
  const errors = submitted
    ? validateForm(activeQuestions, values, badInputs)
    : {}

  const handleChange = (id: QuestionId, value: FormValue) => {
    const nextValues = applyFieldChange(values, id, value)
    setValues(nextValues)
    setBadInputs((prev) => pruneBadInputs(prev, nextValues))
    setSaveError(false)
  }

  const handleBadInputChange = (id: QuestionId, hasBadInput: boolean) => {
    setBadInputs((prev) => setBadInput(prev, id, hasBadInput))
    setSaveError(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    const nextErrors = validateForm(activeQuestions, values, badInputs)
    const firstInvalid = activeQuestions.find((q) => nextErrors[q.id])
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid.id}"]`)
        ?.focus()
      return
    }

    const updated = buildEditedResponse(values, response)
    if (updated === null || !onSave(updated)) setSaveError(true)
  }

  // «Скасувати», Esc і клік по фону: з незбереженими змінами — спершу підтвердження.
  const requestClose = () => {
    const hasChanges =
      isFormDirty(initialValues, values) || Object.keys(badInputs).length > 0
    if (hasChanges) setDiscardOpen(true)
    else onCancel()
  }

  const handleCancelEvent = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    requestClose()
  }

  // Клік поза внутрішнім контейнером — це клік по фону (::backdrop).
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) requestClose()
  }

  const titleId = `edit-dialog-title-${response.id}`

  return (
    <>
      <dialog
        ref={dialogRef}
        className="edit-dialog"
        aria-labelledby={titleId}
        onCancel={handleCancelEvent}
        // Браузер може закрити діалог примусово (повторний Esc) — як «Відкинути».
        onClose={onCancel}
        onClick={handleClick}
      >
        <form
          ref={formRef}
          className="survey-form edit-dialog__form"
          noValidate
          onSubmit={handleSubmit}
        >
          <h2 id={titleId} className="edit-dialog__title">
            Редагування анкети: {response.respondentName}
          </h2>

          <p className="survey-form__hint">
            <span className="survey-form__required" aria-hidden="true">
              *
            </span>{' '}
            — обов'язкове поле
          </p>

          <SurveyFields
            values={values}
            errors={errors}
            onChange={handleChange}
            onBadInputChange={handleBadInputChange}
          />

          {saveError && (
            <p role="alert" className="survey-form__error">
              Не вдалося зберегти зміни. Перевірте, чи доступне сховище браузера.
            </p>
          )}

          <div className="edit-dialog__actions">
            <button type="button" className="edit-dialog__cancel" onClick={requestClose}>
              Скасувати
            </button>
            <button type="submit" className="survey-form__submit">
              Зберегти зміни
            </button>
          </div>
        </form>
      </dialog>

      {discardOpen && (
        <ConfirmDialog
          title="Відкинути зміни?"
          message="Незбережені зміни в анкеті буде втрачено."
          confirmLabel="Відкинути"
          onConfirm={onCancel}
          onCancel={() => setDiscardOpen(false)}
        />
      )}
    </>
  )
}

export default EditResponseDialog
