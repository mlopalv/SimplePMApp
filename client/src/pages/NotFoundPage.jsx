import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="card empty">
      <h1>Page not found</h1>
      <p><Link to="/projects">Go to Projects</Link></p>
    </section>
  );
}
