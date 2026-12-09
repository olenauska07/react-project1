import type { ViewMode } from '../utils/results.ts'
import './ViewModeSwitch.css'

interface ViewModeSwitchProps {
  view: ViewMode
  onViewChange: (view: ViewMode) => void
}

const viewOptions: { value: ViewMode; label: string }[] = [
  { value: 'table', label: 'Таблиця' },
  { value: 'cards', label: 'Блоки (картки)' },
  { value: 'analytics', label: 'Аналітика' },
]

function ViewModeSwitch({ view, onViewChange }: ViewModeSwitchProps) {
  return (
    <div className="view-switch" role="group" aria-label="Вигляд">
      {viewOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          className="view-switch__button"
          aria-pressed={view === option.value}
          onClick={() => onViewChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default ViewModeSwitch
