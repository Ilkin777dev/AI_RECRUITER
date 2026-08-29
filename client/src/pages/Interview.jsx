import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';

function Interview() {
    const location = useLocation();

    const interview = location.state?.interview;
    const firstQuestion = location.state?.question;

    const [currentQuestion, setCurrentQuestion] = useState(firstQuestion);
    const [answer, setAnswer] = useState('');
    const [fullscreenWarning, setFullscreenWarning] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                setFullscreenWarning(true);
            } else {
                setFullscreenWarning(false);
            }
        };

        document.addEventListener(
            'fullscreenchange',
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange
            );
        };
    }, []);

    const returnToFullscreen = async () => {
        try {
            await document.documentElement.requestFullscreen();
            setFullscreenWarning(false);
        } catch (error) {
            console.error('Fullscreen failed:', error);
        }
    };

    const handleSubmitAnswer = async (e) => {
        e.preventDefault();

        if (!answer.trim()) {
            setError('Please enter your answer.');
            return;
        }

        try {
            setError('');

            const response = await api.post(
                `/api/questions/${currentQuestion.id}/answer`,
                {
                    answer,
                }
            );

            if (response.data.interview_completed) {
                setIsCompleted(true);
                setCurrentQuestion(null);
                setAnswer('');

                if (document.fullscreenElement) {
                    await document.exitFullscreen();
                }

                return;
            }

            setCurrentQuestion(response.data.next_question);
            setAnswer('');
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to submit answer.'
            );
        }
    };

    const handleFinishInterview = async () => {
        if (!interview) {
            setError('Interview data not found.');
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to finish the interview?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');

            const response = await api.post(
                `/api/interviews/${interview.id}/finish`
            );

            console.log(
                'FINISH RESPONSE:',
                response.data
            );

            setIsCompleted(true);
            setCurrentQuestion(null);
            setAnswer('');

            if (document.fullscreenElement) {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error(
                'FINISH ERROR:',
                error
            );

            setError(
                error.response?.data?.message ||
                'Failed to finish interview.'
            );
        }
    };

    if (isCompleted) {
        return (
            <div>
                <h1>Interview completed</h1>

                <p>
                    Thank you. Your answers have been submitted.
                </p>
            </div>
        );
    }

    return (
        <div>
            <h1>AI Interview</h1>

            {fullscreenWarning && (
                <div>
                    <p>
                        You exited fullscreen mode.
                    </p>

                    <button
                        type="button"
                        onClick={returnToFullscreen}
                    >
                        Return to interview
                    </button>
                </div>
            )}

            {error && (
                <p>
                    {error}
                </p>
            )}

            {interview && (
                <p>
                    Interview ID: {interview.id}
                </p>
            )}

            {currentQuestion && (
                <div>
                    <h2>
                        Question {currentQuestion.order} / 10
                    </h2>

                    <p>
                        {currentQuestion.question}
                    </p>

                    <form onSubmit={handleSubmitAnswer}>
                        <textarea
                            value={answer}
                            onChange={(e) => {
                                setAnswer(e.target.value);
                            }}
                            placeholder="Enter your answer..."
                            rows="6"
                        />

                        <br />

                        <button type="submit">
                            Submit Answer
                        </button>
                    </form>
                </div>
            )}

            <br />

            <button
                type="button"
                onClick={handleFinishInterview}
            >
                Finish Interview
            </button>
        </div>
    );
}

export default Interview;