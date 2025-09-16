import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import api from "../api/client";

export default function BlogDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  useEffect(() => {
    async function fetchBlogDetails() {
      setLoading(true);
      try {
        const { data } = await api.get(`/blogs/${id}`);
        if (data.status) {
          setBlog(data.blog);
          setComments(data.comments);
        } else {
          setError("Failed to load blog details");
        }
      } catch (err) {
        setError("Error loading blog details");
      }
      setLoading(false);
    }

    if (id) {
      fetchBlogDetails();
    }
  }, [id]);

  const getImageUrl = (path) => {
    if (!path) return "/placeholder.png";
    return `http://localhost:5000${path.startsWith("/") ? path : "/" + path}`;
  };

  const formatDate = (dateString) => {
    const options = { month: "short", day: "numeric", year: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setCommentError("");

    if (!commentText.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    try {
      const { data } = await api.post(`/blogs/comments/${id}`, { comment: commentText });
      if (data.status) {
        setComments((prev) => [...prev, data.comment]);
        setCommentText("");
      } else {
        setCommentError("Failed to post comment");
      }
    } catch (err) {
      setCommentError("Error posting comment");
    }
  };

  if (loading) {
    return <div className="custom-loading">Loading...</div>;
  }

  if (error) {
    return <div className="custom-error">{error}</div>;
  }

  if (!blog) {
    return <div className="custom-error">Blog not found.</div>;
  }

  return (
    <div className="custom-blog-details-container">
      <button className="custom-btn-back" onClick={() => navigate("/blogs")}>
        &larr; Back to Blogs
      </button>

      <h1 className="custom-blog-title">{blog.title}</h1>

      {blog.banner && (
        <div className="custom-blog-image-wrapper">
          <img
            src={getImageUrl(blog.banner)}
            alt={blog.title}
            className="custom-blog-banner"
          />
        </div>
      )}

      <p className="custom-blog-meta">
        By {blog.author?.name || "Unknown"} | {formatDate(blog.createdAt)}
      </p>

      <div className="custom-blog-content">{blog.content}</div>

      <section className="custom-comments-section">
        <h2 className="custom-comments-title">Comments ({comments.length})</h2>

        {comments.length === 0 ? (
          <p className="custom-no-comments">No comments yet.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="custom-comment-card">
              <div className="custom-comment-user">
                <strong>{comment.userId?.name || "Anonymous"}</strong>{" "}
                <span className="custom-comment-date">
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="custom-comment-text">{comment.comment}</div>

              {comment.replies && comment.replies.length > 0 && (
                <div className="custom-replies-container">
                  <strong className="custom-replies-title">Admin Replies:</strong>
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="custom-reply-card">
                      <em>{reply.replyText}</em>{" "}
                      <span className="custom-reply-date">
                        {new Date(reply.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        <form className="custom-comment-form" onSubmit={handleCommentSubmit}>
          <textarea
            rows="4"
            placeholder="Add a comment"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="custom-comment-input"
          />
          {commentError && <div className="custom-comment-error">{commentError}</div>}
          <button type="submit" className="custom-comment-submit-btn">
            Post Comment
          </button>
        </form>
      </section>
    </div>
  );
}