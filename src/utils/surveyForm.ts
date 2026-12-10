import { questions } from '../config/questions.ts'
import { PET_TYPES } from '../types/survey.ts'
import type {
  PetType,
  Question,
  QuestionId,
  QuestionSection,
  SurveyResponse,
} from '../types/survey.ts'
import { generateId } from './id.ts'
import { isSurveyResponse } from './storage.ts'
import { isQuestionVisible } from './validation.ts'
import type { BadInputs, FormValue, FormValues } from './validation.ts'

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

/** Запис лише з питань секції обраної тварини; null, якщо дані не валідні за схемою. */
function buildCandidate(
  values: FormValues,
  id: string,
  submittedAt: string,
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
    id,
    submittedAt,
    respondentName: text('respondentName'),
    petType,
    petAnswers,
    funnyStory: text('funnyStory'),
  }

  return isSurveyResponse(candidate) ? candidate : null
}

/** Будує новий SurveyResponse лише з питань секції обраної тварини; null, якщо дані не валідні за схемою. */
export function buildResponse(
  values: FormValues,
  now: Date = new Date(),
): SurveyResponse | null {
  return buildCandidate(values, generateId(), now.toISOString())
}

/** Відредагований запис: id і submittedAt з original, решта з values. null, якщо дані не валідні за схемою. */
export function buildEditedResponse(
  values: FormValues,
  original: SurveyResponse,
): SurveyResponse | null {
  return buildCandidate(values, original.id, original.submittedAt)
}

/** Значення форми з наявного запису: рядки як є, числа → String, null → ключ відсутній, масиви → копія. */
export function responseToFormValues(response: SurveyResponse): FormValues {
  const values: FormValues = {
    respondentName: response.respondentName,
    petType: response.petType,
    funnyStory: response.funnyStory,
  }

  for (const [key, answer] of Object.entries(response.petAnswers)) {
    const id = key as QuestionId
    if (Array.isArray(answer)) values[id] = [...answer]
    else if (typeof answer === 'number') values[id] = String(answer)
    else if (typeof answer === 'string') values[id] = answer
  }

  return values
}

/** Нормалізоване значення для порівняння: '' і [] = відсутнє, checkbox — як множина. */
const comparable = (value: FormValue | undefined): string => {
  if (Array.isArray(value)) {
    return value.length === 0 ? '' : JSON.stringify(value.toSorted())
  }
  return value === undefined || value === '' ? '' : JSON.stringify(value)
}

/** Чи відрізняються значення форми від початкових (checkbox порівнюються як множини, '' = відсутнє значення). */
export function isFormDirty(initial: FormValues, current: FormValues): boolean {
  const ids = new Set([...Object.keys(initial), ...Object.keys(current)])
  return [...ids].some(
    (id) =>
      comparable(initial[id as QuestionId]) !==
      comparable(current[id as QuestionId]),
  )
}

/** Лишає позначки badInput лише для полів, які видно у формі з nextValues. */
export function pruneBadInputs(
  badInputs: BadInputs,
  nextValues: FormValues,
): BadInputs {
  const activeIds = new Set(getActiveQuestions(nextValues).map((q) => q.id))
  const next: BadInputs = {}
  for (const key of Object.keys(badInputs) as QuestionId[]) {
    if (activeIds.has(key)) next[key] = true
  }
  return next
}

/** Ставить або знімає позначку badInput поля; повертає той самий об'єкт, якщо нічого не змінилося. */
export function setBadInput(
  badInputs: BadInputs,
  id: QuestionId,
  hasBadInput: boolean,
): BadInputs {
  if ((badInputs[id] === true) === hasBadInput) return badInputs
  const next = { ...badInputs }
  if (hasBadInput) next[id] = true
  else delete next[id]
  return next
}
