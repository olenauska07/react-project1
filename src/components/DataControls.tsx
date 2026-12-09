import { useState } from 'react'
import { SEED_COUNT } from '../utils/seed.ts'
import ConfirmDialog from './ConfirmDialog.tsx'
import './DataControls.css'

/** Повідомлення про результат останньої дії зі сховищем. */
export interface DataStatus {
  kind: 'success' | 'error'
  text: string
}

interface DataControlsProps {
  responsesCount: number
  status: DataStatus | null
  onGenerate: () => void
  /** Викликається лише після підтвердження в діалозі. */
  onClear: () => void
}

/** Блок керування даними: генерація тестових відповідей і очищення сховища. */
function DataControls({
  responsesCount,
  status,
  onGenerate,
  onClear,
}: DataControlsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const nothingToClear = responsesCount === 0

  return (
    <section className="data-controls" aria-label="Керування даними">
      <div className="data-controls__actions">
        <button
          type="button"
          className="data-controls__button data-controls__button--primary"
          onClick={onGenerate}
        >
          Згенерувати {SEED_COUNT} тестових відповідей
        </button>
        <button
          type="button"
          className="data-controls__button data-controls__button--danger"
          disabled={nothingToClear}
          title={nothingToClear ? 'Немає відповідей для очищення' : undefined}
          onClick={() => setConfirmOpen(true)}
        >
          Очистити всі відповіді
        </button>
      </div>

      <p
        role="status"
        className={
          status
            ? `data-controls__status data-controls__status--${status.kind}`
            : 'data-controls__status'
        }
      >
        {status?.text}
      </p>

      {confirmOpen && (
        <ConfirmDialog
          title="Очистити всі відповіді?"
          message={`Кількість відповідей, які буде видалено: ${responsesCount}. Цю дію не можна скасувати.`}
          confirmLabel="Очистити"
          onConfirm={() => {
            setConfirmOpen(false)
            onClear()
          }}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </section>
  )
}

export default DataControls
