import { useCallback, useEffect, useRef, useState } from 'react'
import { COLUMNS } from './TaskBoard'
import ImageUpload from './ImageUpload'
import './NewTaskModal.css'

// ── Priority config ────────────────────────────────────────────────────────
export const PRIORITY_OPTIONS = [
  { value: 'low',      label: 'Low',      color: '#36b37e', bg: 'rgba(54,179,126,0.14)'  },
  { value: 'medium',   label: 'Medium',   color: '#ff991f', bg: 'rgba(255,153,31,0.14)'  },
  { value: 'high',     label: 'High',     color: '#ff5630', bg: 'rgba(255,86,48,0.14)'   },
  { value: 'critical', label: 'Critical', color: '#de350b', bg: 'rgba(222,53,11,0.14)'   },
]

const PRIORITY_MAP = Object.fromEntries(PRIORITY_OPTIONS.map((p) => [p.value, p]))

// ── Default column ─────────────────────────────────────────────────────────
const DEFAULT_COLUMN = 'todo'

// ── Constants ──────────────────────────────────────────────────────────────
const TITLE_MAX = 120
const TITLE_MIN = 3
const DESC_MAX  = 500
const DESC_WARN = 50     // show warning colour when chars remaining ≤ this

// ── Validation ─────────────────────────────────────────────────────────────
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
  const descRef       = useRef(null)

  // ── Title state ──────────────────────────────────────────
  const [title, setTitle]               = useState('')
  const [titleError, setTitleError]     = useState('')
  const [titleTouched, setTitleTouched] = useState(false)

  // ── Description / notes state ────────────────────────────
  const [description, setDescription] = useState('')

  // ── Priority state ───────────────────────────────────────
  const [priority, setPriority] = useState('medium')
  const activePriority = PRIORITY_MAP[priority]

  // ── Column / status state — defaults to "To Do" ──────────
  const [column, setColumn] = useState(DEFAULT_COLUMN)

  // ── Assignee state ───────────────────────────────────────
  const [assignee, setAssignee] = useState('')

  // ── Image attachments state ──────────────────────────────
  const [images, setImages] = useState([])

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

  // ── Auto-grow textarea ───────────────────────────────────
  const growTextarea = useCallback(() => {
    const el = descRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])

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

  // ── Description handlers ─────────────────────────────────
  const handleDescChange = (e) => {
    const val = e.target.value
    if (val.length > DESC_MAX) return
    setDescription(val)
    growTextarea()
  }

  // ── Submit — all values from controlled state ─────────────
  const handleSubmit = (e) => {
    e.preventDefault()
    setTitleTouched(true)
    const err = validateTitle(title)
    setTitleError(err)
    if (err) { firstInputRef.current?.focus(); return }

    onSubmit({
      title:       title.trim(),
      description: description.trim(),
      priority,
      column,           // controlled state — guaranteed to be a valid column id
      assignee:    assignee.trim(),
      images,
    })
  }

  // ── Derived display values ───────────────────────────────
  const titleCharsLeft      = TITLE_MAX - title.length
  const titleCharsNearLimit = titleCharsLeft <= 20

  const descCharsLeft      = DESC_MAX - description.length
  const descCharsNearLimit = descCharsLeft <= DESC_WARN
  const descIsEmpty        = description.trim().length === 0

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

            {/* ── Task Name ──────────────────────────────────── */}
            <div className="modal__field">
              <div className="modal__label-row">
                <label className="modal__label" htmlFor="task-title">
                  Task Name <span className="modal__required" aria-hidden="true">*</span>
                </label>
                <span
                  className={`modal__char-count ${titleCharsNearLimit ? 'modal__char-count--warn' : ''}`}
                  aria-live="polite"
                  aria-label={`${titleCharsLeft} characters remaining`}
                >
                  {titleCharsLeft}
                </span>
              </div>
              <input
                ref={firstInputRef}
                id="task-title"
                className={`modal__input ${titleIsInvalid ? 'modal__input--error' : ''}`}
                type="text"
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

            {/* ── Description / Notes ────────────────────────── */}
            <div className="modal__field">
              <div className="modal__label-row">
                <label className="modal__label" htmlFor="task-description">
                  Description
                  <span className="modal__optional"> — optional</span>
                </label>
                <span
                  className={`modal__char-count ${descCharsNearLimit ? 'modal__char-count--warn' : ''}`}
                  aria-live="polite"
                  aria-label={`${descCharsLeft} characters remaining`}
                >
                  {descCharsLeft}
                </span>
              </div>

              <div className={`desc-field ${descIsEmpty ? '' : 'desc-field--has-content'}`}>
                <textarea
                  ref={descRef}
                  id="task-description"
                  className="modal__textarea desc-field__textarea"
                  value={description}
                  onChange={handleDescChange}
                  placeholder="Add notes, context, or acceptance criteria…"
                  aria-describedby="desc-hint"
                  rows={3}
                />

                {/* Live word/char stats below the textarea */}
                <div className="desc-field__footer" id="desc-hint" aria-live="polite">
                  {descIsEmpty ? (
                    <span className="desc-field__hint">
                      Supports plain text · Max {DESC_MAX} characters
                    </span>
                  ) : (
                    <span className="desc-field__stats">
                      {description.trim().split(/\s+/).filter(Boolean).length} word
                      {description.trim().split(/\s+/).filter(Boolean).length !== 1 ? 's' : ''}
                      &nbsp;·&nbsp;
                      {description.length} char
                      {description.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ── Priority + Status ──────────────────────────── */}
            <div style={{ display: 'flex', gap: '16px' }}>

              <div className="modal__field" style={{ flex: 1 }}>
                <label className="modal__label" htmlFor="task-priority">Priority</label>
                <div
                  className="priority-select-wrapper"
                  style={{ '--p-color': activePriority.color, '--p-bg': activePriority.bg }}
                >
                  <span className="priority-select-wrapper__dot" aria-hidden="true" />
                  <select
                    id="task-priority"
                    className="modal__select priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <span
                  className="priority-preview-pill"
                  style={{ color: activePriority.color, background: activePriority.bg }}
                >
                  {activePriority.label}
                </span>
              </div>

              {/* Status select — controlled, defaults to "To Do" */}
              <div className="modal__field" style={{ flex: 1 }}>
                <label className="modal__label" htmlFor="task-column">Status</label>
                <select
                  id="task-column"
                  className="modal__select"
                  value={column}
                  onChange={(e) => setColumn(e.target.value)}
                >
                  {COLUMNS.map((col) => (
                    <option key={col.id} value={col.id}>{col.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ── Assignee ───────────────────────────────────── */}
            <div className="modal__field">
              <label className="modal__label" htmlFor="task-assignee">Assignee</label>
              <input
                id="task-assignee"
                className="modal__input"
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Name or email"
                maxLength={60}
              />
            </div>

            {/* ── Attachments ────────────────────────────────── */}
            <div className="modal__field">
              <label className="modal__label">Attachments</label>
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
