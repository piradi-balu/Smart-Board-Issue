import { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { Search, Filter, AlertCircle, Clock, CheckCircle2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import clsx from 'clsx';

export default function IssueList() {
    const { addToast } = useToast();
    const [issues, setIssues] = useState([]);
    const [filteredIssues, setFilteredIssues] = useState([]);
    const [loading, setLoading] = useState(true);

    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [search, setSearch] = useState('');

    const [issueToDelete, setIssueToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const q = query(collection(db, 'issues'), orderBy('createdTime', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setIssues(data);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        let result = issues;

        if (statusFilter !== 'All') {
            result = result.filter(i => i.status === statusFilter);
        }

        if (priorityFilter !== 'All') {
            result = result.filter(i => i.priority === priorityFilter);
        }

        if (search) {
            const lower = search.toLowerCase();
            result = result.filter(i =>
                i.title.toLowerCase().includes(lower) ||
                i.description.toLowerCase().includes(lower) ||
                i.assignedTo.toLowerCase().includes(lower)
            );
        }

        setFilteredIssues(result);
    }, [issues, statusFilter, priorityFilter, search]);

    const priorityColors = {
        Low: 'bg-blue-100 text-blue-800 border-blue-200',
        Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        High: 'bg-red-100 text-red-800 border-red-200',
    };

    const statusColors = {
        Open: 'bg-slate-100 text-slate-800 border-slate-200',
        'In Progress': 'bg-indigo-100 text-indigo-800 border-indigo-200',
        Done: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };

    async function handleStatusChange(issue, newStatus) {
        if (issue.status === 'Open' && newStatus === 'Done') {
            addToast("Status Rule: Issues cannot move directly from Open to Done. Please move to 'In Progress' first.", 'warning');
            return;
        }

        try {
            await updateDoc(doc(db, 'issues', issue.id), { status: newStatus });
            addToast(`Status updated to ${newStatus}`, 'success');
        } catch (error) {
            console.error("Error updating status:", error);
            addToast("Failed to update status", 'error');
        }
    }

    async function confirmDelete() {
        if (!issueToDelete) return;
        setIsDeleting(true);
        try {
            await deleteDoc(doc(db, 'issues', issueToDelete.id));
            addToast('Issue deleted successfully', 'success');
            setIssueToDelete(null);
        } catch (error) {
            console.error("Error deleting issue:", error);
            addToast("Failed to delete issue", 'error');
        }
        setIsDeleting(false);
    }

    if (loading) return <div className="text-center py-12 text-gray-500">Loading issues...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold">Issue Board</h1>
                <div className="text-sm text-gray-500">{filteredIssues.length} issues found</div>
            </div>

            {/* Filters */}
            <div className="card bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        className="pl-10 input-field w-full"
                        placeholder="Search issues..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    <div className="min-w-[140px]">
                        <select
                            className="input-field"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>

                    <div className="min-w-[140px]">
                        <select
                            className="input-field"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                            <option value="All">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredIssues.map((issue) => (
                    <div key={issue.id} className="card group hover:ring-2 hover:ring-indigo-500 hover:ring-offset-2 transition-all duration-200 relative flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                            <span className={clsx("badge border", priorityColors[issue.priority])}>
                                {issue.priority}
                            </span>
                            <span className={clsx("badge border", statusColors[issue.status])}>
                                {issue.status}
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors pr-8">
                            {issue.title}
                        </h3>

                        <button
                            onClick={(e) => { e.preventDefault(); setIssueToDelete(issue); }}
                            className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                            title="Delete Issue"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-grow">
                            {issue.description}
                        </p>

                        <div className="border-t pt-4 mt-auto">
                            <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                                <span>Assigned: {issue.assignedTo}</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-400">
                                    {issue.createdTime?.toDate().toLocaleDateString()}
                                </span>

                                <select
                                    className="text-xs border rounded px-2 py-1 bg-gray-50 hover:bg-white focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                                    value={issue.status}
                                    onChange={(e) => handleStatusChange(issue, e.target.value)}
                                >
                                    <option value="Open">Mark Open</option>
                                    <option value="In Progress">Mark In Progress</option>
                                    <option value="Done">Mark Done</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredIssues.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500">No issues found matching your filters.</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={!!issueToDelete}
                onClose={() => setIssueToDelete(null)}
                title="Delete Issue"
            >
                <div>
                    <div className="flex items-start gap-4 p-4 bg-red-50 text-red-900 rounded-lg border border-red-100 mb-6">
                        <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5 text-red-600" />
                        <div>
                            <h4 className="font-semibold text-red-900">Are you sure you want to delete this issue?</h4>
                            <p className="text-sm mt-1 text-red-700">
                                This action cannot be undone. The issue "{issueToDelete?.title}" will be permanently removed.
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={() => setIssueToDelete(null)}
                            className="btn btn-secondary"
                            disabled={isDeleting}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmDelete}
                            className="btn btn-danger flex items-center"
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Deleting...' : (
                                <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Issue
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
