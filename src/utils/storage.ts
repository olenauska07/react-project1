import { questions } from '../config/questions.ts'
import { PET_TYPES } from '../types/survey.ts'
import type { PetType, Question, SurveyResponse } from '../types/survey.ts'

export const STORAGE_KEY = 'pet-survey:responses'

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isPetType = (value: unknown): value is PetType =>
  typeof value === 'string' && (PET_TYPES as readonly string[]).includes(value)

const isAnswerValid = (question: Question, value: unknown): boolean => {
  switch (question.type) {
    case 'checkbox':
      return (
        Array.isArray(value) && value.every((item) => typeof item === 'string')
      )
    case 'number':
      return value === null || (typeof value === 'number' && Number.isFinite(value))
    default: {
      const alwaysPresent =
        question.required && !question.validation?.visibleWhen
      return typeof value === 'string' || (!alwaysPresent && value === null)
    }
  }
}

/** Перевіряє petAnswers за конфігурацією питань секції обраної тварини. */
const isPetAnswersValid = (petType: PetType, petAnswers: unknown): boolean => {
  if (!isRecord(petAnswers)) return false

  const sectionQuestions = questions.filter((q) => q.section === petType)
  const allowedIds = new Set<string>(sectionQuestions.map((q) => q.id))

  // Лише відповіді для поточної тварини, без залишків від інших.
  if (Object.keys(petAnswers).some((key) => !allowedIds.has(key))) return false

  return sectionQuestions.every((q) => isAnswerValid(q, petAnswers[q.id]))
}

export const isSurveyResponse = (value: unknown): value is SurveyResponse => {
  if (!isRecord(value)) return false

  const { id, submittedAt, respondentName, funnyStory, petType, petAnswers } =
    value

  return (
    typeof id === 'string' &&
    typeof submittedAt === 'string' &&
    !Number.isNaN(Date.parse(submittedAt)) &&
    typeof respondentName === 'string' &&
    typeof funnyStory === 'string' &&
    isPetType(petType) &&
    isPetAnswersValid(petType, petAnswers)
  )
}

/**
 * Зчитує масив відповідей. Порожнє, пошкоджене або невалідне сховище
 * дає [] (сирі дані не видаляються); невалідні записи відфільтровуються.
 */
export function loadResponses(): SurveyResponse[] {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch (error) {
    console.warn('Не вдалося прочитати localStorage:', error)
    return []
  }

  if (raw === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    console.warn(`Пошкоджений JSON у ключі "${STORAGE_KEY}":`, error)
    return []
  }

  if (!Array.isArray(parsed)) {
    console.warn(`У ключі "${STORAGE_KEY}" очікувався масив відповідей.`)
    return []
  }

  const responses = parsed.filter(isSurveyResponse)
  const skipped = parsed.length - responses.length
  if (skipped > 0) {
    console.warn(`Пропущено невалідних записів у "${STORAGE_KEY}": ${skipped}`)
  }
  return responses
}

/** Повністю перезаписує масив відповідей. Повертає false у разі помилки. */
export function saveResponses(responses: SurveyResponse[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(responses))
    return true
  } catch (error) {
    console.warn('Не вдалося зберегти відповіді в localStorage:', error)
    return false
  }
}

/** Додає одну відповідь у кінець масиву. Повертає false у разі помилки. */
export function addResponse(response: SurveyResponse): boolean {
  return saveResponses([...loadResponses(), response])
}

/** Додає кілька відповідей у кінець масиву. Повертає false у разі помилки. */
export function addResponses(responses: SurveyResponse[]): boolean {
  return saveResponses([...loadResponses(), ...responses])
}

/**
 * Замінює запис із тим самим id на updated (позиція в масиві зберігається).
 * false, якщо updated не проходить isSurveyResponse, запису з таким id немає
 * або збереження не вдалося. Інші записи не змінюються.
 */
export function updateResponse(updated: SurveyResponse): boolean {
  if (!isSurveyResponse(updated)) return false

  const responses = loadResponses()
  const index = responses.findIndex((response) => response.id === updated.id)
  if (index === -1) return false

  return saveResponses(responses.with(index, updated))
}

/**
 * Видаляє запис за id. false, якщо запису немає або збереження не вдалося.
 * Інші записи та їхній порядок не змінюються.
 */
export function deleteResponse(id: string): boolean {
  const responses = loadResponses()
  const next = responses.filter((response) => response.id !== id)
  if (next.length === responses.length) return false

  return saveResponses(next)
}

/** Видаляє всі відповіді. Повертає false у разі помилки. */
export function clearResponses(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (error) {
    console.warn('Не вдалося очистити відповіді в localStorage:', error)
    return false
  }
}
