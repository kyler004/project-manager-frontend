import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, ArrowRight, Loader2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ProjectModal from "../components/ProjectModal";

const ProjectList = () => {
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProjects();
    } else {
      setProjects([]);
    }
  }, [user]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await api.get("/projects/");
      setProjects(response.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch projects", err);
      if (err.response && err.response.status === 401) {
        setError("Please log in to view projects.");
      } else {
        setError("Could not load projects.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <div className="p-6">Loading session...</div>;
  if (!user)
    return (
      <div className="p-6 text-center text-gray-500">
        Please log in to view projects.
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

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <Link
            key={project.id}
            to={`/projects/${project.id}`}
            className="block group"
          >
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                  <FolderKanban size={20} />
                </div>
                <span className="text-xs text-gray-500 font-medium px-2 py-1 bg-gray-100 rounded-md">
                  Click to view
                </span>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {project.name}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                {project.description || "No description."}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                <span className="text-xs text-gray-500">
                  {project.tasks ? project.tasks.length : 0} Tasks
                </span>
                <ArrowRight
                  size={16}
                  className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all"
                />
              </div>
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">
              No projects found. Create one to get started.
            </p>
          </div>
        )}
      </div>

      <ProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectSaved={fetchProjects}
      />
    </div>
  );
};

export default ProjectList;
