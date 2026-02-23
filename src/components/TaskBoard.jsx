const COLUMNS = [
  { id: 'backlog',     label: 'Backlog' },
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'blocked',     label: 'Blocked' },
  { id: 'done',        label: 'Done' },
]

function TaskBoard() {
  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <div key={col.id} className={`column column--${col.id}`}>
          <div className="column__header">
            <h2 className="column__title">{col.label}</h2>
            <span className="column__count">0</span>
          </div>
          <div className="column__cards">
            {/* Task cards will be rendered here */}
          </div>
        </div>
      ))}
    </div>
  )
}

export default TaskBoard
export { COLUMNS }
