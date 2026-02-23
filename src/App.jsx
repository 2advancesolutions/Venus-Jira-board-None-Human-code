import './App.css'
import TaskBoard from './components/TaskBoard'

function App() {
  const handleNewTask = () => {
    // Placeholder — modal/form integration will be wired in a later step
    console.log('New Task clicked')
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Venus Jira Board</h1>
        <button className="btn-new-task" onClick={handleNewTask}>
          + New Task
        </button>
      </header>
      <main className="app__main">
        <TaskBoard />
      </main>
    </div>
  )
}

export default App
