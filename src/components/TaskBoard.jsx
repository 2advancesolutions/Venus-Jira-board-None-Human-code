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
    <div className="board">
      {COLUMNS.map((col) => {
        const columnTasks = tasks.filter((t) => t.column === col.id)
        return (
          <div key={col.id} className={`column column--${col.id}`}>
            <div className="column__header">
              <h2 className="column__title">{col.label}</h2>
              <span className="column__count">{columnTasks.length}</span>
            </div>
            <div className="column__cards">
              {columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default TaskBoard
export { COLUMNS }
