import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
function NotFound() {
  return (
    <main className="notfound">
      <div className="notfound-card">
        <Helmet>
          <title>404 | Page Not Found | React Todo App</title>
          <meta
            name="description"
            content="The requested page could not be found."
          />
        </Helmet>

        <h1 className="notfound-title">404</h1>
        <p className="notfound-text">Page not found.</p>

        <Link to="/" className="back-btn">
          ← Go to Todos
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
