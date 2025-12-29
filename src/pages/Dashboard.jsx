import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { PlusCircle, List, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

export default function Dashboard() {
    const { currentUser } = useAuth();
    const [stats, setStats] = useState({ open: 0, inProgress: 0, done: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const snapshot = await getDocs(collection(db, 'issues'));
                const data = snapshot.docs.map(doc => doc.data());

                setStats({
                    open: data.filter(i => i.status === 'Open').length,
                    inProgress: data.filter(i => i.status === 'In Progress').length,
                    done: data.filter(i => i.status === 'Done').length
                });
            } catch (error) {
                console.error("Error fetching stats:", error);
            }
            setLoading(false);
        }
        fetchStats();
    }, []);

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h1 className="text-2xl font-bold text-gray-900">Welcome, {currentUser?.email}</h1>
                <p className="mt-1 text-gray-500">Here's what's happening on your project today.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-indigo-100 font-medium">Open Issues</p>
                            <h3 className="text-3xl font-bold mt-1">{loading ? '-' : stats.open}</h3>
                        </div>
                        <AlertCircle className="w-8 h-8 text-indigo-200 opacity-80" />
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-orange-500 to-pink-500 text-white border-none">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-orange-100 font-medium">In Progress</p>
                            <h3 className="text-3xl font-bold mt-1">{loading ? '-' : stats.inProgress}</h3>
                        </div>
                        <Clock className="w-8 h-8 text-orange-200 opacity-80" />
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-none">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-emerald-100 font-medium">Completed</p>
                            <h3 className="text-3xl font-bold mt-1">{loading ? '-' : stats.done}</h3>
                        </div>
                        <CheckCircle className="w-8 h-8 text-emerald-200 opacity-80" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link to="/create-issue" className="card hover:bg-gray-50 flex items-center justify-center p-8 border-2 border-dashed border-gray-300">
                    <div className="text-center">
                        <PlusCircle className="mx-auto h-10 w-10 text-gray-400" />
                        <span className="mt-2 block text-sm font-medium text-gray-900">Create a new issue</span>
                    </div>
                </Link>

                <Link to="/issues" className="card hover:bg-gray-50 flex items-center justify-center p-8 border-2 border-dashed border-gray-300">
                    <div className="text-center">
                        <List className="mx-auto h-10 w-10 text-gray-400" />
                        <span className="mt-2 block text-sm font-medium text-gray-900">View all issues</span>
                    </div>
                </Link>
            </div>
        </div>
    );
}
