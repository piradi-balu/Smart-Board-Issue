import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, serverTimestamp, query } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import stringSimilarity from 'string-similarity';
import { AlertCircle, Save, Info } from 'lucide-react';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';

export default function CreateIssue() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [status, setStatus] = useState('Open');
    const [assignedTo, setAssignedTo] = useState('');

    const [existingTitles, setExistingTitles] = useState([]);
    const [similarIssues, setSimilarIssues] = useState([]);
    const [showWarning, setShowWarning] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    useEffect(() => {
        async function fetchTitles() {
            try {
                const q = query(collection(db, 'issues'));
                const querySnapshot = await getDocs(q);
                const titles = querySnapshot.docs.map(doc => doc.data().title);
                setExistingTitles(titles);
            } catch (error) {
                console.error("Error fetching titles:", error);
            }
        }
        fetchTitles();
    }, []);

    function handleTitleBlur() {
        if (!title.trim() || existingTitles.length === 0) {
            setShowWarning(false);
            return;
        }

        const matches = stringSimilarity.findBestMatch(title, existingTitles);
        // Threshold 0.4 for example
        const similar = matches.ratings.filter(r => r.rating > 0.4).map(r => r.target);

        if (similar.length > 0) {
            setSimilarIssues(similar);
            setShowWarning(true);
        } else {
            setSimilarIssues([]);
            setShowWarning(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (showWarning) {
            setShowConfirmModal(true);
            return;
        }
        await submitIssue();
    }

    async function submitIssue() {
        setLoading(true);
        try {
            await addDoc(collection(db, 'issues'), {
                title,
                description,
                priority,
                status,
                assignedTo: assignedTo || currentUser.email,
                createdBy: currentUser.email,
                createdTime: serverTimestamp()
            });
            addToast('Issue created successfully', 'success');
            navigate('/issues');
        } catch (error) {
            console.error("Error adding document: ", error);
            addToast("Error creating issue", 'error');
        }
        setLoading(false);
        setShowConfirmModal(false);
    }

    return (
        <>
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Create New Issue</h1>

                <div className="card">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                required
                                className="input-field mt-1"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                onBlur={handleTitleBlur}
                                placeholder="e.g. Fix login bug on Safari"
                            />
                            {showWarning && (
                                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                                    <div className="flex items-start">
                                        <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
                                        <div>
                                            <h4 className="text-sm font-medium text-yellow-800">Similar issues found:</h4>
                                            <ul className="mt-1 list-disc list-inside text-sm text-yellow-700">
                                                {similarIssues.map((t, i) => (
                                                    <li key={i}>{t}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                required
                                rows={4}
                                className="input-field mt-1"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the issue in detail..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Priority</label>
                                <select
                                    className="input-field mt-1"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Status</label>
                                <select
                                    className="input-field mt-1"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    <option value="Open">Open</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Done">Done</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Assign To (Email)</label>
                            <input
                                type="email"
                                className="input-field mt-1"
                                value={assignedTo}
                                onChange={(e) => setAssignedTo(e.target.value)}
                                placeholder={currentUser?.email}
                            />
                            <p className="mt-1 text-xs text-gray-500">Leave blank to assign to yourself</p>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary w-full flex justify-center items-center"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                {loading ? 'Creating...' : 'Create Issue'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <Modal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                title="Similar Issues Detected"
            >
                <div className="space-y-4">
                    <div className="flex items-start gap-3 p-3 bg-yellow-50 text-yellow-800 rounded-lg border border-yellow-100">
                        <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <p className="text-sm">
                            We found some existing issues that look similar to yours. Please check if any of these already cover your issue to avoid duplicates.
                        </p>
                    </div>

                    <div className="max-h-60 overflow-y-auto border rounded-lg divide-y">
                        {similarIssues.map((t, i) => (
                            <div key={i} className="p-3 text-sm text-gray-700 bg-gray-50">
                                {t}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setShowConfirmModal(false)}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={submitIssue}
                            className="btn btn-primary bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500 shadow-yellow-500/30"
                        >
                            Create Anyway
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
