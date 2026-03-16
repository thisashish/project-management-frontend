import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { fetchProjects, createProject, deleteProject } from '../store/slices/projectSlice';
import { AppDispatch, RootState } from '../store';
import ProjectModal from '../components/ProjectModal';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { projects, loading, totalPages, currentPage } = useSelector((state: RootState) => state.projects);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProjects({ page, search: searchTerm }));
  }, [dispatch, page, searchTerm]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleCreateProject = async (data: any) => {
    await dispatch(createProject(data));
    setShowModal(false);
    dispatch(fetchProjects({ page, search: searchTerm }));
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      await dispatch(deleteProject(id));
      dispatch(fetchProjects({ page, search: searchTerm }));
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Projects</h1>
        <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
      </div>

      <div className="row mb-4">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="col-md-6 text-end">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Create New Project
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center">Loading...</div>
      ) : (
        <>
          <div className="row">
            {projects.map((project) => (
              <div className="col-md-4 mb-4" key={project._id}>
                <div className="card">
                  <div className="card-body">
                    <h5 className="card-title">{project.title}</h5>
                    <p className="card-text">{project.description}</p>
                    <p className="card-text">
                      <small className="text-muted">
                        Status: {project.status}
                      </small>
                    </p>
                    <button
                      className="btn btn-info me-2"
                      onClick={() => navigate(`/project/${project._id}`)}
                    >
                      View Details
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDeleteProject(project._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <li key={p} className={`page-item ${p === currentPage ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p)}>
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}

      <ProjectModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
};

export default Dashboard;