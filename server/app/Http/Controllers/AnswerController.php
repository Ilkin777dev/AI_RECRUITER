<?php

namespace App\Http\Controllers;

use App\Models\Answer;
use App\Models\Question;
use App\Services\InterviewAIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnswerController extends Controller
{
    public function __construct(
        private InterviewAIService $interviewAIService
    ) {
    }

    public function store(
        Request $request,
        Question $question
    ): JsonResponse {
        $validatedData = $request->validate([
            'answer' => ['required', 'string'],
        ]);

        $user = $request->user();

        $candidateProfile = $user->candidateProfile;

        if (!$candidateProfile) {
            return response()->json([
                'message' => 'Candidate profile not found.',
            ], 404);
        }

        $interview = $question->interview;

        if (
            $interview->candidate_profile_id
            !== $candidateProfile->id
        ) {
            return response()->json([
                'message' => 'You cannot answer this question.',
            ], 403);
        }

        if ($interview->status !== 'in_progress') {
            return response()->json([
                'message' => 'This interview is not active.',
            ], 409);
        }

        if ($question->answer) {
            return response()->json([
                'message' => 'This question has already been answered.',
            ], 409);
        }

        $answer = Answer::create([
            'question_id' => $question->id,
            'answer' => $validatedData['answer'],
        ]);

        /*
         * AI evaluates the answer.
         * Candidate does not receive score or feedback.
         */
        $evaluation = $this->interviewAIService
            ->evaluateAnswer(
                $interview,
                $answer
            );

        $answer->update([
            'score' => $evaluation['score'],
            'ai_feedback' => $evaluation['feedback'],
        ]);

        $nextOrder = $question->order + 1;

        /*
         * If question 10 has been answered,
         * complete the interview.
         */
        if ($nextOrder > 10) {
            $score = $this->interviewAIService
                ->calculateFinalScore($interview);

            $result = $this->interviewAIService
                ->getResult($score);

            $summary = $this->interviewAIService
                ->generateFinalSummary($interview);

            $interview->update([
                'status' => 'completed',
                'finished_at' => now(),
                'score' => $score,
                'result' => $result,
                'ai_summary' => $summary,
            ]);

            return response()->json([
                'message' => 'Interview completed successfully!',
                'interview_completed' => true,
            ]);
        }

        /*
         * Generate next AI question.
         */
        $nextQuestionText = $this->interviewAIService
            ->generateNextQuestion(
                $interview,
                $answer,
                $nextOrder
            );

        $nextQuestion = Question::create([
            'interview_id' => $interview->id,
            'question' => $nextQuestionText,
            'order' => $nextOrder,
            'source' => 'ai',
        ]);

        return response()->json([
            'message' => 'Answer submitted successfully!',
            'next_question' => $nextQuestion,
            'interview_completed' => false,
        ], 201);
    }
}