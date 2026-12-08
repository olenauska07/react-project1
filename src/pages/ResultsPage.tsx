import { useState } from 'react'
import { Link } from 'react-router-dom'
import ResponseDetailsDialog from '../components/ResponseDetailsDialog.tsx'
import ResponsesTable from '../components/ResponsesTable.tsx'
import ResultsToolbar from '../components/ResultsToolbar.tsx'
import { loadResponses } from '../utils/storage.ts'
import { filterResponses, sortResponsesByDate } from '../utils/results.ts'
import type { DateSort, PetFilter } from '../utils/results.ts'
import './ResultsPage.css'

function ResultsPage() {
  // Сховище читається один раз під час монтування сторінки.
  const [responses] = useState(loadResponses)
  const [pet, setPet] = useState<PetFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<DateSort>('newest')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visibleResponses = sortResponsesByDate(
    filterResponses(responses, { pet, query }),
    sort,
  )
  const selectedResponse =
    responses.find((response) => response.id === selectedId) ?? null

  const resetFilters = () => {
    setPet('all')
    setQuery('')
  }

  return (
    <section>
      <h1>Результати</h1>

      {responses.length === 0 ? (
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
            <ResponsesTable
              responses={visibleResponses}
              onSelect={(response) => setSelectedId(response.id)}
            />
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
