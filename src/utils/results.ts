import { questions } from '../config/questions.ts'
import type {
  PetType,
  Question,
  QuestionId,
  QuestionOption,
  SurveyResponse,
} from '../types/survey.ts'
import { isQuestionVisible } from './validation.ts'
import type { FormValues } from './validation.ts'

export type PetFilter = PetType | 'all'
export type DateSort = 'newest' | 'oldest'
export type ViewMode = 'table' | 'cards' | 'analytics'

export interface ResponseFilters {
  pet: PetFilter
  query: string
}

/** Рядок повної анкети: текст питання та відформатована відповідь (null — без відповіді). */
export interface AnswerDetail {
  id: QuestionId
  label: string
  value: string | null
}

const findQuestion = (id: QuestionId): Question | undefined =>
  questions.find((q) => q.id === id)

/** Текст питання з конфігурації. */
export const getQuestionLabel = (id: QuestionId): string =>
  findQuestion(id)?.label ?? id

const petTypeOptions: QuestionOption[] = findQuestion('petType')?.options ?? []

/** Мітка тварини з варіантів питання «Яка у вас тварина?». */
export const getPetTypeLabel = (petType: PetType): string =>
  petTypeOptions.find((option) => option.value === petType)?.label ?? petType

export const petFilterOptions: { value: PetFilter; label: string }[] = [
  { value: 'all', label: 'Усі' },
  ...petTypeOptions.map((option) => ({
    value: option.value as PetType,
    label: option.label,
  })),
]

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Дата й час надсилання у форматі «08.12.2026, 14:35» (локальний час браузера). */
export const formatSubmittedAt = (iso: string): string =>
  dateFormatter.format(new Date(iso))

const normalize = (text: string): string => text.trim().toLocaleLowerCase('uk')

/** Фільтр за твариною та пошук підрядка в імені без урахування регістру. */
export function filterResponses(
  responses: SurveyResponse[],
  { pet, query }: ResponseFilters,
): SurveyResponse[] {
  const needle = normalize(query)
  return responses.filter(
    (response) =>
      (pet === 'all' || response.petType === pet) &&
      (needle === '' || normalize(response.respondentName).includes(needle)),
  )
}

/** Новий масив, відсортований за submittedAt; однакові дати зберігають порядок. */
export function sortResponsesByDate(
  responses: SurveyResponse[],
  sort: DateSort,
): SurveyResponse[] {
  const direction = sort === 'newest' ? -1 : 1
  return responses.toSorted(
    (a, b) =>
      direction * (Date.parse(a.submittedAt) - Date.parse(b.submittedAt)),
  )
}

/** Відповіді про тварину як пари id → значення. */
const getPetAnswerMap = (response: SurveyResponse): Map<string, unknown> =>
  new Map(Object.entries(response.petAnswers))

/** Рядкові відповіді у форматі значень форми — для перевірки visibleWhen. */
const toFormValues = (answers: Map<string, unknown>): FormValues => {
  const values: FormValues = {}
  for (const [key, value] of answers) {
    if (typeof value === 'string') values[key as QuestionId] = value
  }
  return values
}

const formatAnswer = (value: unknown): string | null => {
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : null
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string') return value
  return null
}

/** Питання секції тварини в порядку конфігурації, лише видимі за visibleWhen. */
export function getPetQuestionDetails(response: SurveyResponse): AnswerDetail[] {
  const answers = getPetAnswerMap(response)
  const values = toFormValues(answers)

  return questions
    .filter((q) => q.section === response.petType && isQuestionVisible(q, values))
    .sort((a, b) => a.order - b.order)
    .map((q) => ({ id: q.id, label: q.label, value: formatAnswer(answers.get(q.id)) }))
}

/** Короткий підсумок ключових відповідей про тварину. */
export function getResponseSummary(response: SurveyResponse): string {
  let parts: string[]

  switch (response.petType) {
    case 'dog':
      parts = [
        response.petAnswers.dogBreed,
        response.petAnswers.dogActivities.join(', '),
      ]
      break
    case 'cat':
      parts = [response.petAnswers.catName, response.petAnswers.catLivingPlace]
      break
    case 'other': {
      const { otherSpecies, otherSpeciesDetails } = response.petAnswers
      const detailsQuestion = findQuestion('otherSpeciesDetails')
      const detailsVisible =
        detailsQuestion !== undefined &&
        isQuestionVisible(detailsQuestion, { otherSpecies })
      parts = [
        detailsVisible && otherSpeciesDetails ? otherSpeciesDetails : otherSpecies,
      ]
      break
    }
  }

  return parts.filter((part) => part.trim() !== '').join(' · ')
}
