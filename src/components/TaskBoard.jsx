import TaskCard from './TaskCard'

const COLUMNS = [
  { id: 'backlog',     label: 'Backlog' },
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'blocked',     label: 'Blocked' },
  { id: 'done',        label: 'Done' },
]

/**
 * TaskBoard
 * Props:
 *   tasks: Array<{
 *     id: string,
 *     title: string,
 *     description?: string,
 *     priority: 'critical' | 'high' | 'medium' | 'low',
 *     column: string,   // one of the COLUMNS ids
 *     assignee?: string,
 *   }>
 */
function TaskBoard({ tasks = [] }) {
  return (
    <section className="board" aria-label="Task board">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.column === col.id)
        return (
          <section
            key={col.id}
            className={`column column--${col.id}`}
            aria-label={`${col.label} column`}
          >
            <header className="column__header">
              <h2 className="column__title">{col.label}</h2>
              <span
                className="column__count"
                aria-label={`${columnTasks.length} task${columnTasks.length !== 1 ? 's' : ''}`}
              >
                {columnTasks.length}
              </span>
            </header>

            <ul className="column__cards" role="list" aria-label={`${col.label} tasks`}>
              {columnTasks.map((task) => (
                <li key={task.id} className="column__card-item">
                  <TaskCard task={task} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </section>
  )
}

export default TaskBoard
export { COLUMNS }
