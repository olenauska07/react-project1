import type { Question, QuestionId } from '../types/survey.ts'

/** Значення поля у формі: рядок (text/textarea/radio/select/number) або масив (checkbox). */
export type FormValue = string | string[]

/** Значення полів форми. */
export type FormValues = Partial<Record<QuestionId, FormValue>>

/** Помилки форми: лише поля з помилками. */
export type FormErrors = Partial<Record<QuestionId, string>>

const asString = (value: FormValue | undefined): string =>
  typeof value === 'string' ? value : ''

const isEmpty = (question: Question, value: FormValue | undefined): boolean => {
  switch (question.type) {
    case 'checkbox':
      return !Array.isArray(value) || value.length === 0
    case 'radio':
    case 'select':
      return asString(value) === ''
    default:
      return asString(value).trim() === ''
  }
}

const requiredMessage = (question: Question): string => {
  switch (question.type) {
    case 'radio':
      return 'Оберіть один із варіантів'
    case 'select':
      return 'Оберіть значення зі списку'
    case 'checkbox':
      return 'Оберіть хоча б один варіант'
    default:
      return "Це поле обов'язкове"
  }
}

const validateNumber = (question: Question, raw: string): string | null => {
  const { min, max, integer } = question.validation ?? {}
  const number = Number(raw.trim())

  if (!Number.isFinite(number) || (integer && !Number.isInteger(number))) {
    return integer ? 'Введіть ціле число' : 'Введіть число'
  }

  const belowMin = min !== undefined && number < min
  const aboveMax = max !== undefined && number > max
  if (!belowMin && !aboveMax) return null

  if (min !== undefined && max !== undefined) {
    return `Значення має бути від ${min} до ${max}`
  }
  return min !== undefined
    ? `Значення має бути не менше ${min}`
    : `Значення має бути не більше ${max}`
}

/** Чи видиме питання з урахуванням validation.visibleWhen. */
export function isQuestionVisible(
  question: Question,
  values: FormValues,
): boolean {
  const condition = question.validation?.visibleWhen
  if (!condition) return true
  return values[condition.questionId] === condition.equals
}

/** Повертає текст помилки або null, якщо значення валідне. */
export function validateQuestion(
  question: Question,
  value: FormValue | undefined,
): string | null {
  if (isEmpty(question, value)) {
    const mustBeFilled = question.required || question.validation?.atLeastOne
    return mustBeFilled ? requiredMessage(question) : null
  }

  const minLength = question.validation?.minLength
  if (minLength !== undefined) {
    const length = asString(value).trim().length
    if (length < minLength) {
      return `Мінімум ${minLength} символів (зараз: ${length})`
    }
  }

  if (question.type === 'number') {
    return validateNumber(question, asString(value))
  }

  return null
}

/** Перевіряє всі передані питання; у результаті лише поля з помилками. */
export function validateForm(
  questions: Question[],
  values: FormValues,
): FormErrors {
  const errors: FormErrors = {}
  for (const question of questions) {
    const error = validateQuestion(question, values[question.id])
    if (error !== null) errors[question.id] = error
  }
  return errors
}
