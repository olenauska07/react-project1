import { questions } from '../config/questions.ts'
import { PET_TYPES } from '../types/survey.ts'
import type { PetType, QuestionOption, SurveyResponse } from '../types/survey.ts'
import { getPetTypeLabel, getQuestionLabel } from './results.ts'

export type CheckboxQuestionId = 'dogActivities' | 'catFood' | 'otherCare'
export type NumericQuestionId = 'catAge' | 'dogWalksPerDay' | 'otherCount'

/** Частка тварини серед усіх відповідей; percent — неокруглений (0–100) або null при 0 відповідей. */
export interface PetTypeStat {
  petType: PetType
  label: string
  count: number
  percent: number | null
}

export interface OptionStat {
  value: string
  label: string
  count: number
  percent: number | null
}

/** Топ варіантів checkbox-питання; respondents — відповіді з хоча б одним вибраним варіантом. */
export interface CheckboxStat {
  questionId: CheckboxQuestionId
  petType: PetType
  label: string
  respondents: number
  options: OptionStat[]
}

/** Середнє й медіана; count — кількість заповнених числових значень. */
export interface NumericStat {
  questionId: NumericQuestionId
  petType: PetType
  label: string
  count: number
  mean: number | null
  median: number | null
}

export interface Analytics {
  total: number
  byPetType: PetTypeStat[]
  checkbox: CheckboxStat[]
  numeric: NumericStat[]
}

interface MetricSource<T> {
  petType: PetType
  /** Значення для відповіді потрібної тварини; null — відповідь іншої тварини. */
  select: (response: SurveyResponse) => T | null
}

const checkboxSources: Record<CheckboxQuestionId, MetricSource<string[]>> = {
  dogActivities: {
    petType: 'dog',
    select: (r) => (r.petType === 'dog' ? r.petAnswers.dogActivities : null),
  },
  catFood: {
    petType: 'cat',
    select: (r) => (r.petType === 'cat' ? r.petAnswers.catFood : null),
  },
  otherCare: {
    petType: 'other',
    select: (r) => (r.petType === 'other' ? r.petAnswers.otherCare : null),
  },
}

const numericSources: Record<NumericQuestionId, MetricSource<number | null>> = {
  catAge: {
    petType: 'cat',
    select: (r) => (r.petType === 'cat' ? r.petAnswers.catAge : null),
  },
  dogWalksPerDay: {
    petType: 'dog',
    select: (r) => (r.petType === 'dog' ? r.petAnswers.dogWalksPerDay : null),
  },
  otherCount: {
    petType: 'other',
    select: (r) => (r.petType === 'other' ? r.petAnswers.otherCount : null),
  },
}

const CHECKBOX_ORDER: CheckboxQuestionId[] = ['dogActivities', 'catFood', 'otherCare']
const NUMERIC_ORDER: NumericQuestionId[] = ['catAge', 'dogWalksPerDay', 'otherCount']

const getOptions = (id: CheckboxQuestionId): QuestionOption[] =>
  questions.find((q) => q.id === id)?.options ?? []

/** Відсоток count від base; null, якщо base === 0. */
export const percentOf = (count: number, base: number): number | null =>
  base === 0 ? null : (count / base) * 100

