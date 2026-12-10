import { questions } from '../config/questions.ts'
import { PET_TYPES } from '../types/survey.ts'
import type {
  CatAnswers,
  DogAnswers,
  OtherPetAnswers,
  PetType,
  Question,
  QuestionId,
  SurveyResponse,
} from '../types/survey.ts'
import { generateId } from './id.ts'
import { isSurveyResponse } from './storage.ts'

/** Скільки тестових відповідей додає одна генерація. */
export const SEED_COUNT = 20

export interface SeedOptions {
  /** Момент «зараз», від якого рахуються дні. За замовчуванням new Date(). */
  now?: Date
  /** Джерело випадковості [0, 1). За замовчуванням Math.random. */
  random?: () => number
}

type Random = () => number

/** 8 собак / 7 котів / 5 інших = SEED_COUNT. */
const PET_PLAN: Record<PetType, number> = { dog: 8, cat: 7, other: 5 }

/** Зсуви в днях від сьогодні: кожен із 7 попередніх днів щонайменше двічі (разом SEED_COUNT). */
const DAY_OFFSETS = [1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6]

/** Години надсилання: 08:00–21:59 за локальним часом. */
const FIRST_HOUR = 8
const LAST_HOUR = 21

/** Реалістичні верхні межі (у межах обмежень конфігурації). */
const REALISTIC_CAT_AGE_MAX = 20
const REALISTIC_OTHER_COUNT_MAX = 5

const RESPONDENT_NAMES = [
  'Олена',
  'Андрій',
  'Марія',
  'Тарас',
  'Ірина',
  'Богдан',
  'Наталія',
  'Олександр',
  'Софія',
  'Дмитро',
  'Юлія',
  'Максим',
  'Катерина',
  'Остап',
  'Оксана',
  'Василь',
  'Анна',
  'Сергій',
  'Дарина',
  'Микола',
  'Христина',
  'Роман',
  'Леся',
  'Ярослав',
]

const CAT_NAMES = [
  'Мурчик',
  'Барсик',
  'Сіма',
  'Пушок',
  'Рижик',
  'Маркіза',
  'Тигра',
  'Васько',
  'Луна',
  'Кекс',
]

const OTHER_SPECIES_DETAILS = ['Шиншила', 'Їжак', 'Тхір', 'Ігуана']

const FUNNY_STORIES: Record<PetType, string[]> = {
  dog: [
    'Пес вкрав зі столу цілий батон і заховав його в моїх капцях.',
    'Наша собака боїться пилососа, але щоранку ганяється за поштарем.',
    'Він навчився відчиняти холодильник лапою і тепер робить це щоночі.',
    'На прогулянці собака витягла з калюжі чийсь чобіт і гордо несла додому.',
    'Пес гавкає на власне відображення в дзеркалі вже третій рік поспіль.',
    'Під час грози собака залізла у ванну й відмовлялася звідти виходити.',
  ],
  cat: [
    'Кіт заснув у коробці від взуття, хоча вона в нього явно замала.',
    'Щоранку о п\'ятій кіт скидає зі столу рівно одну ручку і чекає реакції.',
    'Кішка навчилася вмикати кран і тепер п\'є воду тільки звідти.',
    'Кіт сховався в шафі, і ми пів дня шукали його по всьому під\'їзду.',
    'Наш кіт обожнює огірки і краде їх прямо з тарілки.',
    'Кішка лягає на клавіатуру щоразу, коли я починаю робочий дзвінок.',
  ],
  other: [
    'Папуга навчився імітувати дзвінок телефона, і ми постійно шукаємо слухавку.',
    'Хом\'як утік із клітки й через тиждень знайшовся в мішку з крупою.',
    'Кролик прогриз дріт від зарядки і тепер ховається, коли бачить ноутбук.',
    'Черепаха щоранку повільно, але впевнено йде до миски раніше за всіх.',
    'Рибки збираються біля скла щоразу, коли хтось проходить повз акваріум.',
    'Їжак уночі тупотить по квартирі так голосно, ніби там ходить людина.',
  ],
}

const findQuestion = (id: QuestionId): Question => {
  const question = questions.find((q) => q.id === id)
  if (!question) throw new Error(`Питання "${id}" відсутнє в конфігурації`)
  return question
}

/** Значення варіантів питання з конфігурації. */
const optionValues = (id: QuestionId): string[] => {
  const values = findQuestion(id).options?.map((option) => option.value) ?? []
  if (values.length === 0) {
    throw new Error(`Питання "${id}" не має варіантів у конфігурації`)
  }
  return values
}

/** Межі числового питання з конфігурації (realisticMax обмежує зверху за потреби). */
const numberRange = (
  id: QuestionId,
  realisticMax?: number,
): { min: number; max: number } => {
  const { min = 0, max } = findQuestion(id).validation ?? {}
  const upper = [max, realisticMax].filter((v): v is number => v !== undefined)
  if (upper.length === 0) {
    throw new Error(`Для питання "${id}" не задано верхньої межі`)
  }
  return { min, max: Math.min(...upper) }
}

/** Значення otherSpecies, за якого з'являється «Уточніть, хто саме». */
const OTHER_SPECIES_CUSTOM = (() => {
  const value = findQuestion('otherSpeciesDetails').validation?.visibleWhen?.equals
  if (value === undefined) {
    throw new Error('Для "otherSpeciesDetails" не задано visibleWhen')
  }
  return value
})()

const randomInt = (random: Random, min: number, max: number): number =>
  min + Math.floor(random() * (max - min + 1))

const pick = <T>(random: Random, items: readonly T[]): T =>
  items[randomInt(random, 0, items.length - 1)]

