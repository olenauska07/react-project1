import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import QuestionField from '../components/QuestionField.tsx'
import { questions } from '../config/questions.ts'
import type { QuestionId, QuestionSection } from '../types/survey.ts'
import { validateForm } from '../utils/validation.ts'
import type { FormErrors, FormValue, FormValues } from '../utils/validation.ts'
import './SurveyPage.css'

const SECTION_ORDER: QuestionSection[] = [
  'common_start',
  'dog',
  'cat',
  'other',
  'common_end',
]

// У T-03 у формі лише спільні секції; секція обраної тварини підключається в T-04.
// Сортування за секцією гарантує, що common_end (питання №3) завжди останнє.
const formQuestions = questions
  .filter((q) => q.section === 'common_start' || q.section === 'common_end')
  .sort(
    (a, b) =>
      SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) ||
      a.order - b.order,
  )

function SurveyPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<FormValues>({})
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleChange = (id: QuestionId, value: FormValue) => {
    const nextValues = { ...values, [id]: value }
    setValues(nextValues)
    setIsSuccess(false)
    if (submitted) setErrors(validateForm(formQuestions, nextValues))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    const nextErrors = validateForm(formQuestions, values)
    setErrors(nextErrors)

    const firstInvalid = formQuestions.find((q) => nextErrors[q.id])
    if (firstInvalid) {
      setIsSuccess(false)
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstInvalid.id}"]`)
        ?.focus()
      return
    }

    // Збереження в localStorage з'явиться в T-04 разом із petAnswers.
    setIsSuccess(true)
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

        {formQuestions.map((question) => (
          <QuestionField
            key={question.id}
            question={question}
            value={values[question.id] ?? ''}
            error={errors[question.id]}
            onChange={handleChange}
          />
        ))}

        <button type="submit" className="survey-form__submit">
          Надіслати
        </button>

        {isSuccess && (
          <p role="status" className="survey-form__success">
            Форму заповнено коректно
          </p>
        )}
      </form>
    </section>
  )
}

export default SurveyPage
