export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="modern-footer-container">
        {/* Sections */}
        <div className="modern-footer-section">
          <div className="footer-brand">
            <span className="brand-icon">🎉</span>
            Evento
          </div>
          <p>Your premium event booking platform. Find, book, and enjoy extraordinary events near you!</p>
          <div className="social-icons">
            <a href="#" aria-label="Facebook" className="social-icon">📘</a>
            <a href="#" aria-label="Twitter" className="social-icon">🐦</a>
            <a href="#" aria-label="Instagram" className="social-icon">📸</a>
            <a href="#" aria-label="LinkedIn" className="social-icon">💼</a>
          </div>
        </div>

        <div className="modern-footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Events</a></li>
            <li><a href="/dashboard">My Tickets</a></li>
            <li><a href="/login">Login</a></li>
            <li><a href="/register">Register</a></li>
          </ul>
        </div>

        <div className="modern-footer-section">
          <h4>Support</h4>
          <ul>
            <li><a href="#">Help Center</a></li>
            <li><a href="#">Terms & Conditions</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>

        <div className="modern-footer-section">
          <h4>Newsletter</h4>
          <p>Subscribe to get updates on upcoming events</p>
          <div className="newsletter-form">
            <input type="email" placeholder="Your email address" />
            <button>Subscribe</button>
          </div>
        </div>
      </div>

      <div className="modern-footer-bottom">
        <p>© {new Date().getFullYear()} Evento. All rights reserved.</p>
      </div>
    </footer>
  );
}