import { useState } from 'react'
import { Link } from 'react-router-dom'
import AnalyticsPanel from '../components/AnalyticsPanel.tsx'
import DataControls from '../components/DataControls.tsx'
import type { DataStatus } from '../components/DataControls.tsx'
import EditResponseDialog from '../components/EditResponseDialog.tsx'
import ResponseDetailsDialog from '../components/ResponseDetailsDialog.tsx'
import ResponsesCards from '../components/ResponsesCards.tsx'
import ResponsesTable from '../components/ResponsesTable.tsx'
import ResultsToolbar from '../components/ResultsToolbar.tsx'
import ViewModeSwitch from '../components/ViewModeSwitch.tsx'
import type { SurveyResponse } from '../types/survey.ts'
import { generateTestResponses, SEED_COUNT } from '../utils/seed.ts'
import {
  addResponses,
  clearResponses,
  deleteResponse,
  loadResponses,
  updateResponse,
} from '../utils/storage.ts'
import { filterResponses, sortResponsesByDate } from '../utils/results.ts'
import type { DateSort, PetFilter, ViewMode } from '../utils/results.ts'
import './ResultsPage.css'

const STORAGE_HINT = 'Перевірте, чи доступне сховище браузера.'

/** Що показує вибрана анкета: перегляд чи форму редагування. */
type DialogMode = 'details' | 'edit'

function ResultsPage() {
  // Сховище читається під час монтування та після генерації, очищення, редагування чи видалення.
  const [responses, setResponses] = useState(loadResponses)
  const [pet, setPet] = useState<PetFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DateSort>('newest')
  const [view, setView] = useState<ViewMode>('table')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dialogMode, setDialogMode] = useState<DialogMode>('details')
  const [dataStatus, setDataStatus] = useState<DataStatus | null>(null)

  const visibleResponses = sortResponsesByDate(
    filterResponses(responses, { pet, query }),
    sort,
  )
  const selectedResponse =
    responses.find((response) => response.id === selectedId) ?? null

  const selectResponse = (response: SurveyResponse) => {
    setSelectedId(response.id)
    setDialogMode('details')
  }

  const resetFilters = () => {
    setPet('all')
    setQuery('')
  }

  const handleGenerate = () => {
    let generated: SurveyResponse[]
    try {
      generated = generateTestResponses()
    } catch (error) {
      console.error('Не вдалося згенерувати тестові відповіді:', error)
      setDataStatus({ kind: 'error', text: 'Не вдалося згенерувати тестові відповіді.' })
      return
    }

    if (!addResponses(generated)) {
      setDataStatus({
        kind: 'error',
        text: `Не вдалося зберегти тестові відповіді. ${STORAGE_HINT}`,
      })
      return
    }

    setResponses(loadResponses())
    resetFilters()
    setDataStatus({ kind: 'success', text: `Додано ${SEED_COUNT} тестових відповідей.` })
  }

  const handleClear = () => {
    if (!clearResponses()) {
      setDataStatus({
        kind: 'error',
        text: `Не вдалося очистити відповіді. ${STORAGE_HINT}`,
      })
      return
    }

    setResponses([])
    resetFilters()
    setSelectedId(null)
    setDataStatus({ kind: 'success', text: 'Усі відповіді видалено.' })
  }

  // Фільтри, пошук, сортування й режим після редагування чи видалення не змінюються.
  const handleEditSave = (updated: SurveyResponse): boolean => {
    if (!updateResponse(updated)) return false

    setResponses(loadResponses())
    setDialogMode('details')
    setDataStatus({
      kind: 'success',
      text: `Зміни в анкеті «${updated.respondentName}» збережено.`,
    })
    return true
  }

  const handleDelete = (response: SurveyResponse): boolean => {
    if (!deleteResponse(response.id)) return false

    setResponses(loadResponses())
    setSelectedId(null)
    setDataStatus({
      kind: 'success',
      text: `Анкету «${response.respondentName}» видалено.`,
    })
    return true
  }

  return (
    <section>
      <h1>Результати</h1>

      <DataControls
        responsesCount={responses.length}
        status={dataStatus}
        onGenerate={handleGenerate}
        onClear={handleClear}
      />

      <ViewModeSwitch view={view} onViewChange={setView} />

      {view === 'analytics' ? (
        <AnalyticsPanel responses={responses} />
      ) : responses.length === 0 ? (
        <div className="results-page__empty">
          <p>Ще немає жодної відповіді.</p>
          <Link to="/">Заповнити опитування</Link>
        </div>
      ) : (
        <>
          <ResultsToolbar
            pet={pet}
            query={query}
            sort={sort}
            onPetChange={setPet}
            onQueryChange={setQuery}
            onSortChange={setSort}
          />

          {visibleResponses.length > 0 ? (
            view === 'table' ? (
              <ResponsesTable responses={visibleResponses} onSelect={selectResponse} />
            ) : (
              <ResponsesCards responses={visibleResponses} onSelect={selectResponse} />
            )
          ) : (
            <div className="results-page__empty" role="status">
              <p>За вибраними фільтрами нічого не знайдено.</p>
              <button
                type="button"
                className="results-page__reset"
                onClick={resetFilters}
              >
                Скинути фільтри
              </button>
            </div>
          )}
        </>
      )}

      {selectedResponse &&
        (dialogMode === 'edit' ? (
          <EditResponseDialog
            key={selectedResponse.id}
            response={selectedResponse}
            onSave={handleEditSave}
            onCancel={() => setDialogMode('details')}
          />
        ) : (
          <ResponseDetailsDialog
            key={selectedResponse.id}
            response={selectedResponse}
            onClose={() => setSelectedId(null)}
            onEdit={() => setDialogMode('edit')}
            onDelete={() => handleDelete(selectedResponse)}
          />
        ))}
    </section>
  )
}

export default ResultsPage
