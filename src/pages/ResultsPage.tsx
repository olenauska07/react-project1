import { useState } from 'react'
import { Link } from 'react-router-dom'
import AnalyticsPanel from '../components/AnalyticsPanel.tsx'
import ResponseDetailsDialog from '../components/ResponseDetailsDialog.tsx'
import ResponsesCards from '../components/ResponsesCards.tsx'
import ResponsesTable from '../components/ResponsesTable.tsx'
import ResultsToolbar from '../components/ResultsToolbar.tsx'
import ViewModeSwitch from '../components/ViewModeSwitch.tsx'
import type { SurveyResponse } from '../types/survey.ts'
import { loadResponses } from '../utils/storage.ts'
import { filterResponses, sortResponsesByDate } from '../utils/results.ts'
import type { DateSort, PetFilter, ViewMode } from '../utils/results.ts'
import './ResultsPage.css'

function ResultsPage() {
  // Сховище читається один раз під час монтування сторінки.
  const [responses] = useState(loadResponses)
  const [pet, setPet] = useState<PetFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DateSort>('newest')
  const [view, setView] = useState<ViewMode>('table')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visibleResponses = sortResponsesByDate(
    filterResponses(responses, { pet, query }),
    sort,
  )
  const selectedResponse =
    responses.find((response) => response.id === selectedId) ?? null

  const selectResponse = (response: SurveyResponse) => setSelectedId(response.id)

  const resetFilters = () => {
    setPet('all')
    setQuery('')
  }

  return (
    <section>
      <h1>Результати</h1>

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

      {selectedResponse && (
        <ResponseDetailsDialog
          key={selectedResponse.id}
          response={selectedResponse}
          onClose={() => setSelectedId(null)}
        />
      )}
    </section>
  )
}

export default ResultsPage
