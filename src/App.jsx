import { useState } from 'react'
import './App.css'
import TaskBoard from './components/TaskBoard'
import NewTaskModal from './components/NewTaskModal'

// Lightweight unique-id generator (no external dependency needed)
let _idCounter = 0
function generateId() {
  _idCounter += 1
  return `task-${Date.now()}-${_idCounter}`
}

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [tasks, setTasks] = useState([])

  const handleOpenModal  = () => setIsModalOpen(true)
  const handleCloseModal = () => setIsModalOpen(false)

  const handleSubmitTask = (taskData) => {
    const newTask = {
      id:          generateId(),
      title:       taskData.title,
      description: taskData.description,
      priority:    taskData.priority,
      column:      taskData.column,
      assignee:    taskData.assignee,
      images:      taskData.images ?? [],
      createdAt:   new Date().toISOString(),
    }
    setTasks((prev) => [...prev, newTask])
    handleCloseModal()
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Venus Jira Board</h1>
        <button className="btn-new-task" onClick={handleOpenModal}>
          + New Task
        </button>
      </header>
      <main className="app__main">
        <TaskBoard tasks={tasks} />
      </main>

      {isModalOpen && (
        <NewTaskModal
          onClose={handleCloseModal}
          onSubmit={handleSubmitTask}
        />
      )}
    </div>
  )
}

export default App
