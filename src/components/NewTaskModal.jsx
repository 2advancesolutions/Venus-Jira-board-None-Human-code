import { useEffect, useRef } from 'react'
import { COLUMNS } from './TaskBoard'
import './NewTaskModal.css'

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

function NewTaskModal({ onClose, onSubmit }) {
  const firstInputRef = useRef(null)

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

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = new FormData(e.target)
    onSubmit({
      title:       data.get('title').trim(),
      description: data.get('description').trim(),
      priority:    data.get('priority'),
      column:      data.get('column'),
      assignee:    data.get('assignee').trim(),
    })
  }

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
        <form onSubmit={handleSubmit}>
          <div className="modal__body">

            {/* Title */}
            <div className="modal__field">
              <label className="modal__label" htmlFor="task-title">
                Title <span aria-hidden="true">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="task-title"
                className="modal__input"
                type="text"
                name="title"
                placeholder="What needs to be done?"
                required
                maxLength={120}
              />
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
            <button type="submit" className="btn-submit">
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewTaskModal
