import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import QuestionField from '../components/QuestionField.tsx'
import { sectionTitles } from '../config/questions.ts'
import type { Question, QuestionId } from '../types/survey.ts'
import { addResponse } from '../utils/storage.ts'
import {
  applyFieldChange,
  buildResponse,
  getActiveQuestions,
  getSelectedPetType,
} from '../utils/surveyForm.ts'
import { validateForm } from '../utils/validation.ts'
import type { FormErrors, FormValue, FormValues } from '../utils/validation.ts'
import './SurveyPage.css'

type SubmitStatus = 'idle' | 'success' | 'error'

function SurveyPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<FormValues>({})
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<SubmitStatus>('idle')

  const activeQuestions = getActiveQuestions(values)
  const petType = getSelectedPetType(values)

  const handleChange = (id: QuestionId, value: FormValue) => {
    const nextValues = applyFieldChange(values, id, value)
    setValues(nextValues)
    setStatus('idle')
    if (submitted) {
      setErrors(validateForm(getActiveQuestions(nextValues), nextValues))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    const nextErrors = validateForm(activeQuestions, values)
    setErrors(nextErrors)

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
    setErrors({})
    setSubmitted(false)
    setStatus('success')
  }

  const renderField = (question: Question) => (
    <QuestionField
      key={question.id}
      question={question}
      value={values[question.id] ?? (question.type === 'checkbox' ? [] : '')}
      error={errors[question.id]}
      onChange={handleChange}
    />
  )

  const petQuestions = activeQuestions.filter((q) => q.section === petType)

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

        {activeQuestions
          .filter((q) => q.section === 'common_start')
          .map(renderField)}

        {petType && (
          <section
            className="survey-form__section"
            aria-labelledby={`section-${petType}`}
          >
            <h2 id={`section-${petType}`} className="survey-form__section-title">
              {sectionTitles[petType]}
            </h2>
            {petQuestions.map(renderField)}
          </section>
        )}

        {activeQuestions
          .filter((q) => q.section === 'common_end')
          .map(renderField)}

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
