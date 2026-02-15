import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase/firebaseConfig';
import { 
  collection, 
  addDoc, 
  query,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import Swal from 'sweetalert2';

const Volunteer = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  // Form states
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [event, setEvent] = useState('');
  const [availability, setAvailability] = useState('');
  const [skills, setSkills] = useState([]);
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // All volunteers list
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtering states
  const [filterEvent, setFilterEvent] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Available skills
  const availableSkills = [
    'Event Management',
    'Technical Support',
    'Content Creation',
    'Social Media',
    'Photography',
    'Design',
    'Teaching',
    'Coordination'
  ];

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

  // Real-time listener for all volunteers
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'volunteers'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const volunteersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()
      }));
      volunteersData.sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB - dateA;
      });
      setVolunteers(volunteersData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching volunteers:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Toggle skill selection
  const toggleSkill = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter(s => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  // Submit volunteer registration with validation and popups
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) return;

    // Validate skills
    if (skills.length === 0) {
      await Swal.fire({
        title: 'Skills Required',
        text: 'Please select at least one skill',
        icon: 'warning',
        confirmButtonColor: '#66b032'
      });
      return;
    }

    // Show loading popup
    Swal.fire({
      title: 'Registering...',
      text: 'Please wait while we process your registration',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      await addDoc(collection(db, 'volunteers'), {
        name,
        email,
        event,
        availability,
        skills,
        phone,
        imageUrl,
        status: 'Registered',
        userId: user.uid,
        userEmail: user.email,
        createdAt: serverTimestamp()
      });

      // Close loading and show success with detailed info
      await Swal.fire({
        title: 'Registration Successful!',
        html: `
          <div class="text-center">
            <div class="text-5xl mb-3">🎉</div>
            <p class="text-lg font-semibold mb-3">Thank You for Volunteering!</p>
            <div class="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl mb-3">
              <p class="text-sm font-semibold text-green-900 mb-2">Registration Details:</p>
              <div class="text-left text-sm space-y-1">
                <p><strong>Event:</strong> ${event}</p>
                <p><strong>Skills:</strong> ${skills.join(', ')}</p>
                <p><strong>Availability:</strong> ${availability}</p>
              </div>
            </div>
            <p class="text-gray-600 text-sm">We will contact you at <strong>${email}</strong> with event details soon.</p>
          </div>
        `,
        icon: 'success',
        confirmButtonColor: '#66b032',
        timer: 5000,
        timerProgressBar: true,
        confirmButtonText: 'Great!'
      });

      // Reset form after success
      setEvent('');
      setAvailability('');
      setSkills([]);
      setPhone('');
      setImageUrl('');
      
    } catch (error) {
      console.error('Error registering volunteer:', error);
      await Swal.fire({
        title: 'Registration Failed!',
        html: `
          <div class="text-center">
            <div class="text-5xl mb-3">❌</div>
            <p class="text-lg font-semibold mb-2">Failed to Register</p>
            <p class="text-gray-600">Error: ${error.message}</p>
          </div>
        `,
        icon: 'error',
        confirmButtonColor: '#66b032'
      });
    }
  };

  // Filter volunteers based on selected filters
  const filteredVolunteers = volunteers.filter(volunteer => {
    if (filterEvent !== 'all' && volunteer.event !== filterEvent) return false;
    if (filterStatus !== 'all' && volunteer.status !== filterStatus) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        volunteer.name?.toLowerCase().includes(query) ||
        volunteer.userEmail?.toLowerCase().includes(query) ||
        volunteer.event?.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h1 className="ml-4 text-xl font-bold bg-gradient-to-r from-[#66b032] to-[#0057a8] bg-clip-text text-transparent">
                  Volunteer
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
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Complaints
                </button>
                <button
                  onClick={() => navigate('/volunteer')}
                  className="text-gray-900 bg-gray-100 px-3 py-2 rounded-lg text-sm font-medium"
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
          
          {/* Registration Form */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20 sticky top-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h2 className="ml-3 text-xl font-bold text-gray-900">Register as Volunteer</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                  {imageUrl && (
                    <div className="mt-2">
                      <img 
                        src={imageUrl} 
                        alt="Preview" 
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}
                </div>

                {/* Event */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event
                  </label>
                  <select
                    value={event}
                    onChange={(e) => setEvent(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  >
                    <option value="">Select an event</option>
                    <option value="Tech Fest 2024">🎯 Tech Fest 2024</option>
                    <option value="Hackathon">💻 Hackathon</option>
                    <option value="Career Fair">👔 Career Fair</option>
                    <option value="Workshop Series">📚 Workshop Series</option>
                    <option value="Sports Day">⚽ Sports Day</option>
                    <option value="Cultural Event">🎭 Cultural Event</option>
                    <option value="Blood Donation">🩸 Blood Donation</option>
                    <option value="Other">📋 Other</option>
                  </select>
                </div>

                {/* Availability */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Availability
                  </label>
                  <input
                    type="text"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    placeholder="e.g., Weekends, 2-5 PM"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Skills
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {availableSkills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`p-2 rounded-lg border-2 text-xs font-medium transition-all ${
                          skills.includes(skill)
                            ? 'border-[#66b032] bg-green-50 text-[#66b032]'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {skills.includes(skill) ? '✓ ' : ''}{skill}
                      </button>
                    ))}
                  </div>
                  {skills.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Please select at least one skill</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#66b032] to-[#0057a8] text-white py-3 rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  Register Now
                </button>
              </form>
            </div>
          </div>

          {/* Volunteers List - PROFESSIONAL CARD VIEW */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h2 className="ml-3 text-xl font-bold text-gray-900">All Volunteers</h2>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  {filteredVolunteers.length} of {volunteers.length} volunteers
                </span>
              </div>

              {/* Filters Section */}
              <div className="mb-6 space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by name, email, or event..."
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
                  <select
                    value={filterEvent}
                    onChange={(e) => setFilterEvent(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Events</option>
                    <option value="Tech Fest 2024">🎯 Tech Fest 2024</option>
                    <option value="Hackathon">💻 Hackathon</option>
                    <option value="Career Fair">👔 Career Fair</option>
                    <option value="Workshop Series">📚 Workshop Series</option>
                    <option value="Sports Day">⚽ Sports Day</option>
                    <option value="Cultural Event">🎭 Cultural Event</option>
                    <option value="Blood Donation">🩸 Blood Donation</option>
                    <option value="Other">📋 Other</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="Registered">✅ Registered</option>
                  </select>

                  {(filterEvent !== 'all' || filterStatus !== 'all' || searchQuery) && (
                    <button
                      onClick={() => {
                        setFilterEvent('all');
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
                  <p className="mt-4 text-gray-600">Loading volunteers...</p>
                </div>
              ) : filteredVolunteers.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">👥</div>
                  <p className="text-gray-600 mb-2">
                    {volunteers.length === 0 ? 'No volunteers registered yet' : 'No volunteers match your filters'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {volunteers.length === 0 ? 'Be the first to register!' : 'Try adjusting your filters'}
                  </p>
                </div>
              ) : (
                <>
                  {/* PROFESSIONAL CARD VIEW */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {filteredVolunteers.map((volunteer) => (
                      <div
                        key={volunteer.id}
                        className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-5 border-2 border-gray-200 hover:border-[#66b032] hover:shadow-lg transition-all duration-300"
                      >
                        {/* Header with Profile */}
                        <div className="flex items-start gap-4 mb-4">
                          <div className="flex-shrink-0">
                            {volunteer.imageUrl ? (
                              <img 
                                src={volunteer.imageUrl} 
                                alt={volunteer.name}
                                className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div 
                              className="w-16 h-16 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md"
                              style={{ display: volunteer.imageUrl ? 'none' : 'flex' }}
                            >
                              {volunteer.name?.charAt(0).toUpperCase()}
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">
                              {volunteer.name}
                            </h3>
                            <p className="text-sm text-gray-600 mb-1 truncate">
                              ✉️ {volunteer.email || volunteer.userEmail}
                            </p>
                            <p className="text-sm text-gray-600 mb-2">
                              📞 {volunteer.phone}
                            </p>
                            <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              {volunteer.status}
                            </span>
                          </div>
                        </div>

                        {/* Event Badge */}
                        <div className="mb-3">
                          <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg">
                            <span className="text-2xl mr-2">🎯</span>
                            <div>
                              <p className="text-xs text-blue-700 font-medium">Event</p>
                              <p className="text-sm font-bold text-blue-900">{volunteer.event}</p>
                            </div>
                          </div>
                        </div>

                        {/* Availability */}
                        <div className="mb-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <p className="text-xs text-yellow-700 font-medium mb-1">Availability</p>
                          <p className="text-sm text-yellow-900 font-semibold">
                            ⏰ {volunteer.availability}
                          </p>
                        </div>

                        {/* Skills */}
                        <div className="mb-3">
                          <p className="text-xs text-gray-600 font-medium mb-2">Skills</p>
                          <div className="flex flex-wrap gap-2">
                            {volunteer.skills.map((skill, index) => (
                              <span 
                                key={index}
                                className="px-3 py-1 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700 rounded-full text-xs font-medium"
                              >
                                ⭐ {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            📅 Registered: {volunteer.createdAt?.toLocaleDateString()}
                          </span>
                          <button 
                            className="px-3 py-1 bg-[#66b032] text-white rounded-lg text-xs font-medium hover:bg-[#558c28] transition-colors"
                            onClick={() => {
                              Swal.fire({
                                title: volunteer.name,
                                html: `
                                  <div class="text-left">
                                    <p class="mb-2"><strong>Email:</strong> ${volunteer.email || volunteer.userEmail}</p>
                                    <p class="mb-2"><strong>Phone:</strong> ${volunteer.phone}</p>
                                    <p class="mb-2"><strong>Event:</strong> ${volunteer.event}</p>
                                    <p class="mb-2"><strong>Availability:</strong> ${volunteer.availability}</p>
                                    <p class="mb-2"><strong>Skills:</strong> ${volunteer.skills.join(', ')}</p>
                                  </div>
                                `,
                                confirmButtonColor: '#66b032'
                              });
                            }}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Statistics Card */}
                  {filteredVolunteers.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
                        <div className="text-3xl mb-2">👥</div>
                        <div className="text-2xl font-bold text-blue-900">{filteredVolunteers.length}</div>
                        <div className="text-sm text-blue-700">
                          {filterEvent !== 'all' || searchQuery ? 'Filtered' : 'Total'} Volunteers
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
                        <div className="text-3xl mb-2">🎯</div>
                        <div className="text-2xl font-bold text-green-900">
                          {new Set(filteredVolunteers.map(v => v.event)).size}
                        </div>
                        <div className="text-sm text-green-700">Active Events</div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
                        <div className="text-3xl mb-2">⭐</div>
                        <div className="text-2xl font-bold text-purple-900">
                          {filteredVolunteers.filter(v => v.status === 'Registered').length}
                        </div>
                        <div className="text-sm text-purple-700">Registered</div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
};

export default Volunteer;