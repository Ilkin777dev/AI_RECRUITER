import "../InterviewNavigationCard/InterviewNavigationCard.css";

function InterviewNavigationCard({
  questions,
  currentQuestionIndex,
  answers,
  onQuestionSelect,
  onFinish,
}) {
  const answeredCount = questions.filter((question) => {
    const answer = answers[question.id];

    return (
      answer !== undefined && answer !== null && String(answer).trim() !== ""
    );
  }).length;

  const unansweredCount = questions.length - answeredCount;
  const allQuestionsAnswered = answeredCount === questions.length;

  return (
    <aside className="interview-navigation-card">
      <h2 className="interview-navigation-title">Sual naviqasiyası</h2>

      <div className="interview-question-numbers">
        {questions.map((question, index) => {
          const isCurrent = index === currentQuestionIndex;
          const answer = answers[question.id];

          const isAnswered =
            answer !== undefined &&
            answer !== null &&
            String(answer).trim() !== "";

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onQuestionSelect(index)}
              disabled={isAnswered}
              className={`interview-question-number ${
                isCurrent ? "interview-question-number--current" : ""
              } ${isAnswered ? "interview-question-number--answered" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={`Sual ${index + 1}${
                isAnswered ? ", cavablandırılıb" : ", cavablandırılmayıb"
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="interview-question-statuses">
        <div className="interview-question-status">
          <span
            className="interview-status-box interview-status-box--current"
            aria-hidden="true"
          />
          <span>Hazırki</span>
        </div>

        <div className="interview-question-status">
          <span
            className="interview-status-box interview-status-box--answered"
            aria-hidden="true"
          />
          <span>Cavablandırılmış ({answeredCount})</span>
        </div>

        <div className="interview-question-status">
          <span
            className="interview-status-box interview-status-box--unanswered"
            aria-hidden="true"
          />
          <span>Cavablandırılmamış ({unansweredCount})</span>
        </div>
      </div>

      <button
        type="button"
        className="interview-finish-button"
        onClick={onFinish}
        disabled={!allQuestionsAnswered}
      >
        İmtahanı tamamla
      </button>
    </aside>
  );
}

export default InterviewNavigationCard;
