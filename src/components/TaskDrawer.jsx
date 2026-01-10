import React, { useEffect, useState } from "react";
import { X, User, Send, Clock, CheckCircle2, Circle, Edit } from "lucide-react";
import api from "../services/api";
import TaskModal from "./TaskModal";

const TaskDrawer = ({ taskId, onClose, onUpdate }) => {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const loadTask = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/tasks/${taskId}/`);
        setTask(response.data);
      } catch (err) {
        console.error("Failed to load task details", err);
      } finally {
        setLoading(false);
      }
    };

    if (taskId) {
      loadTask();
    } else {
      setTask(null);
    }
  }, [taskId]);

  const loadTask = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}/`);
      setTask(response.data);
      if (onUpdate) {
        // Optimistic update might be tricky if we don't return the full object from modal
        // But since we just fetched it, we can pass it up
        onUpdate(taskId, response.data);
      }
    } catch (err) {
      console.error("Failed to reload task", err);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await api.post("/comments/", { text: commentText, task: taskId });
      setCommentText("");
      loadTask();
    } catch (err) {
      console.error("Failed to post comment", err);
    }
  };

  const handleToggleStatus = async () => {
    if (!task) return;
    try {
      const newStatus = !task.completed;
      await api.patch(`/tasks/${task.id}/`, { completed: newStatus });
      setTask({ ...task, completed: newStatus });
      if (onUpdate) onUpdate(task.id, { completed: newStatus });
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  if (!taskId) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white shadow-2xl h-full flex flex-col animate-in slide-in-from-right duration-300">
        {loading ? (
          <div className="p-8 flex items-center justify-center h-full">
            Loading...
          </div>
        ) : task ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-start justify-between bg-white">
              <div className="flex-1 pr-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Task #{task.id}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      task.completed
                        ? "bg-green-100 text-green-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {task.completed ? "Completed" : "In Progress"}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 leading-tight">
                  {task.title}
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                  title="Edit Task"
                >
                  <Edit size={20} />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Controls */}
              <div className="flex items-center gap-4">
                <button
                  onClick={handleToggleStatus}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border font-medium transition-all ${
                    task.completed
                      ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {task.completed ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Circle size={18} />
                  )}
                  {task.completed ? "Mark as Incomplete" : "Mark as Complete"}
                </button>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  Description
                </h3>
                <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {task.description || "No description provided."}
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Assignee</p>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-xs font-bold">
                      {(task.assignee?.username || "U")[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {task.assignee?.username || "Unassigned"}
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Due Date</p>
                  <div className="flex items-center gap-2 text-gray-900">
                    <Clock size={16} className="text-gray-400" />
                    <span className="text-sm font-medium">
                      {new Date(task.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Comments */}
              <div className="pt-6 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Comments ({task.comments?.length || 0})
                </h3>

                <div className="space-y-4 mb-6">
                  {task.comments?.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-8 h-8 shrink-0 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-xs">
                        {(comment.author?.username || "U")[0].toUpperCase()}
                      </div>
                      <div className="flex-1 bg-gray-50 p-3 rounded-lg rounded-tl-none">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-gray-900">
                            {comment.author?.username || "Unknown"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(comment.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-700">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handlePostComment} className="relative">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full pl-4 pr-12 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </div>
            <TaskModal
              isOpen={isEditModalOpen}
              onClose={() => setIsEditModalOpen(false)}
              task={task}
              onTaskSaved={loadTask}
            />
          </>
        ) : null}
      </div>
    </div>
  );
};

export default TaskDrawer;
