import './App.css'
import TaskBoard from './components/TaskBoard'

function App() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Venus Jira Board</h1>
      </header>
      <main className="app__main">
        <TaskBoard />
      </main>
    </div>
  )
}

export default App
