import { useEffect, useId, useRef } from 'react'
import type { MouseEvent } from 'react'
import './ConfirmDialog.css'

const CONFIRM_VALUE = 'confirm'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  /** Викликається лише після натискання кнопки підтвердження. */
  onConfirm: () => void
  /** Викликається при «Скасувати», Esc або кліку по фону. */
  onCancel: () => void
}

/** Модальне підтвердження на нативному <dialog>; відкривається під час монтування. */
function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = 'Скасувати',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const messageId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // returnValue = value кнопки з <form method="dialog">; Esc і клік по фону дають ''.
  const handleClose = () => {
    if (dialogRef.current?.returnValue === CONFIRM_VALUE) onConfirm()
    else onCancel()
  }

  // Клік поза внутрішнім контейнером — це клік по фону (::backdrop).
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onClose={handleClose}
      onClick={handleClick}
    >
      <form method="dialog" className="confirm-dialog__content">
        <h2 id={titleId} className="confirm-dialog__title">
          {title}
        </h2>
        <p id={messageId} className="confirm-dialog__message">
          {message}
        </p>
        <div className="confirm-dialog__actions">
          <button
            type="submit"
            value="cancel"
            className="confirm-dialog__button"
            autoFocus
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value={CONFIRM_VALUE}
            className="confirm-dialog__button confirm-dialog__button--danger"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default ConfirmDialog
