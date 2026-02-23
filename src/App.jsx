import { useState } from 'react'
import './App.css'
import TaskBoard from './components/TaskBoard'
import NewTaskModal from './components/NewTaskModal'

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal  = () => setIsModalOpen(true)
  const handleCloseModal = () => setIsModalOpen(false)

  const handleSubmitTask = (taskData) => {
    // Task creation logic will be implemented in a later step
    console.log('New task:', taskData)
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
        <TaskBoard />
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
