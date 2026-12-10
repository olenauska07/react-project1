import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import SurveyFields from '../components/SurveyFields.tsx'
import type { QuestionId } from '../types/survey.ts'
import { addResponse } from '../utils/storage.ts'
import {
  applyFieldChange,
  buildResponse,
  getActiveQuestions,
  pruneBadInputs,
  setBadInput,
} from '../utils/surveyForm.ts'
import { validateForm } from '../utils/validation.ts'
import type { BadInputs, FormValue, FormValues } from '../utils/validation.ts'
import './SurveyPage.css'

type SubmitStatus = 'idle' | 'success' | 'error'

function SurveyPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<FormValues>({})
  const [badInputs, setBadInputs] = useState<BadInputs>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<SubmitStatus>('idle')

  const activeQuestions = getActiveQuestions(values)

  // Помилки похідні: показуються після першої спроби надіслати й оновлюються на льоту.
  const errors = submitted
    ? validateForm(activeQuestions, values, badInputs)
    : {}

  const handleChange = (id: QuestionId, value: FormValue) => {
    const nextValues = applyFieldChange(values, id, value)
    setValues(nextValues)
    setStatus('idle')

    // Поля, що зникли з форми (зміна тварини, visibleWhen), повертаються «чистими».
    setBadInputs((prev) => pruneBadInputs(prev, nextValues))
  }

  const handleBadInputChange = (id: QuestionId, hasBadInput: boolean) => {
    setBadInputs((prev) => setBadInput(prev, id, hasBadInput))
    setStatus('idle')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    const nextErrors = validateForm(activeQuestions, values, badInputs)

    const firstInvalid = activeQuestions.find((q) => nextErrors[q.id])
    if (firstInvalid) {
      setStatus('idle')
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid.id}"]`)
        ?.focus()
      return
    }

    const response = buildResponse(values)
    if (response === null || !addResponse(response)) {
      setStatus('error')
      return
    }

    setValues({})
    setBadInputs({})
    setSubmitted(false)
    setStatus('success')
  }

  return (
    <section>
      <h1>Опитування про домашніх тварин</h1>
      <p>Розкажіть про себе та вашого домашнього улюбленця.</p>

      <form
        ref={formRef}
        className="survey-form"
        noValidate
        onSubmit={handleSubmit}
      >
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

        <button type="submit" className="survey-form__submit">
          Надіслати
        </button>

        {status === 'success' && (
          <p role="status" className="survey-form__success">
            Відповідь збережено. Дякуємо!
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="survey-form__error">
            Не вдалося зберегти відповідь. Спробуйте ще раз.
          </p>
        )}
      </form>
    </section>
  )
}

export default SurveyPage
