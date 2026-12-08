import { petFilterOptions } from '../utils/results.ts'
import type { DateSort, PetFilter } from '../utils/results.ts'
import './ResultsToolbar.css'

interface ResultsToolbarProps {
  pet: PetFilter
  query: string
  sort: DateSort
  onPetChange: (pet: PetFilter) => void
  onQueryChange: (query: string) => void
  onSortChange: (sort: DateSort) => void
}

const sortOptions: { value: DateSort; label: string }[] = [
  { value: 'newest', label: 'Спочатку новіші' },
  { value: 'oldest', label: 'Спочатку старіші' },
]

function ResultsToolbar({
  pet,
  query,
  sort,
  onPetChange,
  onQueryChange,
  onSortChange,
}: ResultsToolbarProps) {
  return (
    <div className="results-toolbar">
      <label className="results-toolbar__field">
        <span className="results-toolbar__label">Тварина</span>
        <select
          className="results-toolbar__control"
          value={pet}
          onChange={(event) => onPetChange(event.target.value as PetFilter)}
        >
          {petFilterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="results-toolbar__field results-toolbar__field--search">
        <span className="results-toolbar__label">Пошук за ім'ям</span>
        <input
          type="search"
          className="results-toolbar__control"
          placeholder="Введіть ім'я"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>

      <label className="results-toolbar__field">
        <span className="results-toolbar__label">Сортування за датою</span>
        <select
          className="results-toolbar__control"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as DateSort)}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default ResultsToolbar
