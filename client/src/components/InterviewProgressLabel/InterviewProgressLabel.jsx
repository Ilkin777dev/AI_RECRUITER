import "../InterviewProgressLabel/InterviewProgressLabel.css";
function InterviewProgressLabel({
  currentQuestionIndex,
  totalQuestions,
  progress,
}) {
  return (
    <div className="interview-progress-label">
      <span>
        Sual {currentQuestionIndex + 1}/{totalQuestions}
      </span>

      {/*<span>{Math.round(progress)}%</span>*/}
    </div>
  );
}

export default InterviewProgressLabel;
