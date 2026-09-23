import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../api/axios";
import { getWalletData } from "../../api/solana";
import { generateQuiz, evaluateOpenAnswers } from "../../api/groq";
import Logo from "../../assets/Logo.svg";

import InterviewModal from "../../components/InterviewModal/InterviewModal";
import InterviewProgressLabel from "../../components/InterviewProgressLabel/InterviewProgressLabel";
import InterviewQuestionCard from "../../components/InterviewQuestionCard/InterviewQuestionCard";
import InterviewNavigationCard from "../../components/InterviewNavigationCard/InterviewNavigationCard";

import InterviewSuccess from "../InterviewSuccess/InterviewSuccess";

import "./Interview.css";

const INTERVIEW_DURATION = 30 * 60;

const TOTAL_QUESTIONS = 10;

const STORAGE_KEYS = {
  questions: "interview_questions",
  position: "interview_position",
  answers: "interview_answers",
  endTime: "interview_end_time",
  startTime: "interview_start_time",
  initializing: "interview_initializing",
};

function validateQuestions(questionList) {
  if (!Array.isArray(questionList)) {
    return false;
  }

  if (questionList.length !== TOTAL_QUESTIONS) {
    return false;
  }

  const ids = new Set();

  const difficultyCount = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  const typeCount = {
    multiple_choice: 0,
    open: 0,
  };

  for (const question of questionList) {
    if (
      !question ||
      typeof question !== "object" ||
      !question.id ||
      !question.question ||
      !question.type ||
      !question.difficulty
    ) {
      return false;
    }

    if (ids.has(question.id)) {
      return false;
    }

    ids.add(question.id);

    if (!["easy", "medium", "hard"].includes(question.difficulty)) {
      return false;
    }

    if (!["multiple_choice", "open"].includes(question.type)) {
      return false;
    }

    difficultyCount[question.difficulty] += 1;
    typeCount[question.type] += 1;

    if (question.type === "multiple_choice") {
      if (!Array.isArray(question.options)) {
        return false;
      }

      if (question.options.length !== 4) {
        return false;
      }

      const optionIds = question.options.map((option) => option?.id);

      if (!["A", "B", "C", "D"].every((id) => optionIds.includes(id))) {
        return false;
      }

      if (
        question.options.some(
          (option) =>
            !option || typeof option.text !== "string" || !option.text.trim(),
        )
      ) {
        return false;
      }

      if (!["A", "B", "C", "D"].includes(question.correctAnswer)) {
        return false;
      }
    }

    if (question.type === "open") {
      if (!Array.isArray(question.options)) {
        return false;
      }

      if (
        typeof question.correctAnswer !== "string" ||
        !question.correctAnswer.trim()
      ) {
        return false;
      }
    }
  }

  return (
    difficultyCount.easy === 4 &&
    difficultyCount.medium === 4 &&
    difficultyCount.hard === 2 &&
    typeCount.multiple_choice === 8 &&
    typeCount.open === 2
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

function Interview() {
  const navigate = useNavigate();

  const [position, setPosition] = useState("");

  const [questions, setQuestions] = useState([]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [answers, setAnswers] = useState({});

  const [score, setScore] = useState(null);

  const [finished, setFinished] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [timeLeft, setTimeLeft] = useState(INTERVIEW_DURATION);

  /*
   * NEW:
   * Controls the confirmation modal.
   */
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const finishingRef = useRef(false);

  const clearInterviewStorage = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEYS.questions);
    sessionStorage.removeItem(STORAGE_KEYS.position);
    sessionStorage.removeItem(STORAGE_KEYS.answers);
    sessionStorage.removeItem(STORAGE_KEYS.endTime);
    sessionStorage.removeItem(STORAGE_KEYS.startTime);
    sessionStorage.removeItem(STORAGE_KEYS.initializing);
  }, []);

  const initializeTimer = useCallback(() => {
    const existingEndTime = sessionStorage.getItem(STORAGE_KEYS.endTime);

    const existingStartTime = sessionStorage.getItem(STORAGE_KEYS.startTime);

    if (existingEndTime) {
      const remaining = Math.ceil(
        (Number(existingEndTime) - Date.now()) / 1000,
      );

      if (remaining > 0) {
        setTimeLeft(remaining);

        // If an older interview doesn't have
        // startTime, reconstruct it from endTime.
        if (!existingStartTime) {
          const calculatedStartTime =
            Number(existingEndTime) - INTERVIEW_DURATION * 1000;

          sessionStorage.setItem(
            STORAGE_KEYS.startTime,
            String(calculatedStartTime),
          );
        }

        return;
      }

      sessionStorage.removeItem(STORAGE_KEYS.endTime);

      sessionStorage.removeItem(STORAGE_KEYS.startTime);
    }

    const startTime = Date.now();

    const endTime = startTime + INTERVIEW_DURATION * 1000;

    sessionStorage.setItem(STORAGE_KEYS.startTime, String(startTime));

    sessionStorage.setItem(STORAGE_KEYS.endTime, String(endTime));

    setTimeLeft(INTERVIEW_DURATION);
  }, []);

  const calculateScore = useCallback(async () => {
    let correctMultipleChoice = 0;
    let correctOpen = 0;

    const multipleChoiceResults = [];
    const openQuestions = [];

    // ==========================================
    // 1. CHECK MULTIPLE-CHOICE QUESTIONS
    // ==========================================

    questions.forEach((question) => {
      if (question.type !== "multiple_choice") {
        return;
      }

      const userAnswer = answers[question.id];

      const isCorrect = userAnswer === question.correctAnswer;

      if (isCorrect) {
        correctMultipleChoice += 1;
      }

      multipleChoiceResults.push({
        questionId: question.id,
        userAnswer: userAnswer || "",
        correctAnswer: question.correctAnswer,
        correct: isCorrect,
      });
    });

    // ==========================================
    // 2. PREPARE OPEN QUESTIONS FOR AI
    // ==========================================

    questions.forEach((question) => {
      if (question.type !== "open") {
        return;
      }

      openQuestions.push(question);
    });

    let openResults = [];

    // ==========================================
    // 3. EVALUATE OPEN QUESTIONS WITH GROQ
    // ==========================================

    if (openQuestions.length > 0) {
      try {
        const evaluation = await evaluateOpenAnswers({
          questions: openQuestions,
          answers,
        });

        openResults = evaluation?.results || [];

        openResults.forEach((result) => {
          // 8/10 or higher = correct
          if (result.score >= 8) {
            correctOpen += 1;
          }
        });
      } catch (error) {
        console.error("Open question evaluation error:", error);
      }
    }

    // ==========================================
    // 4. FINAL SCORE
    // ==========================================

    const totalCorrect = correctMultipleChoice + correctOpen;

    // ==========================================
    // 5. CONSOLE LOG
    // ==========================================
    /*
    console.log("========== INTERVIEW ANSWERS ==========");

    console.log(`Multiple-choice correct: ${correctMultipleChoice} / 8`);

    console.log(`Open questions correct: ${correctOpen} / 2`);

    console.log(`TOTAL CORRECT: ${totalCorrect} / 10`);

    console.log(`TOTAL WRONG: ${10 - totalCorrect} / 10`);

    console.log("Multiple-choice details:", multipleChoiceResults);

    console.log("Open question evaluation:", openResults);

    console.log("======================================");
   */
    return totalCorrect;
  }, [answers, questions]);

  const finishInterview = useCallback(async () => {
    if (finishingRef.current || finished) {
      return;
    }

    finishingRef.current = true;

    try {
      // ==========================================
      // CALCULATE FINAL SCORE
      // ==========================================

      const finalScore = await calculateScore();

      const totalQuestions = questions.length;
      const totalWrong = totalQuestions - finalScore;

      // ==========================================
      // CALCULATE TIME SPENT
      // ==========================================

      const savedStartTime = sessionStorage.getItem(STORAGE_KEYS.startTime);

      const startTime = Number(savedStartTime);

      const now = Date.now();

      let elapsedSeconds;

      if (startTime && Number.isFinite(startTime)) {
        elapsedSeconds = Math.floor((now - startTime) / 1000);
      } else {
        // Fallback if start time doesn't exist
        elapsedSeconds = INTERVIEW_DURATION - timeLeft;
      }

      // Prevent negative values
      elapsedSeconds = Math.max(0, elapsedSeconds);

      const elapsedMinutes = Math.floor(elapsedSeconds / 60);
      const remainingSeconds = elapsedSeconds % 60;

      const formattedElapsedTime = `${String(elapsedMinutes).padStart(
        2,
        "0",
      )}:${String(remainingSeconds).padStart(2, "0")}`;

      // ==========================================
      // FINISH DATE/TIME
      // ==========================================

      const finishedAt = new Date();

      // ==========================================
      // FINAL RESULT DATA
      // ==========================================

      const resultData = {
        total_questions: totalQuestions,

        total_correct: finalScore,

        total_wrong: totalWrong,

        score: finalScore,

        time_spent_seconds: elapsedSeconds,

        time_spent: formattedElapsedTime,

        started_at:
          startTime && Number.isFinite(startTime)
            ? new Date(startTime).toISOString()
            : null,

        finished_at: finishedAt.toISOString(),

        answers: answers,
      };

      // ==========================================
      // CONSOLE RESULT
      // ==========================================

      console.log("");
      console.log("========================================");
      console.log("          INTERVIEW FINISHED");
      console.log("========================================");

      console.log(`Correct answers: ${finalScore} / ${totalQuestions}`);

      console.log(`Wrong answers: ${totalWrong} / ${totalQuestions}`);

      console.log(`Time spent: ${formattedElapsedTime}`);

      console.log("Started at:", resultData.started_at);

      console.log("Finished at:", finishedAt.toLocaleString());

      console.log("Finished timestamp:", finishedAt.toISOString());

      console.log("FINAL RESULT DATA:", resultData);

      console.log("========================================");
      console.log("");

      // ==========================================
      // SEND RESULT TO BACKEND
      // ==========================================

      /*
    try {
      const response = await api.post(
        "/api/interviews/result",
        resultData
      );

      console.log(
        "INTERVIEW RESULT SAVED:",
        response.data
      );
    } catch (error) {
      console.error(
        "INTERVIEW RESULT API ERROR:",
        error.response?.data || error.message
      );
    }
    */

      setScore(finalScore);

      setFinished(true);

      sessionStorage.removeItem(STORAGE_KEYS.endTime);

      sessionStorage.removeItem(STORAGE_KEYS.startTime);

      sessionStorage.removeItem(STORAGE_KEYS.initializing);

      setShowSubmitModal(false);
    } catch (error) {
      console.error("Interview finish error:", error);
    } finally {
      finishingRef.current = false;
    }
  }, [calculateScore, finished, questions.length, timeLeft, answers]);

  /*
   * NEW:
   * Clicking "Bitir" no longer finishes immediately.
   * It opens the confirmation modal.
   */
  const handleFinishRequest = useCallback(() => {
    if (finishingRef.current || finished) {
      return;
    }

    setShowSubmitModal(true);
  }, [finished]);

  useEffect(() => {
    let cancelled = false;

    async function initializeInterview() {
      try {
        setLoading(true);

        setError("");

        /*
         * IMPORTANT:
         * First check sessionStorage.
         *
         * This makes refresh very fast and prevents
         * generating a new AI test every time.
         */

        const cachedQuestions = sessionStorage.getItem(STORAGE_KEYS.questions);

        const cachedPosition = sessionStorage.getItem(STORAGE_KEYS.position);

        const cachedAnswers = sessionStorage.getItem(STORAGE_KEYS.answers);

        const cachedEndTime = sessionStorage.getItem(STORAGE_KEYS.endTime);

        if (cachedQuestions && cachedPosition && cachedEndTime) {
          try {
            const parsedQuestions = JSON.parse(cachedQuestions);

            if (
              validateQuestions(parsedQuestions) &&
              Date.now() < Number(cachedEndTime)
            ) {
              const parsedAnswers = cachedAnswers
                ? JSON.parse(cachedAnswers)
                : {};

              if (!cancelled) {
                setQuestions(parsedQuestions);

                setCurrentQuestionIndex(
                  Math.min(
                    Math.max(Number(cachedPosition) || 0, 0),
                    parsedQuestions.length - 1,
                  ),
                );

                setAnswers(parsedAnswers);

                const savedPosition = sessionStorage.getItem(
                  STORAGE_KEYS.position,
                );

                if (savedPosition === null) {
                  sessionStorage.setItem(STORAGE_KEYS.position, "0");
                }

                initializeTimer();

                setLoading(false);
              }

              return;
            }
          } catch (cacheError) {
            console.error("Cached interview oxunmadı:", cacheError);

            clearInterviewStorage();
          }
        }

        /*
         * Get current user only when we actually need
         * to generate a NEW interview.
         */

        const userResponse = await api.get("/api/me");

        if (cancelled) {
          return;
        }

        const user = userResponse?.data?.user || userResponse?.data || {};

        const candidateProfile = user?.candidate_profile;

        const userPosition = candidateProfile?.position?.name;

        if (!userPosition) {
          throw new Error("Namizədin vəzifəsi tapılmadı.");
        }

        setPosition(userPosition);

        /*
         * Prevent duplicate generation.
         *
         * React StrictMode can execute effects twice
         * in development.
         */

        const existingLock = sessionStorage.getItem(STORAGE_KEYS.initializing);

        if (existingLock) {
          const lockAge = Date.now() - Number(existingLock);

          if (lockAge < 30000) {
            const startedWaiting = Date.now();

            while (!cancelled && Date.now() - startedWaiting < 30000) {
              await new Promise((resolve) => setTimeout(resolve, 500));

              const generatedQuestions = sessionStorage.getItem(
                STORAGE_KEYS.questions,
              );

              const generatedEndTime = sessionStorage.getItem(
                STORAGE_KEYS.endTime,
              );

              if (generatedQuestions && generatedEndTime) {
                try {
                  const parsed = JSON.parse(generatedQuestions);

                  if (
                    validateQuestions(parsed) &&
                    Date.now() < Number(generatedEndTime)
                  ) {
                    const savedAnswers = sessionStorage.getItem(
                      STORAGE_KEYS.answers,
                    );

                    if (!cancelled) {
                      setQuestions(parsed);

                      setAnswers(savedAnswers ? JSON.parse(savedAnswers) : {});

                      setCurrentQuestionIndex(
                        Number(sessionStorage.getItem(STORAGE_KEYS.position)) ||
                          0,
                      );

                      initializeTimer();

                      setLoading(false);
                    }

                    return;
                  }
                } catch {
                  // Keep waiting.
                }
              }
            }

            if (cancelled) {
              return;
            }

            sessionStorage.removeItem(STORAGE_KEYS.initializing);
          } else {
            sessionStorage.removeItem(STORAGE_KEYS.initializing);
          }
        }

        sessionStorage.setItem(STORAGE_KEYS.initializing, String(Date.now()));

        /*
         * Get Solana data.
         *
         * Failure here should NOT prevent the
         * interview from loading.
         */

        let solanaData = null;

        const walletAddress = import.meta.env.VITE_SOLANA_TEST_WALLET;

        if (walletAddress) {
          try {
            solanaData = await getWalletData(walletAddress);
          } catch (solanaError) {
            console.warn("Solana məlumatı alınmadı:", solanaError);

            solanaData = null;
          }
        }

        if (cancelled) {
          return;
        }

        /*
         * Generate exactly one quiz.
         */

        const quiz = await generateQuiz({
          position: userPosition,
          solanaData,
        });

        if (cancelled) {
          return;
        }

        /*
         * generateQuiz may return either:
         *
         * 1. array
         * 2. { questions: [...] }
         */

        const generatedQuestions = Array.isArray(quiz) ? quiz : quiz?.questions;

        if (!validateQuestions(generatedQuestions)) {
          console.error("Invalid AI questions:", generatedQuestions);

          throw new Error("AI 10 sualı düzgün formatda qaytarmadı.");
        }

        /*
         * Save EVERYTHING before updating UI.
         */

        sessionStorage.setItem(
          STORAGE_KEYS.questions,
          JSON.stringify(generatedQuestions),
        );

        sessionStorage.setItem(STORAGE_KEYS.position, "0");

        sessionStorage.setItem(STORAGE_KEYS.answers, JSON.stringify({}));

        const endTime = Date.now() + INTERVIEW_DURATION * 1000;

        sessionStorage.setItem(STORAGE_KEYS.endTime, String(endTime));

        if (!cancelled) {
          setQuestions(generatedQuestions);

          setCurrentQuestionIndex(0);

          setAnswers({});

          setTimeLeft(INTERVIEW_DURATION);

          setLoading(false);
        }
      } catch (initializationError) {
        if (cancelled) {
          return;
        }

        console.error("Interview initialization error:", initializationError);

        const message =
          initializationError?.message || "Müsahibəni başlatmaq mümkün olmadı.";

        setError(message);

        setLoading(false);
      } finally {
        sessionStorage.removeItem(STORAGE_KEYS.initializing);
      }
    }

    initializeInterview();

    return () => {
      cancelled = true;
    };
  }, [clearInterviewStorage, initializeTimer]);

  /*
   * TIMER
   */

  useEffect(() => {
    if (loading || finished || questions.length === 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      const savedEndTime = sessionStorage.getItem(STORAGE_KEYS.endTime);

      if (!savedEndTime) {
        clearInterval(timer);

        return;
      }

      const remaining = Math.max(
        0,
        Math.ceil((Number(savedEndTime) - Date.now()) / 1000),
      );

      setTimeLeft(remaining);

      /*
       * If timer expires, finish directly.
       * Confirmation modal is only for manual "Bitir".
       */

      if (remaining === 0 && !finishingRef.current && !finished) {
        clearInterval(timer);

        finishInterview();
      }
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [loading, finished, questions.length, finishInterview]);

  /*
   * AUTO FINISH
   */

  useEffect(() => {
    if (timeLeft === 0 && !finished && !loading && questions.length > 0) {
      finishInterview();
    }
  }, [timeLeft, finished, loading, questions.length, finishInterview]);

  function handleAnswer(questionId, answer) {
    setAnswers((previous) => {
      const updated = {
        ...previous,
        [questionId]: answer,
      };

      sessionStorage.setItem(STORAGE_KEYS.answers, JSON.stringify(updated));

      return updated;
    });
  }

  function handleNext() {
    let nextIndex = currentQuestionIndex + 1;

    while (nextIndex < questions.length) {
      const answer = answers[questions[nextIndex].id];

      const isAnswered =
        answer !== undefined && answer !== null && String(answer).trim() !== "";

      if (!isAnswered) {
        setCurrentQuestionIndex(nextIndex);
        sessionStorage.setItem(STORAGE_KEYS.position, String(nextIndex));
        return;
      }

      nextIndex += 1;
    }
  }

  function handleQuestionSelect(questionIndex) {
    if (questionIndex < 0 || questionIndex >= questions.length) {
      return;
    }

    setCurrentQuestionIndex(questionIndex);

    sessionStorage.setItem(STORAGE_KEYS.position, String(questionIndex));
  }

  function getDifficultyLabel(difficulty) {
    switch (difficulty) {
      case "easy":
        return "Asan";

      case "medium":
        return "Orta";

      case "hard":
        return "Çətin";

      default:
        return "Asan";
    }
  }

  const minutes = Math.floor(timeLeft / 60);

  const seconds = timeLeft % 60;

  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    seconds,
  ).padStart(2, "0")}`;

  /*
   * LOADING
   */

  if (loading) {
    return (
      <div className="interview-page interview-page--state">
        <div className="interview-state-card">
          <div className="interview-loading-row">
            <div className="interview-spinner" />

            <div>
              <h1 className="interview-state-title">Müsahibə hazırlanır...</h1>

              <p className="interview-state-text">
                Suallarınız hazırlanır. Zəhmət olmasa gözləyin.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /*
   * ERROR
   */

  if (error) {
    return (
      <div className="interview-page interview-page--state">
        <div className="interview-state-card">
          <h1 className="interview-state-title">Müsahibə xətası</h1>

          <p className="interview-state-text interview-error-text">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="interview-button interview-button--primary interview-state-button"
          >
            Yenidən cəhd et
          </button>
        </div>
      </div>
    );
  }

  /*
   * FINISHED
   */
  if (finished) {
    return <InterviewSuccess />;
  }

  const question = questions[currentQuestionIndex];

  if (!question) {
    return null;
  }

  const selectedAnswer = answers[question.id] || "";

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const hasUnansweredQuestionAfterCurrent = questions
    .slice(currentQuestionIndex + 1)
    .some((question) => {
      const answer = answers[question.id];

      return (
        answer === undefined || answer === null || String(answer).trim() === ""
      );
    });

  return (
    <div className="interview-page">
      <header className="interview-header">
        <div className="interview-user">
          <img className="interview-logo" src={Logo} alt="Logo" />

          <span className="interview-user-name">UserUser</span>
        </div>

        <div
          className={`interview-timer ${
            timeLeft <= 60 ? "interview-timer--danger" : ""
          }`}
          aria-label="Qalan vaxt"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="8.5"
              stroke="currentColor"
              strokeWidth="1.8"
            />

            <path
              d="M12 7.5V12L15 14"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <span>{formattedTime}</span>
        </div>
      </header>

      <main className="interview-content">
        <div className="left-column">
          <div className="interview-progress-card">
            <InterviewProgressLabel
              currentQuestionIndex={currentQuestionIndex}
              totalQuestions={questions.length}
              progress={progress}
            />

            <div className="interview-progress-track" aria-hidden="true">
              <div
                className="interview-progress-fill"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          </div>

          <InterviewQuestionCard
            question={question}
            selectedAnswer={selectedAnswer}
            onAnswer={handleAnswer}
            getDifficultyLabel={getDifficultyLabel}
          />
          {hasUnansweredQuestionAfterCurrent && (
            <button
              type="button"
              className="interview-button interview-button--primary interview-next-button"
              onClick={handleNext}
            >
              Sonraki
            </button>
          )}
        </div>
        <div className="right-column">
          <InterviewNavigationCard
            questions={questions}
            currentQuestionIndex={currentQuestionIndex}
            answers={answers}
            onQuestionSelect={handleQuestionSelect}
            onFinish={handleFinishRequest}
          />{" "}
        </div>
      </main>

      <InterviewModal
        isOpen={showSubmitModal}
        onCancel={() => setShowSubmitModal(false)}
        onConfirm={() => {
          setShowSubmitModal(false);
          finishInterview();
        }}
      />
    </div>
  );
}

export default Interview;
