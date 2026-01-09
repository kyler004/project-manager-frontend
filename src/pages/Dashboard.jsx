import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Circle, CheckCircle2 } from "lucide-react";
import TaskDrawer from "../components/TaskDrawer";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  useEffect(() => {
    if (user) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [user]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await api.get("/tasks/");
      setTasks(response.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
      if (err.response && err.response.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError("Could not load tasks.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTaskUpdate = (id, updates) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  if (authLoading) return <div className="p-6">Loading session...</div>;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome to your Project Manager
        </h2>
        <p className="text-gray-500 mb-6">
          Please sign in to view your tasks and projects.
        </p>
      </div>
    );
  }

  if (loading) return <div className="p-6">Loading tasks...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
        <div className="text-sm text-gray-500">{tasks.length} tasks</div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Project
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tasks.map((task) => (
              <tr
                key={task.id}
                className="hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => setSelectedTaskId(task.id)}
              >
                <td className="px-6 py-4">
                  <div className="flex items-start gap-3">
                    <button
                      className={`mt-0.5 ${
                        task.completed
                          ? "text-green-500"
                          : "text-gray-300 hover:text-blue-500"
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Circle size={18} />
                      )}
                    </button>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {task.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Project {task.project}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      task.completed
                        ? "bg-green-100 text-green-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {task.completed ? "Completed" : "Active"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(task.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                  No tasks found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TaskDrawer
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        onUpdate={handleTaskUpdate}
      />
    </div>
  );
};

export default Dashboard;
