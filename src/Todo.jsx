
import { useReducer, useRef, useEffect } from 'react'
import './style.css'

const initialState = [
  {
    id: 1,
    task: "learn react",
    prop: "hard",
    enddate: {
      hour: "15:00",
      day: "2027-10-05"
    },
    completed: false
  }
]

const r_function = (state, action) => {
  switch (action.type) {

    case "ADD_TASK":
      return [...state, action.payload]

    case "DELETE_TASK":
      return state.filter((tas) => tas.id !== action.payload)

    case "TOGGLE_TASK":
      return state.map((tas) => {
        if (tas.id === action.payload) {
          return { ...tas, completed: !tas.completed }
        }
        return tas
      })

    case "CLEAR_ALL":
      return []

    case "CHECK_DEADLINES":
      return state.map((tas) => {
        const deadline = new Date(
          `${tas.enddate.day}T${tas.enddate.hour}:00`
        ).getTime()

        if (!tas.completed && deadline <= action.payload) {
          return { ...tas, completed: true }
        }

        return tas
      })

    default:
      return state
  }
}

export default function Todo() {

  const [state, dispatch] = useReducer(r_function, initialState)

  const TaskRef = useRef(null)
  const propRef = useRef(null)
  const dateRef = useRef(null)
  const timeRef = useRef(null)

  const add_function = (event) => {
    event.preventDefault()

    if (!TaskRef.current.value.trim() ||
      !propRef.current.value ||
      !dateRef.current.value ||
      !timeRef.current.value) {
      alert("Please fill all inputs")
      return
    }

    const new_task = {
      id: Date.now(),
      task: TaskRef.current.value.trim(),
      prop: propRef.current.value,
      enddate: {
        hour: timeRef.current.value,
        day: dateRef.current.value
      },
      completed: false
    }

    dispatch({
      type: "ADD_TASK",
      payload: new_task
    })

    TaskRef.current.value = ""
    propRef.current.value = "HARD"
    dateRef.current.value = ""
    timeRef.current.value = ""
    TaskRef.current.focus()
  }

  useEffect(() => {

    const checkTasks = () => {
      dispatch({
        type: "CHECK_DEADLINES",
        payload: Date.now()
      })
    }

    checkTasks()

    const interval = setInterval(checkTasks, 1000)

    return () => {
      clearInterval(interval)
    }

  }, [])

  const completedCount = state.filter((task) => task.completed).length
  const progress = state.length
    ? Math.round((completedCount / state.length) * 100)
    : 0

  const formatDate = (day) => {
    const date = new Date(`${day}T12:00:00`)
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric"
    }).format(date)
  }

  return (
    <main className="todo-app">
      <header className="todo-header">
        <div>
          <p className="todo-eyebrow">MY WORKSPACE</p>
          <h1>Today’s Tasks</h1>
        </div>

        <div className="todo-progress" aria-label={`${progress}% of tasks complete`}>
          <div className="todo-progress-ring" style={{ "--progress": `${progress * 3.6}deg` }}>
            <span>{progress}%</span>
          </div>
          <div className="todo-progress-copy">
            <strong>{completedCount}/{state.length}</strong>
            <span>completed</span>
          </div>
        </div>
      </header>

      <form className="todo-controls" onSubmit={add_function}>
        <label className="todo-field todo-field-task">
          <span>Task name</span>
          <input
            className="todo-input"
            type="text"
            ref={TaskRef}
            placeholder="What needs to be done?"
            aria-label="Task name"
          />
        </label>

        <label className="todo-field">
          <span>Priority</span>
          <select className="todo-select" ref={propRef} defaultValue="HARD" aria-label="Priority">
            <option value="HARD">Hard</option>
            <option value="normal">Normal</option>
            <option value="easy">Easy</option>
          </select>
        </label>

        <label className="todo-field">
          <span>Due date</span>
          <input className="todo-input" type="date" ref={dateRef} aria-label="Due date" />
        </label>

        <label className="todo-field">
          <span>Time</span>
          <input className="todo-input" type="time" ref={timeRef} aria-label="Due time" />
        </label>

        <button className="todo-button todo-button-primary" type="submit">
          <span aria-hidden="true">+</span>
          Add task
        </button>
      </form>

      <section className="todo-section" aria-labelledby="task-list-title">
        <div className="todo-section-heading">
          <h2 id="task-list-title">Tasks</h2>
          {state.length > 0 && (
            <button
              className="todo-clear"
              type="button"
              onClick={() => dispatch({ type: "CLEAR_ALL" })}
            >
              Clear all
            </button>
          )}
        </div>

        <div className="todo-list">
          {state.length === 0 ? (
            <div className="todo-empty">
              <div className="todo-empty-icon" aria-hidden="true">✓</div>
              <h3>All clear</h3>
              <p>Add a task to start planning your day.</p>
            </div>
          ) : (
            state.map((tas) => {
              const priority = tas.prop.toLowerCase()

              return (
                <article
                  className={`todo-item ${tas.completed ? "todo-item-completed" : ""}`}
                  key={tas.id}
                >
                  <button
                    className="todo-check"
                    type="button"
                    aria-label={tas.completed ? `Mark ${tas.task} as incomplete` : `Mark ${tas.task} as complete`}
                    aria-pressed={tas.completed}
                    onClick={() => dispatch({
                      type: "TOGGLE_TASK",
                      payload: tas.id
                    })}
                  >
                    {tas.completed && <span aria-hidden="true">✓</span>}
                  </button>

                  <div className="todo-task-content">
                    <h3 className="todo-task">{tas.task}</h3>
                    <div className="todo-meta">
                      <span className={`todo-priority todo-priority-${priority}`}>
                        {tas.prop}
                      </span>
                      <time dateTime={`${tas.enddate.day}T${tas.enddate.hour}`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
                        </svg>
                        {formatDate(tas.enddate.day)} · {tas.enddate.hour}
                      </time>
                    </div>
                  </div>

                  <button
                    className="todo-delete"
                    type="button"
                    aria-label={`Delete ${tas.task}`}
                    onClick={() => dispatch({
                      type: "DELETE_TASK",
                      payload: tas.id
                    })}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 10v6M14 10v6" />
                    </svg>
                  </button>
                </article>
              )
            })
          )}
        </div>
      </section>
    </main>
  )
}
