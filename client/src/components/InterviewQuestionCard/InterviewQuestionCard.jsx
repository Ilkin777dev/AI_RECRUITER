import "../InterviewQuestionCard/InterviewQuestionCard.css";

function InterviewQuestionCard({
  question,
  selectedAnswer,
  onAnswer,
  getDifficultyLabel,
}) {
  return (
    <section className="interview-question-card">
      <div
        className={`interview-difficulty interview-difficulty--${question.difficulty}`}
      >
        {getDifficultyLabel(question.difficulty)}
      </div>

      <h1 className="interview-question-title">{question.question}</h1>

      {question.type === "multiple_choice" ? (
        <div className="interview-options">
          {question.options.map((option) => {
            const selected = selectedAnswer === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onAnswer(question.id, option.id)}
                className={`interview-option ${
                  selected ? "interview-option--selected" : ""
                }`}
                aria-pressed={selected}
              >
                <span
                  className={`interview-option-letter ${
                    selected ? "interview-option-letter--selected" : ""
                  }`}
                >
                  {selected ? (
                    <svg
                      className="interview-option-check"
                      xmlns="http://www.w3.org/2000/svg"
                      width="13"
                      height="9"
                      viewBox="0 0 13 9"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M11.4167 0.75L4.08333 8.08333L0.75 4.75"
                        stroke="#FFFEFF"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    option.id
                  )}
                </span>

                <span className="interview-option-text">{option.text}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="interview-open-answer">
          <textarea
            value={selectedAnswer}
            onChange={(event) => onAnswer(question.id, event.target.value)}
            placeholder="Cavabınızı daxil edin..."
            className="interview-textarea"
          />
        </div>
      )}
    </section>
  );
}

export default InterviewQuestionCard;
