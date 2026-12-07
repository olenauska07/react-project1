# План реалізації T-02: Конфігурація питань, типи та робота з localStorage

**Гілка:** `feature/T-02-config-and-storage` (вже створена, робочий стан чистий)
**Джерела вимог:** `docs/TASKS.md` (T-02), `docs/SPEC.md` (розділи 2, 3, 4, 6)

## 0. Обсяг задачі

**Входить у T-02** (з `docs/TASKS.md`):
- єдиний файл конфігурації питань `src/config/questions.ts`;
- TypeScript-типи для питань і відповідей;
- утиліти для читання, збереження та очищення відповідей у `localStorage`.

**Критерій готовності:** усі питання зі специфікації описані в одному конфіг-файлі без дублювання; утиліти коректно зберігають і зчитують масив відповідей із `localStorage` навіть при порожньому або пошкодженому сховищі.

**НЕ входить у T-02** (буде в наступних задачах):
- рендеринг полів, валідація форми та повідомлення про помилки → T-03…T-06 (у T-02 правила валідації лише **описуються** в конфігурації, але не виконуються);
- очищення відповідей попередньої тварини під час заповнення форми → T-04;
- генерація `id` та `submittedAt` під час надсилання → T-03/T-04;
- таблиця, картки, аналітика, генератор тестових даних, UI-підтвердження очищення → T-07…T-10.

Сторінки `SurveyPage` / `ResultsPage` у T-02 не змінюються.

## 1. Узгоджені рішення

