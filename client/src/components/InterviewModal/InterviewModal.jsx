import "../InterviewModal/InterviewModal.css";

function InterviewModal({ isOpen, onCancel, onConfirm }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="interview-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="interview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-modal-title"
      >
        <div className="interview-modal-content">
          <h2 id="interview-modal-title" className="interview-modal-title">
            İmtahan cavablarını göndərmək
            <br />
            istəyirsiniz?
          </h2>

          <p className="interview-modal-description">
            Göndərdikdən sonra cavablarınızı dəyişə
            <br />
            bilməyəcəksiniz. Davam etmək istədiyinizə əmin olun.
          </p>

          <div className="interview-modal-actions">
            <button
              type="button"
              className="interview-modal-button interview-modal-button--cancel"
              onClick={onCancel}
            >
              Ləğv Et
            </button>

            <button
              type="button"
              className="interview-modal-button interview-modal-button--confirm"
              onClick={onConfirm}
            >
              Göndər
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InterviewModal;
