import React, { useEffect, useState } from 'react';
import './Task.css';
import Sidebar from './Sidebar';
import Header from "./Header.jsx";
import taskService from '../services/taskService';

const Task = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Tasks state
    const [tasks, setTasks] = useState([]);

    // Loading & error
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        assignedUserId: ''
    });

    // Load tasks on mount
    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await taskService.getAllTasks();
            setTasks(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Submit form (create task)
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            const payload = {
                title: formData.title,
                description: formData.description,
                dueDate: formData.dueDate || null,
                assignedUserId: formData.assignedUserId || null
            };

            const createdTask = await taskService.createTask(payload);

            // Update UI instantly
            setTasks((prev) => [createdTask, ...prev]);

            // Reset form
            setFormData({
                title: '',
                description: '',
                dueDate: '',
                assignedUserId: ''
            });

        } catch (err) {
            console.error(err);
            setError('Failed to create task');
        }
    };

    // Status badge styling
    const getStatusBadgeClass = (status) => {
        switch ((status || '').toLowerCase()) {
            case 'pending':
                return 'bg-warning text-dark';
            case 'in-progress':
                return 'bg-primary';
            case 'completed':
                return 'bg-success';
            default:
                return 'bg-secondary';
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className="dashboard-main">
                <Header
                    title="Tasks"
                    subtitle="Manage and organize your tasks"
                    onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                />

                <div className="dashboard-content">
                    <div className="row">
                        <div className="col-md-8 mx-auto">

                            {/* FORM */}
                            <div className="card shadow-sm task-form-section">
                                <div className="card-body">
                                    <h2 className="card-title mb-4">Add New Task</h2>

                                    <form onSubmit={handleSubmit}>

                                        <div className="mb-3">
                                            <label className="form-label">Title</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">Description</label>
                                            <textarea
                                                className="form-control"
                                                name="description"
                                                rows="3"
                                                value={formData.description}
                                                onChange={handleInputChange}
                                            />
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Due Date</label>
                                                <input
                                                    type="datetime-local"
                                                    className="form-control"
                                                    name="dueDate"
                                                    value={formData.dueDate}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">Assign to Person</label>
                                                <select
                                                    className="form-select"
                                                    name="assignedUserId"
                                                    value={formData.assignedUserId}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="">-- Select Person --</option>
                                                    <option value="1">Mehrdad Javan</option>
                                                    <option value="2">Simon Elbrink</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                                            <button type="submit" className="btn btn-primary">
                                                <i className="bi bi-plus-lg me-2"></i>
                                                Add Task
                                            </button>
                                        </div>

                                    </form>
                                </div>
                            </div>

                            {/* TASK LIST */}
                            <div className="card shadow-sm tasks-list mt-4">
                                <div className="card-header d-flex justify-content-between">
                                    <h5 className="mb-0">Tasks</h5>
                                </div>

                                <div className="card-body">

                                    {/* Loading */}
                                    {loading && (
                                        <div className="text-center py-4">
                                            <div className="spinner-border"></div>
                                        </div>
                                    )}

                                    {/* Error */}
                                    {error && (
                                        <div className="alert alert-danger">
                                            {error}
                                        </div>
                                    )}

                                    {/* Empty */}
                                    {!loading && tasks.length === 0 && (
                                        <div className="text-center text-muted">
                                            No tasks found
                                        </div>
                                    )}

                                    {/* List */}
                                    {!loading && tasks.length > 0 && (
                                        <div className="list-group">
                                            {tasks.map((task) => (
                                                <div
                                                    key={task.id}
                                                    className="list-group-item"
                                                >
                                                    <div className="d-flex justify-content-between">
                                                        <h6>{task.title}</h6>
                                                        <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                                                            {task.status}
                                                        </span>
                                                    </div>

                                                    <p className="small text-muted">
                                                        {task.description}
                                                    </p>

                                                    <small className="text-muted">
                                                        Due: {task.dueDate ? new Date(task.dueDate).toLocaleString() : 'N/A'}
                                                    </small>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Task;