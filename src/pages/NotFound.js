import { Link } from "react-router-dom";
import NotFoundDots from "../components/NotFoundSections/NotFoundDots";
import "../components/NotFoundSections/NotFound.css";

/*
  404 PAGE  (any address that does not exist)
  A big "404" made of lime dots (the 0 is a little spinning galaxy), the message, and a Go Home button.
  Edit the texts below.
*/
export default function NotFound() {
  return (
    <main className="nf">
      <NotFoundDots />
      <p className="nf__label">Page not found</p>
      <p className="nf__text">The page you’re looking for<br />cannot be found or no longer exists</p>
      <Link className="nf__btn" to="/">
        <span>Go Home</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
      </Link>
    </main>
  );
}
