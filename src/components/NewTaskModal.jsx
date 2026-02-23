import { useEffect, useRef, useState } from 'react'
import { COLUMNS } from './TaskBoard'
import './NewTaskModal.css'

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

const TITLE_MAX = 120
const TITLE_MIN = 3

function validateTitle(value) {
  const trimmed = value.trim()
  if (trimmed.length === 0)       return 'Task name is required.'
  if (trimmed.length < TITLE_MIN) return `Task name must be at least ${TITLE_MIN} characters.`
  if (value.length > TITLE_MAX)   return `Task name cannot exceed ${TITLE_MAX} characters.`
  return ''
}

function NewTaskModal({ onClose, onSubmit }) {
  const firstInputRef = useRef(null)

  // ── Title field state ──────────────────────────────────────
  const [title, setTitle]           = useState('')
  const [titleError, setTitleError] = useState('')
  const [titleTouched, setTitleTouched] = useState(false)

  const titleErrorId = 'task-title-error'
  const titleIsInvalid = titleTouched && titleError !== ''

  // Auto-focus the title field when the modal opens
  useEffect(() => {
    firstInputRef.current?.focus()
  }, [])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Close when clicking the backdrop (not the panel itself)
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  // ── Title handlers ─────────────────────────────────────────
  const handleTitleChange = (e) => {
    const val = e.target.value
    // Enforce hard character cap in onChange so the counter never exceeds max
    if (val.length > TITLE_MAX) return
    setTitle(val)
    if (titleTouched) setTitleError(validateTitle(val))
  }

  const handleTitleBlur = () => {
    setTitleTouched(true)
    setTitleError(validateTitle(title))
  }

  // ── Form submit ────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault()

    // Mark title as touched and validate before allowing submit
    setTitleTouched(true)
    const err = validateTitle(title)
    setTitleError(err)
    if (err) {
      firstInputRef.current?.focus()
      return
    }

    const data = new FormData(e.target)
    onSubmit({
      title:       title.trim(),
      description: data.get('description').trim(),
      priority:    data.get('priority'),
      column:      data.get('column'),
      assignee:    data.get('assignee').trim(),
    })
  }

  const charsLeft     = TITLE_MAX - title.length
  const charsNearLimit = charsLeft <= 20

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={handleBackdropClick}
    >
      <div className="modal">
        {/* Header */}
        <div className="modal__header">
          <h2 className="modal__title" id="modal-title">Create New Task</h2>
          <button
            className="modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal__body">

            {/* ── Task Name (controlled + validated) ────────── */}
            <div className="modal__field">
              <div className="modal__label-row">
                <label className="modal__label" htmlFor="task-title">
                  Task Name <span className="modal__required" aria-hidden="true">*</span>
                </label>
                <span
                  className={`modal__char-count ${charsNearLimit ? 'modal__char-count--warn' : ''}`}
                  aria-live="polite"
                  aria-label={`${charsLeft} characters remaining`}
                >
                  {charsLeft}
                </span>
              </div>
              <input
                ref={firstInputRef}
                id="task-title"
                className={`modal__input ${titleIsInvalid ? 'modal__input--error' : ''}`}
                type="text"
                name="title"
                value={title}
                onChange={handleTitleChange}
                onBlur={handleTitleBlur}
                placeholder="What needs to be done?"
                aria-required="true"
                aria-invalid={titleIsInvalid}
                aria-describedby={titleIsInvalid ? titleErrorId : undefined}
                autoComplete="off"
              />
              {titleIsInvalid && (
                <span id={titleErrorId} className="modal__error-msg" role="alert">
                  ⚠ {titleError}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="modal__field">
              <label className="modal__label" htmlFor="task-description">
                Description
              </label>
              <textarea
                id="task-description"
                className="modal__textarea"
                name="description"
                placeholder="Add more detail…"
                maxLength={500}
              />
            </div>

            {/* Priority + Column (side by side) */}
            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="modal__field" style={{ flex: 1 }}>
                <label className="modal__label" htmlFor="task-priority">
                  Priority
                </label>
                <select
                  id="task-priority"
                  className="modal__select"
                  name="priority"
                  defaultValue="Medium"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="modal__field" style={{ flex: 1 }}>
                <label className="modal__label" htmlFor="task-column">
                  Status
                </label>
                <select
                  id="task-column"
                  className="modal__select"
                  name="column"
                  defaultValue="todo"
                >
                  {COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>{col.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Assignee */}
            <div className="modal__field">
              <label className="modal__label" htmlFor="task-assignee">
                Assignee
              </label>
              <input
                id="task-assignee"
                className="modal__input"
                type="text"
                name="assignee"
                placeholder="Name or email"
                maxLength={60}
              />
            </div>

          </div>

          {/* Footer */}
          <div className="modal__footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              aria-disabled={titleIsInvalid}
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewTaskModal
