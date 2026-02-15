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

const LostAndFound = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('lost');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('electronics');
  const [location, setLocation] = useState('');

  // Items list
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtering states
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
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

  // Real-time listener for user's items
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'lost_found_items'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.()
      }));
      itemsData.sort((a, b) => {
        const dateA = a.createdAt || new Date(0);
        const dateB = b.createdAt || new Date(0);
        return dateB - dateA;
      });
      setItems(itemsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching items:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Submit new item with loading and success popup
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) return;

    // Show loading popup
    Swal.fire({
      title: 'Posting Item...',
      text: 'Please wait while we save your item',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      await addDoc(collection(db, 'lost_found_items'), {
        title,
        description,
        type,
        imageUrl,
        category,
        location,
        status: 'Pending',
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || user.email,
        createdAt: serverTimestamp()
      });

      // Close loading and show success
      await Swal.fire({
        title: 'Success!',
        html: `
          <div class="text-center">
            <div class="text-5xl mb-3">${type === 'lost' ? '🔍' : '✨'}</div>
            <p class="text-lg font-semibold mb-2">Item Posted Successfully!</p>
            <p class="text-gray-600">Your ${type} item has been added to the list.</p>
            <div class="mt-3 p-3 bg-gray-100 rounded-lg">
              <p class="text-sm"><strong>Title:</strong> ${title}</p>
              <p class="text-sm"><strong>Category:</strong> ${category}</p>
              <p class="text-sm"><strong>Location:</strong> ${location}</p>
            </div>
          </div>
        `,
        icon: 'success',
        confirmButtonColor: '#66b032',
        timer: 4000,
        timerProgressBar: true
      });

      // Reset form after success
      setTitle('');
      setDescription('');
      setImageUrl('');
      setLocation('');
      
    } catch (error) {
      console.error('Error posting item:', error);
      await Swal.fire({
        title: 'Error!',
        html: `
          <div class="text-center">
            <div class="text-5xl mb-3">❌</div>
            <p class="text-lg font-semibold mb-2">Failed to Post Item</p>
            <p class="text-gray-600">Error: ${error.message}</p>
          </div>
        `,
        icon: 'error',
        confirmButtonColor: '#66b032'
      });
    }
  };

  // Update item status
  const updateStatus = async (itemId, newStatus) => {
    try {
      await updateDoc(doc(db, 'lost_found_items', itemId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Filter items based on selected filters
  const filteredItems = items.filter(item => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (filterCategory !== 'all' && item.category !== filterCategory) return false;
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        item.title?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query)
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
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h1 className="ml-4 text-xl font-bold bg-gradient-to-r from-[#66b032] to-[#0057a8] bg-clip-text text-transparent">
                  Lost & Found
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
                  className="text-gray-900 bg-gray-100 px-3 py-2 rounded-lg text-sm font-medium"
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
          
          {/* Post Item Form */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20 sticky top-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#66b032] to-[#0057a8] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h2 className="ml-3 text-xl font-bold text-gray-900">Post Item</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setType('lost')}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        type === 'lost'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">🔍</div>
                      <div className="font-medium text-sm">Lost</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('found')}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        type === 'found'
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">✨</div>
                      <div className="font-medium text-sm">Found</div>
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Black Backpack"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  >
                    <option value="electronics">📱 Electronics</option>
                    <option value="books">📚 Books</option>
                    <option value="clothing">👕 Clothing</option>
                    <option value="accessories">👜 Accessories</option>
                    <option value="documents">📄 Documents</option>
                    <option value="keys">🔑 Keys</option>
                    <option value="other">🔹 Other</option>
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Library 3rd Floor"
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide detailed information..."
                    required
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all resize-none"
                  />
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#66b032] focus:border-transparent transition-all"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#66b032] to-[#0057a8] text-white py-3 rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  Post Item
                </button>
              </form>
            </div>
          </div>

          {/* Items List */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </div>
                  <h2 className="ml-3 text-xl font-bold text-gray-900">My Items</h2>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  {filteredItems.length} of {items.length} items
                </span>
              </div>

              {/* Filters Section */}
              <div className="mb-6 space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by title, description, or location..."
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
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Types</option>
                    <option value="lost">🔍 Lost Only</option>
                    <option value="found">✨ Found Only</option>
                  </select>

                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Categories</option>
                    <option value="electronics">📱 Electronics</option>
                    <option value="books">📚 Books</option>
                    <option value="clothing">👕 Clothing</option>
                    <option value="accessories">👜 Accessories</option>
                    <option value="documents">📄 Documents</option>
                    <option value="keys">🔑 Keys</option>
                    <option value="other">🔹 Other</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#66b032] focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="Pending">⏳ Pending</option>
                    <option value="Found">✅ Found</option>
                    <option value="Closed">🔒 Closed</option>
                  </select>

                  {(filterType !== 'all' || filterCategory !== 'all' || filterStatus !== 'all' || searchQuery) && (
                    <button
                      onClick={() => {
                        setFilterType('all');
                        setFilterCategory('all');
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
                  <p className="mt-4 text-gray-600">Loading items...</p>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-gray-600 mb-2">
                    {items.length === 0 ? 'No items posted yet' : 'No items match your filters'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {items.length === 0 ? 'Post your first item using the form' : 'Try adjusting your filters'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                              item.type === 'lost' 
                                ? 'bg-red-100 text-red-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {item.type === 'lost' ? '🔍 Lost' : '✨ Found'}
                            </span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                              {item.category}
                            </span>
                          </div>
                          <h3 className="font-bold text-gray-900 text-lg">{item.title}</h3>
                        </div>
                      </div>

                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-40 object-cover rounded-lg mb-3"
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      )}

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {item.location}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        <select
                          value={item.status}
                          onChange={(e) => updateStatus(item.id, e.target.value)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border-2 ${
                            item.status === 'Pending' 
                              ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                              : item.status === 'Found'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-gray-50 text-gray-700 border-gray-200'
                          }`}
                        >
                          <option value="Pending">⏳ Pending</option>
                          <option value="Found">✅ Found</option>
                          <option value="Closed">🔒 Closed</option>
                        </select>
                        
                        <span className="text-xs text-gray-500">
                          {item.createdAt?.toLocaleDateString()}
                        </span>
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

export default LostAndFound;