const chance = (random: Random, probability: number): boolean =>
  random() < probability

/** Перемішана копія (Фішер—Єйтс). */
const shuffle = <T>(random: Random, items: readonly T[]): T[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(random, 0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Випадкова підмножина (не менше min елементів) у порядку конфігурації. */
const randomSubset = (random: Random, items: string[], min: number): string[] => {
  const chosen = new Set(items.filter(() => chance(random, 0.5)))
  const rest = shuffle(
    random,
    items.filter((item) => !chosen.has(item)),
  )
  while (chosen.size < min) {
    const item = rest.pop()
    if (item === undefined) break
    chosen.add(item)
  }
  return items.filter((item) => chosen.has(item))
}

/**
 * Як заповнювати необов'язкові поля запису:
 * empty — усі порожні; filled — усі заповнені; random — кожне порожнє з імовірністю.
 */
type FillMode = 'empty' | 'filled' | 'random'

/** Значення необов'язкового поля або empty-значення залежно від режиму. */
const optional = <T, E>(
  random: Random,
  mode: FillMode,
  emptyProbability: number,
  empty: E,
  make: () => T,
): T | E => {
  if (mode === 'empty') return empty
  if (mode === 'random' && chance(random, emptyProbability)) return empty
  return make()
}

/** Випадкова дата: локальна північ сьогодні − dayOffset днів + час 08:00–21:59. */
const randomDate = (random: Random, now: Date, dayOffset: number): Date =>
  new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - dayOffset,
    randomInt(random, FIRST_HOUR, LAST_HOUR),
    randomInt(random, 0, 59),
    randomInt(random, 0, 59),
  )

const createDogAnswers = (random: Random, mode: FillMode): DogAnswers => {
  const walks = numberRange('dogWalksPerDay')
  return {
    dogBreed: pick(random, optionValues('dogBreed')),
    dogActivities: randomSubset(random, optionValues('dogActivities'), 1),
    dogTraining: optional(random, mode, 0.3, null, () =>
      pick(random, optionValues('dogTraining')),
    ),
    dogWalksPerDay: optional(random, mode, 0.25, null, () =>
      randomInt(random, walks.min, walks.max),
    ),
  }
}

const createCatAnswers = (random: Random, mode: FillMode): CatAnswers => {
  const age = numberRange('catAge', REALISTIC_CAT_AGE_MAX)
  return {
    catName: pick(random, CAT_NAMES),
    catLivingPlace: pick(random, optionValues('catLivingPlace')),
    catFood: randomSubset(random, optionValues('catFood'), 1),
    catAge: optional(random, mode, 0.25, null, () =>
      randomInt(random, age.min, age.max),
    ),
  }
}

const createOtherAnswers = (
  random: Random,
  mode: FillMode,
  forceCustomSpecies: boolean,
): OtherPetAnswers => {
  const count = numberRange('otherCount', REALISTIC_OTHER_COUNT_MAX)
  const otherSpecies = forceCustomSpecies
    ? OTHER_SPECIES_CUSTOM
    : pick(random, optionValues('otherSpecies'))
  return {
    otherSpecies,
    otherSpeciesDetails:
      otherSpecies === OTHER_SPECIES_CUSTOM
        ? pick(random, OTHER_SPECIES_DETAILS)
        : null,
    otherCare: optional(random, mode, 0.3, [], () =>
      randomSubset(random, optionValues('otherCare'), 1),
    ),
    otherCount: optional(random, mode, 0.3, null, () =>
      randomInt(random, count.min, count.max),
    ),
  }
}

/**
 * Генерує SEED_COUNT реалістичних відповідей: 8 собак, 7 котів, 5 інших тварин,
 * дати за 7 попередніх днів, частина необов'язкових полів порожня.
 * Кидає Error, якщо згенерований запис не відповідає схемі сховища.
 */
export function generateTestResponses({
  now = new Date(),
  random = Math.random,
}: SeedOptions = {}): SurveyResponse[] {
  const petTypes = shuffle(
    random,
    PET_TYPES.flatMap((petType) =>
      Array.from({ length: PET_PLAN[petType] }, () => petType),
    ),
  )
  const dayOffsets = shuffle(random, DAY_OFFSETS)
  const names = shuffle(random, RESPONDENT_NAMES)
  const seenByType: Record<PetType, number> = { dog: 0, cat: 0, other: 0 }

  return petTypes.map((petType, index) => {
    const indexInType = seenByType[petType]
    seenByType[petType] += 1
    // Перший запис кожного типу — з усіма порожніми необов'язковими полями,
    // другий — з усіма заповненими (щоб аналітика гарантовано мала числа).
    const mode: FillMode =
      indexInType === 0 ? 'empty' : indexInType === 1 ? 'filled' : 'random'

    const base = {
      id: generateId(),
      submittedAt: randomDate(random, now, dayOffsets[index]).toISOString(),
      respondentName: names[index],
      funnyStory: pick(random, FUNNY_STORIES[petType]),
    }

    let response: SurveyResponse
    switch (petType) {
      case 'dog':
        response = { ...base, petType, petAnswers: createDogAnswers(random, mode) }
        break
      case 'cat':
        response = { ...base, petType, petAnswers: createCatAnswers(random, mode) }
        break
      case 'other':
        response = {
          ...base,
          petType,
          // Другий запис «інша» гарантовано має «Інше» з уточненням.
          petAnswers: createOtherAnswers(random, mode, indexInType === 1),
        }
        break
    }

    if (!isSurveyResponse(response)) {
      throw new Error(`Згенерований запис не пройшов перевірку: ${base.id}`)
    }
    return response
  })
}
