import { questions } from '../config/questions.ts'
import { PET_TYPES } from '../types/survey.ts'
import type {
  PetType,
  Question,
  QuestionId,
  QuestionSection,
  SurveyResponse,
} from '../types/survey.ts'
import { isSurveyResponse } from './storage.ts'
import { isQuestionVisible } from './validation.ts'
import type { FormValue, FormValues } from './validation.ts'

const SECTION_ORDER: QuestionSection[] = [
  'common_start',
  'dog',
  'cat',
  'other',
  'common_end',
]

// Сортування за секцією гарантує, що common_end (питання №3) завжди останнє.
const sortedQuestions = [...questions].sort(
  (a, b) =>
    SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) ||
    a.order - b.order,
)

const isPetSection = (section: string): section is PetType =>
  (PET_TYPES as readonly string[]).includes(section)

/** Обрана тварина або null, якщо в питанні №2 ще нічого не вибрано. */
export function getSelectedPetType(values: FormValues): PetType | null {
  const { petType } = values
  return typeof petType === 'string' && isPetSection(petType) ? petType : null
}

/** Питання форми в порядку: common_start → секція обраної тварини → common_end; лише видимі. */
export function getActiveQuestions(values: FormValues): Question[] {
  const petType = getSelectedPetType(values)
  return sortedQuestions.filter(
    (q) =>
      (!isPetSection(q.section) || q.section === petType) &&
      isQuestionVisible(q, values),
  )
}

/**
 * Нові значення після зміни поля:
 * - зміна petType на інше значення → видаляються значення всіх питань секцій тварин;
 * - видаляються значення питань, що через цю зміну стали невидимими (visibleWhen).
 */
export function applyFieldChange(
  values: FormValues,
  id: QuestionId,
  value: FormValue,
): FormValues {
  const next: FormValues = { ...values, [id]: value }

  if (id === 'petType' && value !== values.petType) {
    for (const q of questions) {
      if (isPetSection(q.section)) delete next[q.id]
    }
  }

  for (const q of questions) {
    if (q.validation?.visibleWhen?.questionId === id && !isQuestionVisible(q, next)) {
      delete next[q.id]
    }
  }

  return next
}

const toStoredAnswer = (
  question: Question,
  value: FormValue | undefined,
  values: FormValues,
): string | string[] | number | null => {
  if (question.type === 'checkbox') return Array.isArray(value) ? value : []
  if (!isQuestionVisible(question, values)) return null

  const raw = typeof value === 'string' ? value : ''
  const text =
    question.type === 'text' || question.type === 'textarea' ? raw.trim() : raw

  if (question.type === 'number') return text.trim() === '' ? null : Number(text)
  return text === '' && !question.required ? null : text
}

/** Будує SurveyResponse лише з питань секції обраної тварини; null, якщо дані не валідні за схемою. */
export function buildResponse(
  values: FormValues,
  now: Date = new Date(),
): SurveyResponse | null {
  const petType = getSelectedPetType(values)
  if (petType === null) return null

  const petAnswers: Record<string, unknown> = {}
  for (const q of questions) {
    if (q.section === petType) {
      petAnswers[q.id] = toStoredAnswer(q, values[q.id], values)
    }
  }

  const text = (id: QuestionId) => {
    const value = values[id]
    return typeof value === 'string' ? value.trim() : ''
  }

  const candidate: unknown = {
    id: crypto.randomUUID(),
    submittedAt: now.toISOString(),
    respondentName: text('respondentName'),
    petType,
    petAnswers,
    funnyStory: text('funnyStory'),
  }

  return isSurveyResponse(candidate) ? candidate : null
}
