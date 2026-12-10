import { sectionTitles } from '../config/questions.ts'
import type { Question, QuestionId } from '../types/survey.ts'
import { getActiveQuestions, getSelectedPetType } from '../utils/surveyForm.ts'
import type { FormErrors, FormValue, FormValues } from '../utils/validation.ts'
import QuestionField from './QuestionField.tsx'

interface SurveyFieldsProps {
  values: FormValues
  errors: FormErrors
  onChange: (id: QuestionId, value: FormValue) => void
  onBadInputChange: (id: QuestionId, hasBadInput: boolean) => void
}

/**
 * Поля анкети з конфігурації: common_start → блок обраної тварини → common_end.
 * Стилі — класи survey-form__* із SurveyPage.css.
 */
function SurveyFields({
  values,
  errors,
  onChange,
  onBadInputChange,
}: SurveyFieldsProps) {
  const activeQuestions = getActiveQuestions(values)
  const petType = getSelectedPetType(values)

  const renderField = (question: Question) => (
    <QuestionField
      key={question.id}
      question={question}
      value={values[question.id] ?? (question.type === 'checkbox' ? [] : '')}
      error={errors[question.id]}
      onChange={onChange}
      onBadInputChange={onBadInputChange}
    />
  )

  const petQuestions = activeQuestions.filter((q) => q.section === petType)

  return (
    <>
      {activeQuestions
        .filter((q) => q.section === 'common_start')
        .map(renderField)}

      {petType && (
        <section
          className="survey-form__section"
          aria-labelledby={`section-${petType}`}
        >
          <h2 id={`section-${petType}`} className="survey-form__section-title">
            {sectionTitles[petType]}
          </h2>
          {petQuestions.map(renderField)}
        </section>
      )}

      {activeQuestions
        .filter((q) => q.section === 'common_end')
        .map(renderField)}
    </>
  )
}

export default SurveyFields
