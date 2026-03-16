import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

interface TaskModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: any;
  projectId?: string;
}

interface TaskFormData {
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  dueDate: string;
}

const schema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  status: yup.string().oneOf(['todo', 'in-progress', 'done']).required('Status is required'),
  dueDate: yup.string().required('Due date is required')
});

const TaskModal: React.FC<TaskModalProps> = ({ show, onClose, onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<TaskFormData>({
    resolver: yupResolver(schema),
    defaultValues: initialData || { 
      title: '', 
      description: '', 
      status: 'todo', 
      dueDate: '' 
    }
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    } else {
      reset({ 
        title: '', 
        description: '', 
        status: 'todo', 
        dueDate: '' 
      });
    }
  }, [initialData, reset]);

  if (!show) return null;

  const handleFormSubmit = (data: TaskFormData) => {
    onSubmit(data);
    reset();
  };

  // Helper function to get error message
  const getErrorMessage = (error: any): string => {
    if (!error) return '';
    if (typeof error === 'string') return error;
    if (error.message) return error.message;
    return 'Invalid field';
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{initialData ? 'Edit Task' : 'Create New Task'}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="title" className="form-label">Title</label>
                <input
                  type="text"
                  className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                  id="title"
                  {...register('title')}
                />
                {errors.title && (
                  <div className="invalid-feedback">
                    {getErrorMessage(errors.title)}
                  </div>
                )}
              </div>
              <div className="mb-3">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea
                  className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                  id="description"
                  rows={3}
                  {...register('description')}
                />
                {errors.description && (
                  <div className="invalid-feedback">
                    {getErrorMessage(errors.description)}
                  </div>
                )}
              </div>
              <div className="mb-3">
                <label htmlFor="status" className="form-label">Status</label>
                <select
                  className={`form-select ${errors.status ? 'is-invalid' : ''}`}
                  id="status"
                  {...register('status')}
                >
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                {errors.status && (
                  <div className="invalid-feedback">
                    {getErrorMessage(errors.status)}
                  </div>
                )}
              </div>
              <div className="mb-3">
                <label htmlFor="dueDate" className="form-label">Due Date</label>
                <input
                  type="date"
                  className={`form-control ${errors.dueDate ? 'is-invalid' : ''}`}
                  id="dueDate"
                  {...register('dueDate')}
                />
                {errors.dueDate && (
                  <div className="invalid-feedback">
                    {getErrorMessage(errors.dueDate)}
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;