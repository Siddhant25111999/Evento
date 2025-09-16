import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function Blogs() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data } = await api.get('/blogs');
    setData(data.blogs || []);
  }

  const getImageUrl = (path) => {
    if (!path) return '/placeholder.png';
    return `http://localhost:5000${path.startsWith('/') ? path : '/' + path}`;
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="custom-blogs-container">
      {/* Header */}
      <div className="custom-blogs-header">
        <h2 className="custom-blogs-title">Latest <span>Blogs</span></h2>
        <p className="custom-blogs-subtitle">Read our latest articles and insights</p>
      </div>

      {/* Blogs Grid */}
      <div className="custom-blogs-grid">
        {data.length === 0 && (
          <div className="custom-no-blogs">
            <div className="custom-no-blogs-icon">📄</div>
            <h3>No blogs found</h3>
            <p>Check back soon for updates</p>
          </div>
        )}
        {data.map(blog => (
          <Link 
            key={blog._id} 
            to={`/blogs/${blog._id}`} 
            className="custom-blog-card"
          >
            <div className="custom-blog-card-image">
              <img 
                src={getImageUrl(blog.banner)} 
                alt={blog.title} 
                className="custom-blog-image" 
              />
            </div>
            <div className="custom-blog-card-content">
              <h3 className="custom-blog-title">{blog.title}</h3>
              <p className="custom-blog-date">{formatDate(blog.createdAt)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}