export function mean(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/** Медіана відсортованої копії; для парної кількості — середнє двох центральних. */
export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

export function getPetTypeStats(responses: SurveyResponse[]): PetTypeStat[] {
  return PET_TYPES.map((petType) => {
    const count = responses.filter((r) => r.petType === petType).length
    return {
      petType,
      label: getPetTypeLabel(petType),
      count,
      percent: percentOf(count, responses.length),
    }
  })
}

export function getCheckboxStat(
  responses: SurveyResponse[],
  questionId: CheckboxQuestionId,
): CheckboxStat {
  const { petType, select } = checkboxSources[questionId]
  const options = getOptions(questionId)
  const counts = new Map<string, number>(options.map((o) => [o.value, 0]))
  let respondents = 0

  for (const response of responses) {
    const selected = select(response)
    if (selected === null || selected.length === 0) continue
    respondents += 1
    for (const value of new Set(selected)) {
      const current = counts.get(value)
      if (current !== undefined) counts.set(value, current + 1)
    }
  }

  const optionStats = options
    .map((option) => {
      const count = counts.get(option.value) ?? 0
      return {
        value: option.value,
        label: option.label,
        count,
        percent: percentOf(count, respondents),
      }
    })
    // toSorted стабільний: при рівності лишається порядок конфігурації.
    .toSorted((a, b) => b.count - a.count)

  return {
    questionId,
    petType,
    label: getQuestionLabel(questionId),
    respondents,
    options: optionStats,
  }
}

/** Лише заповнені скінченні числа відповідей потрібної тварини (null не враховується). */
export function collectNumbers(
  responses: SurveyResponse[],
  questionId: NumericQuestionId,
): number[] {
  const { select } = numericSources[questionId]
  const values: number[] = []
  for (const response of responses) {
    const value = select(response)
    if (typeof value === 'number' && Number.isFinite(value)) values.push(value)
  }
  return values
}

export function getNumericStat(
  responses: SurveyResponse[],
  questionId: NumericQuestionId,
): NumericStat {
  const values = collectNumbers(responses, questionId)
  return {
    questionId,
    petType: numericSources[questionId].petType,
    label: getQuestionLabel(questionId),
    count: values.length,
    mean: mean(values),
    median: median(values),
  }
}

export function computeAnalytics(responses: SurveyResponse[]): Analytics {
  return {
    total: responses.length,
    byPetType: getPetTypeStats(responses),
    checkbox: CHECKBOX_ORDER.map((id) => getCheckboxStat(responses, id)),
    numeric: NUMERIC_ORDER.map((id) => getNumericStat(responses, id)),
  }
}

const percentFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 })
const statFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 })

/** «71 %» або «—», якщо відсоток неможливо порахувати. */
export const formatPercent = (percent: number | null): string =>
  percent === null ? '—' : `${percentFormatter.format(percent)} %`

/** «3», «3,4» або «—», якщо даних немає. */
export const formatStatValue = (value: number | null): string =>
  value === null ? '—' : statFormatter.format(value)

/** Елементи з максимальним count (> 0) у вихідному порядку. */
const leaders = <T extends { count: number }>(items: T[]): T[] => {
  const max = Math.max(0, ...items.map((item) => item.count))
  return max === 0 ? [] : items.filter((item) => item.count === max)
}

/** «{count} з {base} ({%})» з «— » для одного лідера чи «— по » для кількох. */
const leadersText = (labels: string[], count: number, base: number): string =>
  `${labels.join(', ')} — ${labels.length > 1 ? 'по ' : ''}${count} з ${base} (${formatPercent(percentOf(count, base))})`

/** Факти з обчислених чисел для блоку «Що ці цифри кажуть команді?». */
export function getTeamInsights(analytics: Analytics): string[] {
  if (analytics.total === 0) {
    return ['Поки що немає жодної відповіді — висновки з\'являться після перших анкет.']
  }

  const insights: string[] = []

  const topPets = leaders(analytics.byPetType)
  if (topPets.length > 0) {
    insights.push(
      `Найбільше відповідей від власників: ${leadersText(
        topPets.map((p) => p.label),
        topPets[0].count,
        analytics.total,
      )}.`,
    )
  }

  for (const stat of analytics.checkbox) {
    const top = leaders(stat.options)
    if (stat.respondents === 0 || top.length === 0) continue
    insights.push(
      `«${stat.label}» (${getPetTypeLabel(stat.petType)}): найчастіше ${leadersText(
        top.map((o) => `«${o.label}»`),
        top[0].count,
        stat.respondents,
      )}.`,
    )
  }

  for (const stat of analytics.numeric) {
    if (stat.count === 0) continue
    const subject = `«${stat.label}» (${getPetTypeLabel(stat.petType)})`
    const meanText = formatStatValue(stat.mean)
    const medianText = formatStatValue(stat.median)
    const meanRounded = Number(stat.mean?.toFixed(1))
    const medianRounded = Number(stat.median?.toFixed(1))

    if (meanText === medianText) {
      insights.push(
        `${subject}: середнє і медіана однакові (${meanText}) — різких відхилень немає.`,
      )
    } else if (meanRounded > medianRounded) {
      insights.push(
        `${subject}: середнє (${meanText}) більше за медіану (${medianText}) — кілька великих значень тягнуть середнє вгору.`,
      )
    } else {
      insights.push(
        `${subject}: середнє (${meanText}) менше за медіану (${medianText}) — кілька малих значень тягнуть середнє вниз.`,
      )
    }
  }

  return insights
}
