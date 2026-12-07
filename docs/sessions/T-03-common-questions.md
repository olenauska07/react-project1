# Сесія Claude Code: T-03 «Спільні питання форми та базова валідація»

```text
❯ 
  Уважно прочитай специфікацію `docs/SPEC.md`, список задач `docs/TASKS.md`, а також створені в T-02 файли `src/types/survey.ts`, `src/config/questions.ts`, `src/utils/storage.ts` і поточні компоненти сторінок у `src/`.
  Склади детальний план реалізації виключно для задачі T-03 («Спільні питання форми та базова валідація», гілка `feature/T-03-common-questions`) і збережи його у `docs/plans/T-03-plan.md`.
  
  Суворі правила роботи:
  - Спирайся виключно на вимоги зі специфікації `docs/SPEC.md`, опису задачі T-03 у `docs/TASKS.md` та існуючу типізацію і конфігурацію (`src/types/survey.ts`, `src/config/questions.ts`).
  - НІЧОГО НЕ ВИГАДУЙ І НЕ ДОМИСЛЮЙ самостійно: якщо у специфікації є неоднозначності, прогалини або кілька можливих варіантів реалізації (наприклад, щодо точних текстів повідомлень про помилки, моменту запуску валідації — при submit/blur/change, вигляду/позиції зірочки `*`, структури компонентів полів чи поведінки кнопки відправки в межах T-03) — ОБОВ'ЯЗКОВО зупинись і запитай мене, запропонувавши короткі варіанти на вибір, перш ніж фіксувати це в плані чи писати код.
  
  У плані передбач:
  1. Універсальний рендеринг полів на основі конфігурації `src/config/questions.ts` на сторінці «Опитування» для спільних питань №1 («Як вас звати?»), №2 («Яка у вас тварина?») та №3 («Опишіть кумедний або незвичний випадок», мін. 20 символів) із розташуванням питання №3 наприкінці форми.
  2. Позначення обов'язкових полів символом `*`.
  3. Валідацію обов'язкових полів та мінімальної довжини (20 символів для питання №3) із блокуванням відправки невалідної форми та виводом зрозумілих повідомлень про помилки біля кожного невалідного поля.
  4. Перевірки якості (`npx tsc --noEmit`, `npm run lint`, `npm run build`), ручні сценарії перевірки форми в браузері та розбивку змін на атомарні коміти з префіксом `T-03:`.
  
  Не змінюй файли коду та конфігурації проєкту (окрім файлу плану `docs/plans/T-03-plan.md`), доки я не підтверджу план. 
  

⏺ Bash(Read memory, spec, tasks, and list source files
    $ cat ~/.claude/projects/-Users-olenauska-Projects-pet-survey/memory/plan-first-ask-ambiguities.md; cat docs/SPEC.md; echo ======; cat docs/TASKS.md; echo ======; ls docs/plans; find src -type f | sort)

  ⎿ ---
    name: plan-first-ask-ambiguities
    description: "pet-survey workflow — write docs/plans/T-XX-plan.md first, ask about every spec ambiguity with options, no code until plan approved"
    metadata:
      node_type: memory
      type: feedback
    … +204 lines

⏺ Bash(Read source files, T-02 plan, and package.json
    $ for f in src/types/survey.ts src/config/questions.ts src/utils/storage.ts src/pages/SurveyPage.tsx src/pages/ResultsPage.tsx src/App.tsx src/components/Layout.tsx src/components/Layout.css src/index.css src/main.tsx; do echo "=== $f"; cat $f; done; echo ====; cat docs/plans/T-02-plan.md; cat package.json; ls; ls docs docs/sessions 2>/dev/null)

  ⎿ <persisted-output>
    Output too large (32.7KB). Full output saved to: ~/.claude/projects/-Users-olenauska-Projects-pet-survey/f8d17d13-9623-4d03-8df0-02d39cd285e3/tool-results/bwf0azkl8.txt
    
    Preview (first 2KB):
    === src/types/survey.ts
    export const PET_TYPES = ['dog', 'cat', 'other'] as const
    … +90 lines

⏺ Read(~/.claude/projects/-Users-olenauska-Projects-pet-survey/f8d17d13-9623-4d03-8df0-02d39cd285e3/tool-results/bwf0azkl8.txt)

  ⎿ 1	=== src/types/survey.ts
    2	export const PET_TYPES = ['dog', 'cat', 'other'] as const
    3	export type PetType = (typeof PET_TYPES)[number]
    4	
    5	export type QuestionSection = 'common_start' | PetType | 'common_end'
    6	
    … +882 lines

⏺ AskUserQuestion(? Які тексти повідомлень про помилки показувати біля полів (SPEC точних текстів не задає)?
      - Загальні за правилом (Recommended): Тексти залежать від правила, а не від поля: порожнє text/textarea → «Це поле обов'язкове»; radio → «Оберіть один із варіантів»; minLength → «Мінімум 20 символів (зараз: N)». Добре працює з універсальним рендерингом і підійде для T-04…T-06.
      - Окремі для кожного поля: «Введіть ваше ім'я», «Оберіть тварину», «Опишіть випадок: щонайменше 20 символів». Потрібне нове поле в конфігурації (напр. errorMessage) або окрема мапа текстів.
      - Одне спільне повідомлення: Для всіх порожніх полів «Обов'язкове поле»; для minLength — «Мінімум 20 символів».
    ? Коли запускати валідацію?
      - Submit, далі на льоту (Recommended): Перший раз помилки з'являються після натискання кнопки відправки; після цього поле перевіряється при кожній зміні, тож помилка зникає, щойно її виправили.
      - Лише під час submit: Помилки оновлюються тільки при натисканні кнопки відправки.
      - Blur + submit: Поле перевіряється, коли з нього йде фокус (і також при submit).
      - При кожній зміні одразу: Помилки видно з першого введеного символу.
    ? Як позначати обов'язкові поля символом `*`?
      - Після тексту + пояснення (Recommended): Червона `*` одразу після тексту питання, а над формою рядок «* — обов'язкове поле».
      - Після тексту, без пояснення: Червона `*` після тексту питання, без рядка-пояснення.
      - Перед текстом питання: `*` перед текстом питання.
    ? Що має робити форма при відправці ВАЛІДНИХ даних у межах T-03? Тип SurveyResponse з T-02 вимагає petAnswers, а питання про тварин з'являться тільки в T-04…T-06.
      - Без збереження, лише повідомлення (Recommended): Форма проходить валідацію і показує повідомлення про успіх (текст узгодимо), але в localStorage нічого не записує. Збереження буде в T-04, коли з'являться petAnswers.
      - Без збереження, без повідомлення: Валідна відправка нічого не робить (у консоль пишеться лише console.log зібраних даних). Зворотний зв'язок буде в T-04.
      - Зберігати з порожніми petAnswers: Записувати в localStorage вже зараз. Це суперечить валідації сховища з T-02: такі записи відфільтруються як невалідні.)

  ⎿ Your questions have been answered: "Які тексти повідомлень про помилки показувати біля полів (SPEC точних текстів не задає)?"="Загальні за правилом (Recommended)", "Коли запускати валідацію?"="Submit, далі на льоту (Recommended)", "Як позначати обов'язкові поля символом `*`?"="Після тексту + пояснення (Recommended)", "Що має робити форма при відправці ВАЛІДНИХ даних у межах T-03? Тип SurveyResponse з T-02 вимагає petAnswers, а питання про тварин з'являться тільки в T-04…T-06."="Без збереження, лише повідомлення (Recommended)". You can now continue with these answers in mind.

⏺ AskUserQuestion(? Який текст повідомлення про успіх показувати після відправки валідної форми в T-03 (дані не зберігаються) і чи очищати при цьому форму?
      - «Форму заповнено коректно», без очищення (Recommended): Повідомлення під кнопкою відправки, зникає при наступній зміні будь-якого поля. Введені дані залишаються у формі (зручно для ручної перевірки). Очищення форми з'явиться разом іззбереженням у T-04.
      - Той самий текст + очистити форму: «Форму заповнено коректно», після чого всі поля скидаються.
      - «Дякуємо! Відповідь прийнято»: Текст у вигляді підтвердження для респондента, без очищення. Але це вводитиме в оману, бо нічого не збережено.
    ? Як структурувати універсальний рендеринг полів і які типи підтримати вже в T-03?
      - QuestionField, лише 3 типи (Recommended): Один компонент QuestionField зі switch за question.type. У T-03 реалізуються тільки потрібні зараз text, radio та textarea; select, checkbox і number додаються в T-04…T-06 разом із їхніми питаннями.
      - QuestionField, усі 6 типів зараз: Той самий компонент, але він одразу підтримує всі 6 типів. У T-03 частина коду не буде задіяна та перевірена в браузері.
      - Окремий компонент на кожен тип: TextField, RadioField, TextareaField тощо та спільна обгортка FieldWrapper (підпис, `*`, помилка). Більше файлів.
    ? Чи додавати лічильник символів до питання №3 (SPEC згадує його як можливий варіант)?
      - Так, «N / 20» (Recommended): Під textarea рядок «Символів: N / 20» (N — довжина після trim()), завжди видимий. Показується універсально для будь-якого поля з validation.minLength.
      - Ні: Довжина видна лише в повідомленні про помилку.
    ? Який текст вступу сторінки та кнопки відправки використати? У SPEC написано лише «Заголовок і короткий вступ» та «кнопка надсилання».
      - Варіант A (Recommended): h1 «Опитування» (без змін); вступ: «Розкажіть трохи про себе та свою домашню тварину. Заповнення займе кілька хвилин.»; кнопка «Надіслати».
      - Варіант B: h1 «Опитування про домашніх тварин»; вступ: «Допоможіть нам дізнатися більше про вашу тварину.»; кнопка «Надіслати відповідь».)

  ⎿ The user answered: "Який текст повідомлення про успіх показувати після відправки валідної форми в T-03 (дані не зберігаються) і чи очищати при цьому форму?"="«Форму заповнено коректно», без очищення (Recommended)", "Як структурувати універсальний рендеринг полів і які типи підтримати вже в T-03?"="QuestionField, лише 3 типи (Recommended)", "Чи додавати лічильник символів до питання №3 (SPEC згадує його як можливий варіант)?"="Ні", "Який текст вступу сторінки та кнопки відправки використати? У SPEC написано лише «Заголовок і короткий вступ» та «кнопка надсилання»."="h1 «Опитування про домашніх тварин»; вступ: «Рокажіть про себе та вашого домашнього улюбленця.»; кнопка «Надіслати».". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

⏺ AskUserQuestion(? Що робити з фокусом, якщо форма невалідна під час відправки?
      - Фокус на перше невалідне поле (Recommended): Фокус (і прокручування) переходить на перше поле з помилкою (для radio — на перший варіант). Поля позначаються aria-invalid та пов'язуються з помилкою через aria-describedby.
      - Не змінювати фокус: Лише показати помилки (aria-атрибути таксамо додаються).
    ? Як розкласти новий код по файлах?
      - Три файли + CSS (Recommended): src/utils/validation.ts (чиста функція validateQuestion + validateForm, без React), src/components/QuestionField.tsx (+ QuestionField.css), стан форми і сама форма — прямо в src/pages/SurveyPage.tsx (+ SurveyPage.css).
      - Окремий SurveyForm: Як перший варіант, але форма та її стан винесені в src/components/SurveyForm.tsx; SurveyPage лише заголовок, вступ і <SurveyForm />.
      - Окремий SurveyForm + хук: Як другий варіант, але стан і логіка валідації винесені в хук src/hooks/useSurveyForm.ts.)

  ⎿ Your questions have been answered: "Що робити з фокусом, якщо форма невалідна під час відправки?"="Фокус на перше невалідне поле (Recommended)", "Як розкласти новий код по файлах?"="Три файли + CSS (Recommended)". You can now continue with these answers in mind.

⏺ Bash(Check root tsconfig layout
    $ cat tsconfig.json; head -40 docs/plans/T-01-plan.md | head -5)

  ⎿ {
      "files": [],
      "references": [
        { "path": "./tsconfig.app.json" },
        { "path": "./tsconfig.node.json" }
      ]
    … +5 lines

⏺ Write(docs/plans/T-03-plan.md)

  ⎿ File created successfully at: docs/plans/T-03-plan.md (file state is current in your context — no need to Read it back)

⏺ I wrote the plan to `docs/plans/T-03-plan.md`. I haven't changed any code or config files yet.
  
  **What the plan says:**
  - **Files:**
    - `src/utils/validation.ts` checks each field and the whole form. It has no React code, so T-04…T-06 can reuse it.
    - `src/components/QuestionField.tsx` (with its `.css`) is one component that renders a field based on its type. For now it handles `text`, `radio` and `textarea`.
    - `src/pages/SurveyPage.tsx` holds the form and its state.
  - **Order of questions:** the form takes the common questions from the config and sorts them by section, then by `order`. That keeps question №3 (`common_end`) last, and it will stay last when the pet blocks are added in T-04.
  - **When validation runs:** before the first submit there are no errors on screen. After a submit attempt, every change re-checks the form. On a failed submit, focus moves to the first invalid field.
  - **Messages:**
    - an empty field shows "Це поле обов'язкове";
    - no radio choice shows "Оберіть один із варіантів";
    - text that's too short shows "Мінімум 20 символів (зараз: N)";
    - a successful submit shows "Форму заповнено коректно", saves nothing and leaves the values in the form.
  - **Required fields:** a red `*` after the question text, plus a line above the form: "`*` — обов'язкове поле".
  - **Checks:** `tsc`, `lint` and `build`, plus 11 manual browser scenarios.
  - **Commits:** 5 commits starting with `T-03:`. The plan file is the first.
  
  **Please confirm three things:**
  1. In your answer the intro text read "Рокажіть про себе…". I took that as a typo and wrote "Розкажіть про себе та вашого домашнього улюбленця." Is that right?
  2. You asked for a plain `npx tsc --noEmit`, but the root `tsconfig.json` has `"files": []`, so that command checks nothing. The plan runs `npx tsc --noEmit -p tsconfig.app.json` instead, the same as in T-02.
  3. I'm adding the colour variables `--color-error` and `--color-success` to `src/index.css` for the error and success styles. The spec doesn't mention them.
  
  Once you approve the plan, I'll start with the commit for the plan itself and then go step by step.

❯ план підтверджую

⏺ Bash(Commit the plan and inspect eslint config and session log
    $ git add docs/plans/T-03-plan.md && git commit -q -m "T-03: додано план реалізації задачі)

  ⎿ afd3932 T-03: додано план реалізації задачі
    import js from '@eslint/js'
    import globals from 'globals'
    import reactHooks from 'eslint-plugin-react-hooks'
    import reactRefresh from 'eslint-plugin-react-refresh'
    import tseslint from 'typescript-eslint'
    … +37 lines

⏺ Write(src/utils/validation.ts)

⏺ Bash(Type-check and lint validation module
    $ npx tsc --noEmit -p tsconfig.app.json && npm run lint 2>&1 | tail -5)

  ⎿ File created successfully at: src/utils/validation.ts (file state is current in your context — no need to Read it back)

  ⎿ > pet-survey@0.0.0 lint
    > eslint . --max-warnings 0

⏺ Bash(Commit validation module
    $ git add src/utils/validation.ts && git commit -q -m "T-03: додано функції валідації полів форми)

  ⎿ 49e82f7 T-03: додано функції валідації полів форми

⏺ Write(src/components/QuestionField.tsx)

⏺ Write(src/components/QuestionField.css)

⏺ Edit(src/index.css)

  ⎿ File created successfully at: src/components/QuestionField.tsx (file state is current in your context — no need to Read it back)

  ⎿ File created successfully at: src/components/QuestionField.css (file state is current in your context — no need to Read it back)

  ⎿ The file src/index.css has been updated successfully.

⏺ Bash(Check and commit QuestionField component
    $ npx tsc --noEmit -p tsconfig.app.json && npm run lint 2>&1 | tail -5 && git add src/components/QuestionField.tsx src/components/QuestionField.css src/index.css && git commit -q -m "T-03: додано універсальний компонент поля QuestionField)

  ⎿ > pet-survey@0.0.0 lint
    > eslint . --max-warnings 0
    
    3cf530a T-03: додано універсальний компонент поля QuestionField

⏺ Компонент поля закомічено; тепер підключаю форму на сторінці «Опитування» (крок 3).

⏺ Write(src/pages/SurveyPage.tsx)

⏺ Write(src/pages/SurveyPage.css)

⏺ Bash(Run type-check, lint, and build
    $ npx tsc --noEmit -p tsconfig.app.json && npm run lint 2>&1 | tail -3 && npm run build 2>&1 | tail -8)

  ⎿ The file src/pages/SurveyPage.tsx has been updated successfully. (file state is current in your context — no need to Read it back)

  ⎿ File created successfully at: src/pages/SurveyPage.css (file state is current in your context — no need to Read it back)

  ⎿ > pet-survey@0.0.0 lint
    > eslint . --max-warnings 0
    
    ✓ 32 modules transformed.
    rendering chunks...
    computing gzip size...
    … +5 lines

⏺ Перевірки пройшли. Проганяю логіку валідації через Node на сценаріях з плану:

⏺ Bash(Run validation scenarios through Node
    $ cat > <scratchpad>/check-validation.mts <<'EOF')

  ⎿ empty {"respondentName":"Це поле обов'язкове","petType":"Оберіть один із варіантів","funnyStory":"Це поле обов'язкове"}
    spaces name {"respondentName":"Це поле обов'язкове"}
    19 chars {"funnyStory":"Мінімум 20 символів (зараз: 19)"}
    18 + spaces {"funnyStory":"Мінімум 20 символів (зараз: 18)"}
    20 chars valid {}

⏺ Bash(Commit survey form and show history
    $ git add src/pages/SurveyPage.tsx src/pages/SurveyPage.css && git commit -q -m "T-03: додано форму спільних питань на сторінку «Опитування»)

  ⎿ d25e313 T-03: додано форму спільних питань на сторінку «Опитування»
    3cf530a T-03: додано універсальний компонент поля QuestionField
    49e82f7 T-03: додано функції валідації полів форми
    afd3932 T-03: додано план реалізації задачі
    c3e2815 Merge pull request #7 from olenauska07/docs/tasks-ready-T-02

⏺ Кроки 1–3 плану T-03 готові й закомічені у `feature/T-03-common-questions`. `tsc`, `lint` і `build` проходять без помилок. 11 ручних сценаріїв у браузері я ще не проганяв.
  
  **Коміти:**
  1. `T-03: додано план реалізації задачі`
  2. `T-03: додано функції валідації полів форми`: `src/utils/validation.ts`
  3. `T-03: додано універсальний компонент поля QuestionField`: компонент із CSS і змінні кольорів у `src/index.css`
  4. `T-03: додано форму спільних питань на сторінку «Опитування»`: `src/pages/SurveyPage.tsx` і `SurveyPage.css`
  
  **Перевірки:**
  - **Компіляція:** `npx tsc --noEmit -p tsconfig.app.json` пройшов.
  - **Lint:** `npm run lint` дав 0 попереджень.
  - **Збірка:** `npm run build` зібрався успішно.
  - **Логіка валідації:** перевірив окремим скриптом у Node, без браузера. Усі п'ять випадків дали очікуваний результат:
  
  | Випадок | Результат |
  |---|---|
  | Порожня форма | три помилки: «Це поле обов'язкове», «Оберіть один із варіантів», «Це поле обов'язкове» |
  | Ім'я з самих пробілів | «Це поле обов'язкове» |
  | Текст №3 з 19 символів | «Мінімум 20 символів (зараз: 19)» |
  | 18 символів у оточенні пробілів | «Мінімум 20 символів (зараз: 18)», бо довжина рахується після `trim()` |
  | 20 символів | помилок немає |
  
  **Що залишилось:**
  - **Перевірка в браузері:** фокус, порядок полів, «на льоту», клавіатура й те, що в localStorage нічого не з'являється, ще не перевірені. Сценарії описані в розділі 4 плану. Можете пройти їх самі (`npm run dev`), або я проведу їх через Claude in Chrome, якщо скажете.
  - **Крок 4, лог сесії:** `docs/sessions/T-03-common-questions.md` — це експорт сесії Claude Code, як у T-02, тому я його не створював. Коли збережете експорт, можу дописати висновок і закомітити з `T-03: додано лог сесії`.
  - **Push і PR:** гілку я не пушив і PR не відкривав, бо ви про це не просили. Скажіть, коли потрібно.

❯ виконай експорт сесії і закоміть  з T-03: додано лог сесії.

⏺ Bash(Inspect T-02 session log ending and locate transcript
    $ tail -25 docs/sessions/T-02-config-and-storage.md; wc -l docs/sessions/*.md; ls -la ~/.claude/projects/-Users-olenauska-Projects-pet-survey/ | grep f8d17d13)

  ⎿ необов'язкових полях, очищення сховища і помилку запису (повертає false,
      виняток назовні не виходить). Скрипт перевірки лежить поза репозиторієм:
      <scratchpad>/storage-check.ts.
    
      Невеликі моменти, яких не було в плані:
      - У questions.ts є внутрішня функція textOptions(...). Вона створює варіанти {
    … +23 lines
```

## Висновок

Задачу T-03 виконано за погодженим планом: валідація винесена в чисті функції (`src/utils/validation.ts`), поля рендеряться універсальним компонентом `QuestionField` з конфігурації, а форма на сторінці «Опитування» перевіряється після першого submit і далі на льоту, з фокусом на першому невалідному полі. Неоднозначності специфікації (тексти помилок, момент валідації, вигляд `*`, поведінка валідної відправки, структура файлів) було з'ясовано до написання коду; виявилось, що `npx tsc --noEmit` без `-p tsconfig.app.json` нічого не перевіряє через `"files": []`, тому в плані використано варіант із `-p`. `/export` агент викликати не може, тож цей лог згенеровано з транскрипту сесії.
