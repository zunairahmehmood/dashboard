import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import Swal from 'sweetalert2';
import logo from '../assets/logo.png';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    lostItems: 0,
    foundItems: 0,
    totalLostFound: 0,
    complaints: 0,
    volunteers: 0
  });

  // Fetch real-time counts
  useEffect(() => {
    if (!user) return;

    // Lost & Found Items
    const lostFoundQuery = query(
      collection(db, 'lost_found_items'),
      where('userId', '==', user.uid)
    );

    const unsubscribeLostFound = onSnapshot(lostFoundQuery, (snapshot) => {
      const items = snapshot.docs.map(doc => doc.data());
      const lost = items.filter(item => item.type === 'lost').length;
      const found = items.filter(item => item.type === 'found').length;
      
      setStats(prev => ({
        ...prev,
        lostItems: lost,
        foundItems: found,
        totalLostFound: items.length
      }));
    });

    // Complaints
    const complaintsQuery = query(
      collection(db, 'complaints'),
      where('userId', '==', user.uid)
    );

    const unsubscribeComplaints = onSnapshot(complaintsQuery, (snapshot) => {
      setStats(prev => ({
        ...prev,
        complaints: snapshot.docs.length
      }));
    });

    // Volunteers
    const volunteersQuery = query(
      collection(db, 'volunteers'),
      where('userId', '==', user.uid)
    );

    const unsubscribeVolunteers = onSnapshot(volunteersQuery, (snapshot) => {
      setStats(prev => ({
        ...prev,
        volunteers: snapshot.docs.length
      }));
    });

    return () => {
      unsubscribeLostFound();
      unsubscribeComplaints();
      unsubscribeVolunteers();
    };
  }, [user]);

  // Handle logout with SweetAlert
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Logout Confirmation',
      text: 'Are you sure you want to logout?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#66b032',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        await signOut(auth);
        Swal.fire({
          title: 'Logged Out!',
          text: 'You have been successfully logged out.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
        navigate('/login');
      } catch (error) {
        console.error('Logout error:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to logout. Please try again.',
          icon: 'error',
          confirmButtonColor: '#66b032'
        });
      }
    }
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
      <div className="relative z-10 flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/80 backdrop-blur-xl shadow-xl border-r border-white/20 transition-all duration-300 min-h-screen`}>
          <div className="p-4">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between mb-8">
              {sidebarOpen && (
                <div className="flex items-center">
                  {/* Image container */}
                  <div>
                    <img
                      src={logo} 
                      alt="Logo"
                      className="w-15 h-10 object-cover"
                    />
                  </div>
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? "M11 19l-7-7 7-7m8 14l-7-7 7-7" : "M13 5l7 7-7 7M5 5l7 7-7 7"} />
                </svg>
              </button>
            </div>

            {/* Navigation Items */}
            <nav className="space-y-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-900 bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                {sidebarOpen && <span className="font-medium">Dashboard</span>}
              </button>

              <button
                onClick={() => navigate('/lost-found')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {sidebarOpen && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-medium">Lost & Found</span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                      {stats.totalLostFound}
                    </span>
                  </div>
                )}
              </button>

              <button
                onClick={() => navigate('/complaints')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                {sidebarOpen && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-medium">Complaints</span>
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                      {stats.complaints}
                    </span>
                  </div>
                )}
              </button>

              <button
                onClick={() => navigate('/volunteer')}
                className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {sidebarOpen && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-medium">Volunteer</span>
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                      {stats.volunteers}
                    </span>
                  </div>
                )}
              </button>
            </nav>

            {/* User Info at Bottom */}
            {sidebarOpen && (
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl p-4 border border-gray-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-full flex items-center justify-center text-white font-bold">
                      {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {user?.displayName || 'User'}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#66b032] to-[#0057a8] text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-8 border border-white/20">
              <div className="text-center">
                <div className="flex items-center justify-center mb-6">
                  <img
                    src={logo}
                    alt="Logo"
                    className="w-60 h-30 object-cover"
                  />
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-2 mt-2">
                  Welcome to Saylani Mass IT Hub Portal!
                </h2>
                <p className="text-gray-600 mb-8">
                  Access all campus services from your dashboard
                </p>
                
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-12 mb-8">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                    <div className="text-4xl mb-2">🔍</div>
                    <div className="text-3xl font-bold text-blue-900">{stats.lostItems}</div>
                    <p className="text-sm text-blue-700 font-medium">Lost Items</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                    <div className="text-4xl mb-2">✨</div>
                    <div className="text-3xl font-bold text-green-900">{stats.foundItems}</div>
                    <p className="text-sm text-green-700 font-medium">Found Items</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200">
                    <div className="text-4xl mb-2">💬</div>
                    <div className="text-3xl font-bold text-red-900">{stats.complaints}</div>
                    <p className="text-sm text-red-700 font-medium">Complaints</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                    <div className="text-4xl mb-2">👥</div>
                    <div className="text-3xl font-bold text-purple-900">{stats.volunteers}</div>
                    <p className="text-sm text-purple-700 font-medium">Volunteering</p>
                  </div>
                </div>

                {/* Main Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <button
                    onClick={() => navigate('/lost-found')}
                    className="bg-gradient-to-br from-violet-50 to-violet-100 p-6 rounded-xl hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 text-left border border-violet-200"
                  >
                    <div className="text-4xl mb-2">🔍</div>
                    <h3 className="font-semibold text-gray-900 mb-1">Lost & Found</h3>
                    <p className="text-sm text-gray-600">Post or find lost items on campus</p>
                  </button>
                  
                  <button
                    onClick={() => navigate('/complaints')}
                    className="bg-gradient-to-br from-pink-50 to-pink-100 p-6 rounded-xl hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 text-left border border-pink-200"
                  >
                    <div className="text-4xl mb-2">💬</div>
                    <h3 className="font-semibold text-gray-900 mb-1">Complaints</h3>
                    <p className="text-sm text-gray-600">Submit campus maintenance issues</p>
                  </button>
                  
                  <button
                    onClick={() => navigate('/volunteer')}
                    className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 text-left border border-purple-200"
                  >
                    <div className="text-4xl mb-2">👥</div>
                    <h3 className="font-semibold text-gray-900 mb-1">Volunteer</h3>
                    <p className="text-sm text-gray-600">Register for campus events</p>
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
