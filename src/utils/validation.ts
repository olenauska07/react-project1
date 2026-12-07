import type { Question, QuestionId } from '../types/survey.ts'

/** Значення полів форми. У T-03 усі поля рядкові; checkbox (string[]) додається в T-04. */
export type FormValues = Partial<Record<QuestionId, string>>

/** Помилки форми: лише поля з помилками. */
export type FormErrors = Partial<Record<QuestionId, string>>

const isEmpty = (question: Question, value: string): boolean =>
  question.type === 'radio' ? value === '' : value.trim() === ''

const requiredMessage = (question: Question): string =>
  question.type === 'radio'
    ? 'Оберіть один із варіантів'
    : "Це поле обов'язкове"

/** Повертає текст помилки або null, якщо значення валідне. */
export function validateQuestion(
  question: Question,
  value: string | undefined,
): string | null {
  const current = value ?? ''

  if (isEmpty(question, current)) {
    return question.required ? requiredMessage(question) : null
  }

  const minLength = question.validation?.minLength
  if (minLength !== undefined) {
    const length = current.trim().length
    if (length < minLength) {
      return `Мінімум ${minLength} символів (зараз: ${length})`
    }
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
