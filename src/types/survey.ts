export const PET_TYPES = ['dog', 'cat', 'other'] as const
export type PetType = (typeof PET_TYPES)[number]

export type QuestionSection = 'common_start' | PetType | 'common_end'

export type QuestionType =
  | 'text'
  | 'textarea'
  | 'radio'
  | 'select'
  | 'checkbox'
  | 'number'

export interface QuestionOption {
  value: string
  label: string
}

/** Відповіді для собаки. Незаповнені необов'язкові поля: null, checkbox — []. */
export interface DogAnswers {
  dogBreed: string
  dogActivities: string[]
  dogTraining: string | null
  dogWalksPerDay: number | null
}

/** Відповіді для кота. Незаповнені необов'язкові поля: null, checkbox — []. */
export interface CatAnswers {
  catName: string
  catLivingPlace: string
  catFood: string[]
  catAge: number | null
}

/** Відповіді для іншої тварини. Невидиме «Уточніть, хто саме» — null. */
export interface OtherPetAnswers {
  otherSpecies: string
  otherSpeciesDetails: string | null
  otherCare: string[]
  otherCount: number | null
}

export type QuestionId =
  | 'respondentName'
  | 'petType'
  | 'funnyStory'
  | keyof DogAnswers
  | keyof CatAnswers
  | keyof OtherPetAnswers

export interface VisibleWhen {
  questionId: QuestionId
  equals: string
}

export interface QuestionValidation {
  minLength?: number
  min?: number
  max?: number
  integer?: boolean
  atLeastOne?: boolean
  visibleWhen?: VisibleWhen
}

export interface Question {
  id: QuestionId
  section: QuestionSection
  order: number
  label: string
  type: QuestionType
  /** Для полів із visibleWhen означає «обов'язкове, коли видиме». */
  required: boolean
  options?: QuestionOption[]
  validation?: QuestionValidation
  placeholder?: string
  helperText?: string
}

interface SurveyResponseBase {
  id: string
  /** Дата й час надсилання в ISO-форматі. */
  submittedAt: string
  respondentName: string
  funnyStory: string
}

export type SurveyResponse = SurveyResponseBase &
  (
    | { petType: 'dog'; petAnswers: DogAnswers }
    | { petType: 'cat'; petAnswers: CatAnswers }
    | { petType: 'other'; petAnswers: OtherPetAnswers }
  )
