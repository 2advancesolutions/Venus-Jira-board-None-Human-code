import './TaskCard.css'

// Priority meta: label + colour token
const PRIORITY_META = {
  critical: { label: 'Critical', color: '#de350b' },
  high:     { label: 'High',     color: '#ff5630' },
  medium:   { label: 'Medium',   color: '#ff991f' },
  low:      { label: 'Low',      color: '#36b37e' },
}

// Derive initials from a full name string
function initials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

// Deterministic avatar background derived from name
const AVATAR_COLORS = [
  '#0052cc', '#6554c0', '#00875a', '#ff5630',
  '#ff991f', '#36b37e', '#0065ff', '#403294',
]
function avatarColor(name = '') {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

/**
 * TaskCard
 * Props:
 *   task: {
 *     id: string,
 *     title: string,
 *     description?: string,
 *     priority: 'critical' | 'high' | 'medium' | 'low',
 *     assignee?: string,
 *   }
 */
function TaskCard({ task }) {
  const { title, description, priority, assignee } = task
  const pMeta = PRIORITY_META[priority] ?? PRIORITY_META.low

  return (
    <article className="task-card" style={{ '--priority-color': pMeta.color }}>
      {/* Priority badge */}
      <span className="task-card__priority" aria-label={`Priority: ${pMeta.label}`}>
        {pMeta.label}
      </span>

      {/* Title — h3 because it lives inside h2 column headers */}
      <h3 className="task-card__title">{title}</h3>

      {/* Description — optional, clamped to 2 lines */}
      {description && (
        <p className="task-card__description">{description}</p>
      )}

      {/* Footer: assignee avatar + name */}
      {assignee && (
        <footer className="task-card__footer">
          <span
            className="task-card__avatar"
            title={assignee}
            aria-hidden="true"
            style={{ '--avatar-bg': avatarColor(assignee) }}
          >
            {initials(assignee)}
          </span>
          <span className="task-card__assignee">{assignee}</span>
        </footer>
      )}
    </article>
  )
}

export default TaskCard