| Питання | Рішення |
|---|---|
| Файли | `src/types/survey.ts` (усі типи), `src/config/questions.ts` (конфігурація), `src/utils/storage.ts` (localStorage) |
| Ключ `localStorage` | `pet-survey:responses` |
| Значення варіантів | українські підписи (крім типу тварини: `'dog' \| 'cat' \| 'other'` за SPEC) |
| Формат `options` | єдиний `{ value, label }[]`; для тварини `value: 'dog'`, `label: 'Собака'`; для решти `value` і `label` однаковий український текст |
| Регістр варіантів | усі варіанти з великої літери (`Грати з м'ячем`, `Хом'як`, `Інше`) |
| Тексти питань (`label`) | з розділу 2 SPEC (питальна форма: «Яка порода?», «Кличка?», «Який вік?») |
| Порядок питань | `section` (`common_start` / `dog` / `cat` / `other` / `common_end`) + `order: number` всередині секції |
| `id` питань | спільні: `respondentName`, `petType`, `funnyStory` (як у SPEC); питання про тварин — з префіксом тварини (див. розділ 3) |
| Типізація `petAnswers` | окремі типи `DogAnswers` / `CatAnswers` / `OtherPetAnswers`; `SurveyResponse` — discriminated union за `petType` |
| Незаповнені необов'язкові поля | поле завжди присутнє: `null` для text/radio/select/number, `[]` для checkbox; невидиме `otherSpeciesDetails` → `null` |
| Числові поля | лише цілі (вік кота, прогулянки, кількість тварин) → правило `integer: true` |
| Умовне поле «Уточніть, хто саме» | `required: true` (= обов'язкове, коли видиме) + `validation.visibleWhen: { questionId: 'otherSpecies', equals: 'Інше' }` |
| `dropdown` з розділу 4 SPEC | тип `'select'` (у переліку типів розділу 3 SPEC `dropdown` немає) |
| Пошкоджений JSON / не масив | читання повертає `[]` + `console.warn`; сирі дані в сховищі **не видаляються** (їх перезапише лише наступне збереження) |
| Невалідні окремі записи | відфільтровуються (повертаються лише валідні) + `console.warn` із кількістю пропущених |
| Глибина перевірки запису | повна: верхні поля + поля `petAnswers` відповідно до `petType` |
| API запису | `loadResponses`, `saveResponses`, `addResponse`, `clearResponses`; функції запису повертають `boolean`, винятків назовні не кидають |

Обмеження `tsconfig.app.json`: увімкнено `erasableSyntaxOnly` і `verbatimModuleSyntax` → не використовуємо `enum`, лише union-типи та `as const`; типи імпортуємо через `import type`.

## 2. Кроки реалізації

### Крок 1. Типи — `src/types/survey.ts`
Видалити `src/types/.gitkeep`, створити `src/types/survey.ts`:

```ts
export const PET_TYPES = ['dog', 'cat', 'other'] as const
export type PetType = (typeof PET_TYPES)[number]

export type QuestionSection = 'common_start' | PetType | 'common_end'
export type QuestionType = 'text' | 'textarea' | 'radio' | 'select' | 'checkbox' | 'number'

export interface QuestionOption {
  value: string
  label: string
}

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

// Відповіді для кожної тварини (порожні необов'язкові: null / [])
export interface DogAnswers {
  dogBreed: string
  dogActivities: string[]
  dogTraining: string | null
  dogWalksPerDay: number | null
}
export interface CatAnswers {
  catName: string
  catLivingPlace: string
  catFood: string[]
  catAge: number | null
}
export interface OtherPetAnswers {
  otherSpecies: string
  otherSpeciesDetails: string | null
  otherCare: string[]
  otherCount: number | null
}

export type QuestionId =
  | 'respondentName' | 'petType' | 'funnyStory'
  | keyof DogAnswers | keyof CatAnswers | keyof OtherPetAnswers

export interface Question {
  id: QuestionId
  section: QuestionSection
  order: number
  label: string
  type: QuestionType
  required: boolean
  options?: QuestionOption[]
  validation?: QuestionValidation
  placeholder?: string
  helperText?: string
}

interface SurveyResponseBase {
  id: string
  submittedAt: string   // ISO
  respondentName: string
  funnyStory: string
}

export type SurveyResponse = SurveyResponseBase & (
  | { petType: 'dog'; petAnswers: DogAnswers }
  | { petType: 'cat'; petAnswers: CatAnswers }
  | { petType: 'other'; petAnswers: OtherPetAnswers }
)
```

`QuestionId` виводиться з ключів типів відповідей, тому `id` у конфігурації перевіряється компілятором на відповідність полям `petAnswers` без дублювання переліку вручну.

Перевірка: `npx tsc --noEmit -p tsconfig.app.json`.
**Коміт:** `T-02: додано TypeScript-типи питань і відповідей`

### Крок 2. Конфігурація — `src/config/questions.ts`
Видалити `src/config/.gitkeep`, створити `src/config/questions.ts` з єдиним масивом `export const questions: Question[]` (тип через `import type`). Вміст — у точній відповідності до розділу 3 цього плану. `placeholder` / `helperText` у T-02 не заповнюються (у SPEC немає конкретних текстів; поля доступні в типі «за потреби»).

Перевірка: `npx tsc --noEmit -p tsconfig.app.json`.
**Коміт:** `T-02: додано єдину конфігурацію питань опитування`

### Крок 3. Утиліти — `src/utils/storage.ts`
Видалити `src/utils/.gitkeep`, створити `src/utils/storage.ts`:

| Експорт | Поведінка |
|---|---|
| `STORAGE_KEY = 'pet-survey:responses'` | константа ключа |
| `loadResponses(): SurveyResponse[]` | `getItem` у `try/catch` (доступ до `localStorage` теж може кинути виняток) → `null` ⇒ `[]`; `JSON.parse` у `try/catch` → помилка ⇒ `console.warn`, `[]`; не масив ⇒ `console.warn`, `[]`; інакше `filter(isSurveyResponse)`, і якщо щось відкинуто — `console.warn` з кількістю. Сховище при читанні не змінюється |
| `saveResponses(responses): boolean` | `setItem(STORAGE_KEY, JSON.stringify(responses))` у `try/catch`; `true` / `false` + `console.warn` |
| `addResponse(response): boolean` | `saveResponses([...loadResponses(), response])` |
| `clearResponses(): boolean` | `removeItem(STORAGE_KEY)` у `try/catch`; `true` / `false` + `console.warn` |

Внутрішня (не експортується) функція `isSurveyResponse(value: unknown): value is SurveyResponse`:
- `value` — об'єкт (не `null`, не масив);
- `id`, `respondentName`, `funnyStory` — рядки; `submittedAt` — рядок, для якого `Date.parse` не дає `NaN`;
- `petType` входить до `PET_TYPES`;
- `petAnswers` — об'єкт, перевіряється **за конфігурацією** (питання з `section === petType`), без окремого переліку полів:
  - `checkbox` → масив рядків;
  - `number` → скінченне число або `null`;
  - `text` / `textarea` / `radio` / `select` → рядок, якщо `required` і немає `visibleWhen`; інакше рядок або `null`;
  - ключі, яких немає серед питань цієї секції, роблять запис невалідним (SPEC: у `petAnswers` лише відповіді для поточної тварини).

Перевірка змісту (мін. 20 символів, діапазони чисел, належність до `options`) — це валідація форми (T-03…T-06), а не цілісність сховища, тому тут не дублюється.

Наслідок погодженого рішення «не чіпати»: якщо в сховищі пошкоджені дані, `addResponse` / `saveResponses` перезапише їх (так само будуть втрачені відфільтровані невалідні записи).

Перевірка: див. розділ 4.
**Коміт:** `T-02: додано утиліти роботи з відповідями в localStorage`

### Крок 4. Документація сесії
За правилами `docs/TASKS.md`: експорт сесії в `docs/sessions/T-02-config-and-storage.md` + 2–3 речення висновку.
**Коміт:** `T-02: додано лог сесії`

(Оновлення статусу T-02 у `docs/TASKS.md` — окремим PR після злиття, як для T-01.)

## 3. Вміст конфігурації `questions`

`R` — `required: true`; порожня клітинка — `required: false`.

| section | order | id | label | type | R | options / validation |
|---|---|---|---|---|---|---|
| common_start | 1 | `respondentName` | Як вас звати? | text | R | — |
| common_start | 2 | `petType` | Яка у вас тварина? | radio | R | `dog`/Собака, `cat`/Кіт, `other`/Інша |
| dog | 1 | `dogBreed` | Яка порода? | select | R | Лабрадор, Вівчарка, Такса, Хаскі, Безпорідна, Інша |
| dog | 2 | `dogActivities` | Чим любить займатися? | checkbox | R | Гуляти, Грати з м'ячем, Плавати, Спати, Гризти речі; `atLeastOne: true` |
| dog | 3 | `dogTraining` | Чи ходили на дресирування? | radio | | Так, Ні, Плануємо |
| dog | 4 | `dogWalksPerDay` | Скільки разів на день гуляєте? | number | | `min: 0, max: 10, integer: true` |
| cat | 1 | `catName` | Кличка? | text | R | — |
| cat | 2 | `catLivingPlace` | Де живе? | radio | R | Тільки вдома, Вдома і на вулиці |
| cat | 3 | `catFood` | Що любить їсти? | checkbox | R | Сухий корм, Вологий корм, Натуральна їжа, Ласощі; `atLeastOne: true` |
| cat | 4 | `catAge` | Який вік? | number | | `min: 0, max: 30, integer: true` |
| other | 1 | `otherSpecies` | Хто саме? | select | R | Папуга, Хом'як, Кролик, Рибки, Черепаха, Інше |
| other | 2 | `otherSpeciesDetails` | Уточніть, хто саме | text | R | `visibleWhen: { questionId: 'otherSpecies', equals: 'Інше' }` |
| other | 3 | `otherCare` | Що потрібно для догляду? | checkbox | | Клітка чи акваріум, Спеціальний корм, Обігрів чи освітлення, Ветеринар |
| other | 4 | `otherCount` | Скільки тварин цього виду? | number | | `min: 1, integer: true` |
| common_end | 1 | `funnyStory` | Опишіть кумедний або незвичний випадок із вашою твариною. | textarea | R | `minLength: 20` (рахується після `trim()` — припущення з розділу 6 SPEC) |

`section` гарантує, що `funnyStory` (`common_end`) завжди рендериться після блоку тварини.

## 4. Перевірки якості

Після кожного кроку з кодом:
```bash
npx tsc --noEmit -p tsconfig.app.json
npm run lint      # eslint . --max-warnings 0
npm run build     # tsc -b && vite build
```

Ручна перевірка утиліт (тимчасовий скрипт у scratchpad сесії, **не комітиться**): запуск `src/utils/storage.ts` через Node (вбудоване видалення TS-типів) з підміненим `globalThis.localStorage`. Сценарії:
1. порожнє сховище → `loadResponses()` повертає `[]`;
2. `addResponse` × 3 (dog / cat / other) → `loadResponses()` повертає ті самі 3 записи;
3. `'{not json'` у ключі → `[]` + warn, значення в сховищі не змінилось;
4. `'{"a":1}'` / `'"text"'` (не масив) → `[]` + warn;
5. масив з валідним записом + записами без `id`, з `petType: 'fish'`, з `dogActivities: 'Гуляти'` (не масив), з чужим ключем `catAge` у dog-записі → повертається лише валідний запис + warn;
6. `otherSpeciesDetails: null` та необов'язкові `null` / `[]` → запис валідний;
7. `clearResponses()` → ключ видалено, `loadResponses()` → `[]`;
8. `setItem`, що кидає виняток (переповнення) → `saveResponses` повертає `false`, винятку назовні немає.

Якщо запуск через Node виявиться незручним — ті самі сценарії через консоль браузера на `npm run dev` (`await import('/src/utils/storage.ts')`).

## 5. Коміти (атомарні, префікс `T-02:`)

1. `T-02: додано план реалізації задачі` — `docs/plans/T-02-plan.md`
2. `T-02: додано TypeScript-типи питань і відповідей` — `src/types/survey.ts`, видалення `src/types/.gitkeep`
3. `T-02: додано єдину конфігурацію питань опитування` — `src/config/questions.ts`, видалення `src/config/.gitkeep`
4. `T-02: додано утиліти роботи з відповідями в localStorage` — `src/utils/storage.ts`, видалення `src/utils/.gitkeep`
5. `T-02: додано лог сесії` — `docs/sessions/T-02-config-and-storage.md`

Далі — PR `feature/T-02-config-and-storage` → `main`.

## 6. Відхилення від буквального тексту SPEC (погоджені)
- Правило `integer` у `validation` — додано до переліку SPEC (`minLength`, `min`, `max`, `atLeastOne`, `visibleWhen`), бо погоджено, що числові поля лише цілі.
- `dropdown` → `select`.
- Регістр варіантів уніфіковано (усі з великої літери).
