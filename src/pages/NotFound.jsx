import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState, Logo } from '../components/UI';

export default function NotFound() {
  const { currentUser, isAdmin } = useApp();
  useEffect(() => {
    document.title = 'Page not found · AutoCare Hub';
  }, []);
  const home = currentUser ? (isAdmin ? '/admin' : '/dashboard') : '/';
  return (
    <main id="main-content" className="notfound">
      <Logo />
      <EmptyState
        icon={MapPin}
        title="We couldn’t find that page"
        message="The link may be broken or the page may have moved."
        action={<Link to={home} className="btn btn-primary">Go to {currentUser ? 'your dashboard' : 'the home page'}</Link>}
      />
    </main>
  );
}
