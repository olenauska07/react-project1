import type { Question, QuestionId } from '../types/survey.ts'
import type { FormValue } from '../utils/validation.ts'
import './QuestionField.css'

interface QuestionFieldProps {
  question: Question
  value: FormValue
  error?: string
  onChange: (id: QuestionId, value: FormValue) => void
  /** Для number: чи зафіксував браузер некоректне введення (validity.badInput). */
  onBadInputChange?: (id: QuestionId, hasBadInput: boolean) => void
}

/** Універсальний рендеринг поля за описом питання з конфігурації. */
function QuestionField({
  question,
  value,
  error,
  onChange,
  onBadInputChange,
}: QuestionFieldProps) {
  const fieldId = `field-${question.id}`
  const errorId = `${fieldId}-error`
  const helperId = `${fieldId}-helper`

  const describedBy =
    [question.helperText ? helperId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined

  const ariaProps = {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }

  const labelContent = (
    <>
      {question.label}
      {question.required && (
        <span className="question-field__required" aria-hidden="true">
          {' '}*
        </span>
      )}
    </>
  )

  const details = (
    <>
      {question.helperText && (
        <p id={helperId} className="question-field__helper">
          {question.helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="question-field__error">
          {error}
        </p>
      )}
    </>
  )

  const className = `question-field${error ? ' question-field--invalid' : ''}`
  const textValue = typeof value === 'string' ? value : ''
  const selectedValues = Array.isArray(value) ? value : []

  /** Перемикає варіант checkbox; порядок у масиві — як у options. */
  const toggleOption = (optionValue: string, checked: boolean) => {
    const next = new Set(selectedValues)
    if (checked) next.add(optionValue)
    else next.delete(optionValue)
    onChange(
      question.id,
      (question.options ?? [])
        .map((option) => option.value)
        .filter((v) => next.has(v)),
    )
  }

  switch (question.type) {
    case 'text':
    case 'textarea': {
      const inputProps = {
        id: fieldId,
        name: question.id,
        value: textValue,
        placeholder: question.placeholder,
        required: question.required,
        className: 'question-field__control',
        ...ariaProps,
      }
      return (
        <div className={className}>
          <label htmlFor={fieldId} className="question-field__label">
            {labelContent}
          </label>
          {question.type === 'text' ? (
            <input
              type="text"
              {...inputProps}
              onChange={(e) => onChange(question.id, e.target.value)}
            />
          ) : (
            <textarea
              rows={5}
              {...inputProps}
              onChange={(e) => onChange(question.id, e.target.value)}
            />
          )}
          {details}
        </div>
      )
    }

    case 'radio':
      return (
        <fieldset
          className={className}
          role="radiogroup"
          aria-required={question.required}
          {...ariaProps}
        >
          <legend className="question-field__label">{labelContent}</legend>
          <div className="question-field__options">
            {question.options?.map((option) => (
              <label key={option.value} className="question-field__option">
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={textValue === option.value}
                  onChange={(e) => onChange(question.id, e.target.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {details}
        </fieldset>
      )

    case 'select':
      return (
        <div className={className}>
          <label htmlFor={fieldId} className="question-field__label">
            {labelContent}
          </label>
          <select
            id={fieldId}
            name={question.id}
            value={textValue}
            required={question.required}
            className="question-field__control"
            {...ariaProps}
            onChange={(e) => onChange(question.id, e.target.value)}
          >
            <option value="" disabled>
              Оберіть…
            </option>
            {question.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {details}
        </div>
      )

    case 'checkbox':
      return (
        <fieldset className={className} role="group" {...ariaProps}>
          <legend className="question-field__label">{labelContent}</legend>
          <div className="question-field__options">
            {question.options?.map((option) => (
              <label key={option.value} className="question-field__option">
                <input
                  type="checkbox"
                  name={question.id}
                  value={option.value}
                  checked={selectedValues.includes(option.value)}
                  onChange={(e) => toggleOption(option.value, e.target.checked)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {details}
        </fieldset>
      )

    case 'number': {
      const { min, max, integer } = question.validation ?? {}
      return (
        <div className={className}>
          <label htmlFor={fieldId} className="question-field__label">
            {labelContent}
          </label>
          <input
            type="number"
            inputMode="numeric"
            id={fieldId}
            name={question.id}
            value={textValue}
            min={min}
            max={max}
            step={integer ? 1 : undefined}
            placeholder={question.placeholder}
            required={question.required}
            className="question-field__control"
            {...ariaProps}
            onChange={(e) => onChange(question.id, e.target.value)}
            // onInput спрацьовує й тоді, коли value лишається '' (React onChange — ні).
            onInput={(e) =>
              onBadInputChange?.(question.id, e.currentTarget.validity.badInput)
            }
          />
          {details}
        </div>
      )
    }
  }
}

export default QuestionField
