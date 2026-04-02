import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';

export default function NotFound() {
  return (
    <div style={{ 
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', 
      flexDirection: 'column', textAlign: 'center', padding: 24, position: 'relative' 
    }}>
      <ParticleBackground intensity={0.5} />
      
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 500 }}>
        <h1 style={{ 
          fontFamily: 'var(--font-mono)', fontSize: '6rem', fontWeight: 800, margin: 0,
          background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>
          404
        </h1>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: '0 0 16px' }}>
          Lost in the neural net?
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 32 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', padding: '12px 24px' }}>
          <Home size={18} />
          Return Home
        </Link>
      </div>
    </div>
  );
}
