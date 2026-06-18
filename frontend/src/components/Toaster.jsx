import Alert from "./Alert.jsx";

// Fixed top-right stack that holds the page's error/success toasts.
export default function Toaster({ error, success, onClearError, onClearSuccess }) {
  return (
    <div className="toast-stack">
      <Alert type="error" message={error} onClose={onClearError} />
      <Alert type="success" message={success} onClose={onClearSuccess} />
    </div>
  );
}
