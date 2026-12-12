import React from "react";
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ListTodo,
  Server,
  RefreshCw
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [hostname, setHostname] = useState("Connecting...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      setError("");
      const response = await fetch(`${API_URL}/api/tasks`);
      if (!response.ok) throw new Error("Unable to load tasks");
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadHealth() {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      const data = await response.json();
      setHostname(data.hostname);
    } catch {
      setHostname("Unavailable");
    }
  }

  useEffect(() => {
    loadTasks();
    loadHealth();
  }, []);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() })
      });

      if (!response.ok) throw new Error("Unable to add task");

      setTitle("");
      await loadTasks();
      await loadHealth();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(task) {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed })
      });

      if (!response.ok) throw new Error("Unable to update task");

      await loadTasks();
      await loadHealth();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Unable to delete task");

      await loadTasks();
      await loadHealth();
    } catch (err) {
      setError(err.message);
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><ListTodo size={24} /></div>
          <span>TaskHub</span>
        </div>
        <span className="status"><span className="status-dot"></span> API Connected</span>
      </header>

      <main className="container">
        <section className="hero">
          <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1>Manage your tasks.<br /><span>Stay productive.</span></h1>
          <p className="subtitle">Keep track of what matters and get things done.</p>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
          <div className="stat-card">
            <span>Remaining</span>
            <strong>{tasks.length - completedCount}</strong>
          </div>
        </section>

        <section className="task-panel">
          <div className="panel-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Organize your day, one task at a time.</p>
            </div>
            <button className="refresh-btn" onClick={() => {
              loadTasks();
              loadHealth();
            }} title="Refresh">
              <RefreshCw size={18} />
            </button>
          </div>

          <form className="add-form" onSubmit={addTask}>
            <input
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <button type="submit"><Plus size={19} /> Add Task</button>
          </form>

          {error && <p className="error">{error}</p>}

          {loading ? (
            <p className="empty">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty">
              <ListTodo size={38} />
              <h3>No tasks yet</h3>
              <p>Add your first task to get started.</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <button
                    className="complete-btn"
                    onClick={() => toggleTask(task)}
                    title="Toggle completion"
                  >
                    {task.completed
                      ? <CheckCircle2 className="completed-icon" />
                      : <Circle />}
                  </button>
                  <span className={task.completed ? "task-title done" : "task-title"}>
                    {task.title}
                  </span>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="server-card">
          <div className="server-icon"><Server size={20} /></div>
          <div>
            <span>LAST RESPONDING BACKEND</span>
            <strong>{hostname}</strong>
          </div>
          <span className="online">Online</span>
        </section>

        <footer>TaskHub · Full-Stack Application on Microsoft Azure</footer>
      </main>
    </div>
  );
}

export default App;
