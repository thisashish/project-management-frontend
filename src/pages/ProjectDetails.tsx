import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectById, updateProject } from '../store/slices/projectSlice';
import { fetchTasks, createTask, updateTask, deleteTask } from '../store/slices/taskSlice';
import { AppDispatch, RootState } from '../store';
import TaskModal from '../components/TaskModal';

// Define TaskStatus type
type TaskStatus = 'todo' | 'in-progress' | 'done';

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { currentProject } = useSelector((state: RootState) => state.projects);
  const { tasks, loading } = useSelector((state: RootState) => state.tasks);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id));
      dispatch(fetchTasks({ projectId: id, status: statusFilter || undefined }));
    }
  }, [dispatch, id, statusFilter]);

  // Type guard function to validate task status
  const isValidTaskStatus = (status: string): status is TaskStatus => {
    return ['todo', 'in-progress', 'done'].includes(status);
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    // Validate the status before dispatching
    if (!isValidTaskStatus(newStatus)) {
      console.error('Invalid task status:', newStatus);
      return;
    }

    const task = tasks.find(t => t._id === taskId);
    if (task) {
      await dispatch(updateTask({ id: taskId, status: newStatus }));
      if (id) {
        dispatch(fetchTasks({ projectId: id, status: statusFilter || undefined }));
      }
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await dispatch(deleteTask(taskId));
      if (id) {
        dispatch(fetchTasks({ projectId: id, status: statusFilter || undefined }));
      }
    }
  };

  const handleTaskSubmit = async (data: any) => {
    // Validate status if it exists in data
    if (data.status && !isValidTaskStatus(data.status)) {
      console.error('Invalid task status in form data:', data.status);
      return;
    }

    if (editingTask) {
      await dispatch(updateTask({ id: editingTask._id, ...data }));
    } else {
      await dispatch(createTask({ ...data, projectId: id }));
    }
    setShowTaskModal(false);
    setEditingTask(null);
    if (id) {
      dispatch(fetchTasks({ projectId: id, status: statusFilter || undefined }));
    }
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleProjectStatusChange = async () => {
    if (currentProject) {
      const newStatus = currentProject.status === 'active' ? 'completed' : 'active';
      await dispatch(updateProject({ id: currentProject._id, status: newStatus }));
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setStatusFilter(value as TaskStatus | '');
  };

  if (!currentProject) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <button className="btn btn-secondary me-2" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
          <h1 className="d-inline-block ms-3">{currentProject.title}</h1>
        </div>
        <div>
          <span className="badge bg-info me-3">Status: {currentProject.status}</span>
          <button
            className="btn btn-warning me-2"
            onClick={handleProjectStatusChange}
          >
            Toggle Status
          </button>
          <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
            Add Task
          </button>
        </div>
      </div>

      <p className="lead mb-4">{currentProject.description}</p>

      <div className="row mb-4">
        <div className="col-md-4">
          <select
            className="form-select"
            value={statusFilter}
            onChange={handleFilterChange}
          >
            <option value="">All Tasks</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center">Loading tasks...</div>
      ) : (
        <div className="row">
          {tasks.map((task) => (
            <div className="col-md-6 mb-3" key={task._id}>
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">{task.title}</h5>
                  <p className="card-text">{task.description}</p>
                  <p className="card-text">
                    <small className="text-muted">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </small>
                  </p>
                  <div className="d-flex justify-content-between align-items-center">
                    <select
                      className="form-select w-auto"
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="todo">Todo</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                    <div>
                      <button
                        className="btn btn-sm btn-info me-2"
                        onClick={() => handleEditTask(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteTask(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TaskModal
        show={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        initialData={editingTask}
        projectId={id}
      />
    </div>
  );
};

export default ProjectDetails;