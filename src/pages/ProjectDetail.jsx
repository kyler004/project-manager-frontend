import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  User,
  CheckCircle2,
  Circle,
  Loader2,
} from "lucide-react";
import api from "../services/api";
import TaskDrawer from "../components/TaskDrawer";
import { useAuth } from "../context/AuthContext";

const ProjectDetail = () => {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/projects/${id}/`);
        setProject(response.data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch project details", err);
        if (err.response && err.response.status === 401) {
          setError("Please log in to view this project.");
        } else {
          setError("Could not load project details.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (user && id) {
      fetchProject();
    }
  }, [id, user]);

  const handleTaskUpdate = (taskId, updates) => {
    // Deep update project tasks
    if (!project) return;
    const updatedTasks = project.tasks.map((t) =>
      t.id === taskId ? { ...t, ...updates } : t
    );
    setProject({ ...project, tasks: updatedTasks });
  };

  if (authLoading) return <div className="p-6">Loading session...</div>;
  if (!user)
    return (
      <div className="p-6 text-center text-gray-500">
        Please log in to view this project.
      </div>
    );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!project) return <div className="p-6">Project not found.</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {project.name}
        </h1>
        <p className="text-gray-500">{project.description}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">Tasks</h3>
          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
            {project.tasks?.length || 0}
          </span>
        </div>

        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Assignee
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {project.tasks?.map((task) => (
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
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {task.assignee ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-xs font-bold">
                        {(task.assignee.username || "U")[0].toUpperCase()}
                      </div>
                      <span className="text-xs text-gray-600">
                        {task.assignee.username}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Unassigned</span>
                  )}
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
              </tr>
            ))}
            {(!project.tasks || project.tasks.length === 0) && (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                  No tasks in this project.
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

export default ProjectDetail;
