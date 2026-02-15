import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase/firebaseConfig';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import Swal from 'sweetalert2';

const Complaints = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  // Form states
  const [category, setCategory] = useState('internet');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  // Complaints list
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtering states
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle logout with confirmation
    const handleLogout = async () => {
      const result = await Swal.fire({
        title: 'Logout Confirmation',
        text: 'Are you sure you want to logout?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#66b032',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, logout',
        cancelButtonText: 'Cancel',
        backdrop: true,
        allowOutsideClick: false
      });
  
      if (result.isConfirmed) {
        try {
          await signOut(auth);
          await Swal.fire({
            title: 'Logged Out!',
            text: 'You have been successfully logged out.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
            backdrop: true
          });
          navigate('/login');
        } catch (error) {
          console.error('Logout error:', error);
          await Swal.fire({
            title: 'Error!',
            text: 'Failed to logout. Please try again.',
            icon: 'error',
            confirmButtonColor: '#66b032'
          });
        }
      }
    };

  // Real-time listener for user's complaints
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'complaints'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const complaintsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()
      }));
      // Sort in memory instead of in query
      complaintsData.sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB - dateA;
      });
      setComplaints(complaintsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching complaints:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Submit new complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) return;

    try {
      await addDoc(collection(db, 'complaints'), {
        category,
        description,
        priority,
        status: 'Submitted',
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || user.email,
        createdAt: serverTimestamp()
      });

      // Reset form
      setDescription('');
      
      await Swal.fire({
        title: 'Complaint Submitted!',
        text: 'Your complaint has been submitted successfully. We will review it soon.',
        icon: 'success',
        confirmButtonColor: '#66b032',
        timer: 2000
      });
    } catch (error) {
      console.error('Error submitting complaint:', error);
      await Swal.fire({
        title: 'Submission Failed!',
        text: 'Error submitting complaint. Please try again.',
        icon: 'error',
        confirmButtonColor: '#66b032'
      });
    }
  };

  // Update complaint status
  const updateStatus = async (complaintId, newStatus) => {
    try {
      await updateDoc(doc(db, 'complaints', complaintId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Filter complaints based on selected filters
  const filteredComplaints = complaints.filter(complaint => {
    // Filter by category
    if (filterCategory !== 'all' && complaint.category !== filterCategory) return false;
    
    // Filter by priority
    if (filterPriority !== 'all' && complaint.priority !== filterPriority) return false;
    
    // Filter by status
    if (filterStatus !== 'all' && complaint.status !== filterStatus) return false;
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return complaint.description?.toLowerCase().includes(query);
    }
    
    return true;
  });

  // Category icons and colors
  const categoryConfig = {
    internet: { icon: '🌐', color: 'blue', label: 'Internet' },
    electricity: { icon: '⚡', color: 'yellow', label: 'Electricity' },
    water: { icon: '💧', color: 'cyan', label: 'Water' },
    maintenance: { icon: '🔧', color: 'orange', label: 'Maintenance' },
    cleanliness: { icon: '🧹', color: 'green', label: 'Cleanliness' },
    other: { icon: '📋', color: 'gray', label: 'Other' }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-violet-50 to-pink-50 relative">
      {/* Background Image with Blur */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(data:image/jpeg;base64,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',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'blur(4px)',
          opacity: '0.8'
        }}
      />
      
      {/* Content */}
      <div className="relative z-10">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-xl shadow-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <h1 className="ml-4 text-xl font-bold bg-gradient-to-r from-[#66b032] to-[#0057a8] bg-clip-text text-transparent">
                  Complaints
                </h1>
              </div>
              
              <div className="hidden md:flex space-x-4">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/lost-found')}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Lost & Found
                </button>
                <button
                  onClick={() => navigate('/complaints')}
                  className="text-gray-900 bg-gray-100 px-3 py-2 rounded-lg text-sm font-medium"
                >
                  Complaints
                </button>
                <button
                  onClick={() => navigate('/volunteer')}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Volunteer
                </button>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-[#66b032] to-[#0057a8] text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Submit Complaint Form */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20 sticky top-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h2 className="ml-3 text-xl font-bold text-gray-900">Submit Complaint</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(categoryConfig).map(([key, config]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCategory(key)}
                        className={`p-3 rounded-xl border-2 transition-all text-left ${
                          category === key
                            ? `border-${config.color}-500 bg-${config.color}-50`
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-1">{config.icon}</div>
                        <div className="font-medium text-xs">{config.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPriority('low')}
                      className={`p-2 rounded-lg border-2 transition-all ${
                        priority === 'low'
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      }`}
                    >
                      <div className="font-medium text-sm">Low</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriority('medium')}
                      className={`p-2 rounded-lg border-2 transition-all ${
                        priority === 'medium'
                          ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      }`}
                    >
                      <div className="font-medium text-sm">Medium</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriority('high')}
                      className={`p-2 rounded-lg border-2 transition-all ${
                        priority === 'high'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 bg-white text-gray-600'
                      }`}
                    >
                      <div className="font-medium text-sm">High</div>
                    </button>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue in detail..."
                    required
                    rows="6"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all resize-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#66b032] to-[#0057a8] text-white py-3 rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  Submit Complaint
                </button>
              </form>
            </div>
          </div>

          {/* Complaints List */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h2 className="ml-3 text-xl font-bold text-gray-900">My Complaints</h2>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  {filteredComplaints.length} of {complaints.length} complaints
                </span>
              </div>

              {/* Filters Section */}
              <div className="mb-6 space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search complaints..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-10 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  />
                  <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap gap-2">
                  {/* Category Filter */}
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Categories</option>
                    <option value="internet">🌐 Internet</option>
                    <option value="electricity">⚡ Electricity</option>
                    <option value="water">💧 Water</option>
                    <option value="maintenance">🔧 Maintenance</option>
                    <option value="cleanliness">🧹 Cleanliness</option>
                    <option value="other">📋 Other</option>
                  </select>

                  {/* Priority Filter */}
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Priorities</option>
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🔴 High</option>
                  </select>

                  {/* Status Filter */}
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="Submitted">📤 Submitted</option>
                    <option value="In Progress">⏳ In Progress</option>
                    <option value="Resolved">✅ Resolved</option>
                    <option value="Closed">🔒 Closed</option>
                  </select>

                  {/* Clear Filters */}
                  {(filterCategory !== 'all' || filterPriority !== 'all' || filterStatus !== 'all' || searchQuery) && (
                    <button
                      onClick={() => {
                        setFilterCategory('all');
                        setFilterPriority('all');
                        setFilterStatus('all');
                        setSearchQuery('');
                      }}
                      className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-[#66b032]"></div>
                  <p className="mt-4 text-gray-600">Loading complaints...</p>
                </div>
              ) : filteredComplaints.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-gray-600 mb-2">
                    {complaints.length === 0 ? 'No complaints submitted yet' : 'No complaints match your filters'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {complaints.length === 0 ? 'Submit your first complaint using the form' : 'Try adjusting your filters'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredComplaints.map((complaint) => (
                    <div
                      key={complaint.id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      {/* Complaint Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-3xl">
                            {categoryConfig[complaint.category]?.icon}
                          </span>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">
                              {categoryConfig[complaint.category]?.label}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                                complaint.priority === 'high' 
                                  ? 'bg-red-100 text-red-700' 
                                  : complaint.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-green-100 text-green-700'
                              }`}>
                                {complaint.priority === 'high' ? '🔴' : complaint.priority === 'medium' ? '🟡' : '🟢'} {complaint.priority}
                              </span>
                              <span className="text-xs text-gray-500">
                                {complaint.createdAt?.toLocaleDateString()} at {complaint.createdAt?.toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                        {complaint.description}
                      </p>

                      {/* Status & Actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <select
                          value={complaint.status}
                          onChange={(e) => updateStatus(complaint.id, e.target.value)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                            complaint.status === 'Submitted' 
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : complaint.status === 'In Progress'
                              ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                              : complaint.status === 'Resolved'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-gray-50 text-gray-700 border-gray-200'
                          }`}
                        >
                          <option value="Submitted">📤 Submitted</option>
                          <option value="In Progress">⏳ In Progress</option>
                          <option value="Resolved">✅ Resolved</option>
                          <option value="Closed">🔒 Closed</option>
                        </select>
                        
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {complaint.userName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
};

export default Complaints;