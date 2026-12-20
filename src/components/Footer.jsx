import { Link } from 'react-router-dom';
import { Logo } from './UI';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p className="footer-text">
            A vehicle maintenance and service management prototype developed by Team AutoSync for the
            Human-Computer Interaction &amp; Computer Graphics course.
          </p>
        </div>
        <div>
          <h2 className="footer-heading">Product</h2>
          <ul className="footer-links">
            <li><a href="/#features">Features</a></li>
            <li><Link to="/login">Log in</Link></li>
            <li><Link to="/signup">Create account</Link></li>
            <li><Link to="/design">Design process</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-heading">Academic project</h2>
          <ul className="footer-links footer-plain">
            <li>Institute of Space Technology, Islamabad</li>
            <li>Department of Computing · CS-05-A</li>
            <li>5th Semester · Team AutoSync</li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>Frontend prototype. All people, workshops, ratings and records shown are fictional sample data.</p>
      </div>
    </footer>
  );
}
