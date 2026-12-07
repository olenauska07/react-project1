import type { Question, QuestionId } from '../types/survey.ts'
import './QuestionField.css'

interface QuestionFieldProps {
  question: Question
  value: string
  error?: string
  onChange: (id: QuestionId, value: string) => void
}

/** Універсальний рендеринг поля за описом питання з конфігурації. */
function QuestionField({ question, value, error, onChange }: QuestionFieldProps) {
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

  switch (question.type) {
    case 'text':
    case 'textarea': {
      const inputProps = {
        id: fieldId,
        name: question.id,
        value,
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
                  checked={value === option.value}
                  onChange={(e) => onChange(question.id, e.target.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
          {details}
        </fieldset>
      )

    default:
      // select, checkbox і number додаються в T-04…T-06 разом із питаннями про тварин.
      return null
  }
}

export default QuestionField
