import type { PetType, Question, QuestionOption } from '../types/survey.ts'

/** Варіанти, у яких збережене значення збігається з підписом. */
const textOptions = (...labels: string[]): QuestionOption[] =>
  labels.map((label) => ({ value: label, label }))

/**
 * Єдина декларативна конфігурація всіх питань опитування.
 * Порядок у формі: common_start → блок обраної тварини → common_end.
 */
export const questions: Question[] = [
  // Спільні питання на початку форми
  {
    id: 'respondentName',
    section: 'common_start',
    order: 1,
    label: 'Як вас звати?',
    type: 'text',
    required: true,
  },
  {
    id: 'petType',
    section: 'common_start',
    order: 2,
    label: 'Яка у вас тварина?',
    type: 'radio',
    required: true,
    options: [
      { value: 'dog', label: 'Собака' },
      { value: 'cat', label: 'Кіт' },
      { value: 'other', label: 'Інша' },
    ],
  },

  // Собака
  {
    id: 'dogBreed',
    section: 'dog',
    order: 1,
    label: 'Яка порода?',
    type: 'select',
    required: true,
    options: textOptions(
      'Лабрадор',
      'Вівчарка',
      'Такса',
      'Хаскі',
      'Безпорідна',
      'Інша',
    ),
  },
  {
    id: 'dogActivities',
    section: 'dog',
    order: 2,
    label: 'Чим любить займатися?',
    type: 'checkbox',
    required: true,
    options: textOptions(
      'Гуляти',
      "Грати з м'ячем",
      'Плавати',
      'Спати',
      'Гризти речі',
    ),
    validation: { atLeastOne: true },
  },
  {
    id: 'dogTraining',
    section: 'dog',
    order: 3,
    label: 'Чи ходили на дресирування?',
    type: 'radio',
    required: false,
    options: textOptions('Так', 'Ні', 'Плануємо'),
  },
  {
    id: 'dogWalksPerDay',
    section: 'dog',
    order: 4,
    label: 'Скільки разів на день гуляєте?',
    type: 'number',
    required: false,
    validation: { min: 0, max: 10, integer: true },
  },

  // Кіт
  {
    id: 'catName',
    section: 'cat',
    order: 1,
    label: 'Кличка?',
    type: 'text',
    required: true,
  },
  {
    id: 'catLivingPlace',
    section: 'cat',
    order: 2,
    label: 'Де живе?',
    type: 'radio',
    required: true,
    options: textOptions('Тільки вдома', 'Вдома і на вулиці'),
  },
  {
    id: 'catFood',
    section: 'cat',
    order: 3,
    label: 'Що любить їсти?',
    type: 'checkbox',
    required: true,
    options: textOptions(
      'Сухий корм',
      'Вологий корм',
      'Натуральна їжа',
      'Ласощі',
    ),
    validation: { atLeastOne: true },
  },
  {
    id: 'catAge',
    section: 'cat',
    order: 4,
    label: 'Який вік?',
    type: 'number',
    required: false,
    validation: { min: 0, max: 30, integer: true },
  },

  // Інша тварина
  {
    id: 'otherSpecies',
    section: 'other',
    order: 1,
    label: 'Хто саме?',
    type: 'select',
    required: true,
    options: textOptions(
      'Папуга',
      "Хом'як",
      'Кролик',
      'Рибки',
      'Черепаха',
      'Інше',
    ),
  },
  {
    id: 'otherSpeciesDetails',
    section: 'other',
    order: 2,
    label: 'Уточніть, хто саме',
    type: 'text',
    required: true,
    validation: { visibleWhen: { questionId: 'otherSpecies', equals: 'Інше' } },
  },
  {
    id: 'otherCare',
    section: 'other',
    order: 3,
    label: 'Що потрібно для догляду?',
    type: 'checkbox',
    required: false,
    options: textOptions(
      'Клітка чи акваріум',
      'Спеціальний корм',
      'Обігрів чи освітлення',
      'Ветеринар',
    ),
  },
  {
    id: 'otherCount',
    section: 'other',
    order: 4,
    label: 'Скільки тварин цього виду?',
    type: 'number',
    required: false,
    validation: { min: 1, integer: true },
  },

  // Спільне питання наприкінці форми (довжина рахується після trim())
  {
    id: 'funnyStory',
    section: 'common_end',
    order: 1,
    label: 'Опишіть кумедний або незвичний випадок із вашою твариною.',
    type: 'textarea',
    required: true,
    validation: { minLength: 20 },
  },
]

/** Заголовки блоків питань для кожної тварини (виводяться як h2 у формі). */
export const sectionTitles: Record<PetType, string> = {
  dog: 'Про вашу собаку',
  cat: 'Про вашого кота',
  other: 'Про вашу тварину',
}
