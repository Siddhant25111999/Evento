import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Events() {
  const [data, setData] = useState([]);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 6;

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data } = await api.get('/events');
    setData(data);
  }

  const filtered = data.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(q.toLowerCase());
    const matchesCity = city ? e.location.toLowerCase().includes(city.toLowerCase()) : true;
    const matchesCategory = category ? e.category.toLowerCase() === category.toLowerCase() : true;
    
    // Date filtering logic
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const eventDate = new Date(e.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (dateFilter === 'today') {
        matchesDate = eventDate.toDateString() === today.toDateString();
      } else if (dateFilter === 'week') {
        const weekFromNow = new Date(today);
        weekFromNow.setDate(today.getDate() + 7);
        matchesDate = eventDate >= today && eventDate <= weekFromNow;
      } else if (dateFilter === 'month') {
        const monthFromNow = new Date(today);
        monthFromNow.setMonth(today.getMonth() + 1);
        matchesDate = eventDate >= today && eventDate <= monthFromNow;
      } else if (dateFilter === 'upcoming') {
        matchesDate = eventDate >= today;
      }
    }
    
    return matchesSearch && matchesCity && matchesCategory && matchesDate;
  });

  // Pagination logic
  const indexOfLastEvent = currentPage * eventsPerPage;
  const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
  const currentEvents = filtered.slice(indexOfFirstEvent, indexOfLastEvent);
  const totalPages = Math.ceil(filtered.length / eventsPerPage);

  const categories = [...new Set(data.map(e => e.category).filter(Boolean))];
  const cities = [...new Set(data.map(e => e.location).filter(Boolean))];

  const getImageUrl = (path) => {
    if (!path) return '/placeholder.png';
    return `http://localhost:5000${path.startsWith('/') ? path : '/' + path}`;
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="modern-events-container">
      {/* Header */}
      <div className="modern-events-header">
        <h2 className="modern-events-title">Discover <span>Events</span></h2>
        <p className="modern-events-subtitle">Find your next unforgettable experience from our curated collection</p>
        
        <button 
          className="modern-filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
          <span className="modern-filter-icon">{showFilters ? '✕' : '⚙️'}</span>
        </button>
      </div>

      <div className="modern-events-layout">
        {/* Filter Sidebar */}
        <div className={`modern-filter-sidebar ${showFilters ? 'active' : ''}`}>
          <div className="modern-filter-section">
            <h3>Filter Events</h3>
            
            <div className="modern-filter-group">
              <label>Search Events</label>
              <div className="search-wrapper">
                <span className="search-icon">🔍</span>
                <input
                  className="modern-search-input"
                  placeholder="Concert, conference, workshop..."
                  value={q}
                  onChange={e => {
                    setQ(e.target.value);
                    setCurrentPage(1); // reset to first page when filtering
                  }}
                />
              </div>
            </div>
            
            <div className="modern-filter-group">
              <label>City</label>
              <div className="select-wrapper">
                <select
                  value={city}
                  onChange={e => {
                    setCity(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Cities</option>
                  {cities.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="modern-filter-group">
              <label>Category</label>
              <div className="select-wrapper">
                <select
                  value={category}
                  onChange={e => {
                    setCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="modern-filter-group">
              <label>Date</label>
              <div className="select-wrapper">
                <select
                  value={dateFilter}
                  onChange={e => {
                    setDateFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
            </div>
            
            <button 
              className="modern-clear-filters"
              onClick={() => {
                setQ('');
                setCity('');
                setCategory('');
                setDateFilter('all');
                setCurrentPage(1);
              }}
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* Events Grid */}
        <div className="modern-events-content">
          <div className="modern-events-grid">
            {currentEvents.map(ev => (
              <Link
                key={ev._id}
                className="modern-event-card"
                to={`/event/${ev._id}`}
              >
                <div className="modern-card-image">
                  <img
                    src={getImageUrl(ev.banner_image)}
                    alt={ev.title}
                    className="modern-event-image"
                  />
                  <div className="modern-card-overlay">
                    <span className="modern-event-category">{ev.category}</span>
                  </div>
                </div>
                
                <div className="modern-card-content">
                  <h3 className="modern-event-title">{ev.title}</h3>
                  <p className="modern-event-location">📍 {ev.location}</p>
                  
                  <div className="modern-card-footer">
                    <span className="modern-event-price"></span>
                    <button className="modern-view-details-btn">View Details</button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          
          {filtered.length === 0 && (
            <div className="modern-no-events">
              <div className="no-events-icon">🔍</div>
              <h3>No events found</h3>
              <p>Try adjusting your filters to see more results</p>
            </div>
          )}

          {/* Pagination */}
          {filtered.length > eventsPerPage && (
           <div className="modern-pagination">
  <button 
    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
  >
    ⬅ Prev
  </button>

  {Array.from({ length: totalPages }, (_, i) => (
    <button
      key={i + 1}
      onClick={() => setCurrentPage(i + 1)}
      className={currentPage === i + 1 ? "active" : ""}
    >
      {i + 1}
    </button>
  ))}

  <button 
    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
    disabled={currentPage === totalPages}
  >
    Next ➡
  </button>
</div>

          )}
        </div>
      </div>
    </div>
  );
}
