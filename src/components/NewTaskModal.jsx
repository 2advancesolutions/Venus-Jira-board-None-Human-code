import { useEffect, useRef, useState } from 'react'
import { COLUMNS } from './TaskBoard'
import ImageUpload from './ImageUpload'
import './NewTaskModal.css'

// ── Priority config ────────────────────────────────────────────────────────
// Lowercase keys match TaskCard's PRIORITY_META so submitted values render
// the correct coloured badge without any transformation.
export const PRIORITY_OPTIONS = [
  { value: 'low',      label: 'Low',      color: '#36b37e', bg: 'rgba(54,179,126,0.14)'  },
  { value: 'medium',   label: 'Medium',   color: '#ff991f', bg: 'rgba(255,153,31,0.14)'  },
  { value: 'high',     label: 'High',     color: '#ff5630', bg: 'rgba(255,86,48,0.14)'   },
  { value: 'critical', label: 'Critical', color: '#de350b', bg: 'rgba(222,53,11,0.14)'   },
]

const PRIORITY_MAP = Object.fromEntries(PRIORITY_OPTIONS.map((p) => [p.value, p]))

// ── Title validation ───────────────────────────────────────────────────────
const TITLE_MAX = 120
const TITLE_MIN = 3

function validateTitle(value) {
  const trimmed = value.trim()
  if (trimmed.length === 0)       return 'Task name is required.'
  if (trimmed.length < TITLE_MIN) return `Task name must be at least ${TITLE_MIN} characters.`
  if (value.length > TITLE_MAX)   return `Task name cannot exceed ${TITLE_MAX} characters.`
  return ''
}

// ── Component ──────────────────────────────────────────────────────────────
function NewTaskModal({ onClose, onSubmit }) {
  const firstInputRef = useRef(null)

  // ── Title field state ────────────────────────────────────
  const [title, setTitle]               = useState('')
  const [titleError, setTitleError]     = useState('')
  const [titleTouched, setTitleTouched] = useState(false)

  // ── Priority field state ─────────────────────────────────
  const [priority, setPriority] = useState('medium')
  const activePriority = PRIORITY_MAP[priority]

  // ── Image attachments state ──────────────────────────────
  const [images, setImages] = useState([])   // File[]

  const titleErrorId   = 'task-title-error'
  const titleIsInvalid = titleTouched && titleError !== ''

  // Auto-focus title on open
  useEffect(() => { firstInputRef.current?.focus() }, [])

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  // ── Title handlers ───────────────────────────────────────
  const handleTitleChange = (e) => {
    const val = e.target.value
    if (val.length > TITLE_MAX) return
    setTitle(val)
    if (titleTouched) setTitleError(validateTitle(val))
  }

  const handleTitleBlur = () => {
    setTitleTouched(true)
    setTitleError(validateTitle(title))
  }

  // ── Submit ───────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault()
    setTitleTouched(true)
    const err = validateTitle(title)
    setTitleError(err)
    if (err) { firstInputRef.current?.focus(); return }

    const data = new FormData(e.target)
    onSubmit({
      title:       title.trim(),
      description: data.get('description').trim(),
      priority,                          // already lowercase
      column:      data.get('column'),
      assignee:    data.get('assignee').trim(),
      images,                            // File[] — only valid images
    })
  }

  const charsLeft      = TITLE_MAX - title.length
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

        {/* ── Header ───────────────────────────────────────── */}
        <div className="modal__header">
          <h2 className="modal__title" id="modal-title">Create New Task</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        {/* ── Form ─────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal__body">

            {/* Task Name */}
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

            {/* Priority + Status (side by side) */}
            <div style={{ display: 'flex', gap: '16px' }}>

              {/* ── Priority dropdown ────────────────────────── */}
              <div className="modal__field" style={{ flex: 1 }}>
                <label className="modal__label" htmlFor="task-priority">
                  Priority
                </label>

                {/* Wrapper positions the colour swatch inside the select */}
                <div
                  className="priority-select-wrapper"
                  style={{ '--p-color': activePriority.color, '--p-bg': activePriority.bg }}
                >
                  <span className="priority-select-wrapper__dot" aria-hidden="true" />
                  <select
                    id="task-priority"
                    className="modal__select priority-select"
                    name="priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Colour-coded pill preview below the select */}
                <span
                  className="priority-preview-pill"
                  style={{
                    color:      activePriority.color,
                    background: activePriority.bg,
                  }}
                >
                  {activePriority.label}
                </span>
              </div>

              {/* Status */}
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

            {/* ── Image Attachments ─────────────────────────── */}
            <div className="modal__field">
              <label className="modal__label">
                Attachments
              </label>
              <ImageUpload onChange={setImages} />
            </div>

          </div>

          {/* ── Footer ─────────────────────────────────────── */}
          <div className="modal__footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" aria-disabled={titleIsInvalid}>
              Create Task
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default NewTaskModal
