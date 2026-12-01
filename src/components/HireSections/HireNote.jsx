import "./HireNote.css";

/* the little joke line at the very top of the page. Change the text here. */
export default function HireNote({ text = "You must be super interested in me to get to this page." }) {
  return (
    <p className="hnote" role="note">
      <span className="hnote__star" aria-hidden="true">✦</span> {text}
    </p>
  );
}
