<?php

namespace App\Services;

use App\Ai\Agents\Interviewer;
use App\Models\Answer;
use App\Models\Interview;
use Laravel\Ai\Enums\Lab;

class InterviewAIService
{
    public function generateFirstQuestion(Interview $interview): string
    {
        $position = $interview->position;

        $response = (new Interviewer())->prompt(
            "
                Candidate position: {$position->name}

                This is question number 1 of 10.

                Difficulty: easy.

                Generate one technical interview question
                relevant to this position.

                Return only the question.
            ",
            provider: Lab::Groq,
            model: 'openai/gpt-oss-20b',
        );

        return (string) $response;
    }

    public function generateNextQuestion(
        Interview $interview,
        Answer $previousAnswer,
        int $order
    ): string {
        $position = $interview->position;

        $difficulty = $this->getDifficulty($order);

        $previousQuestion = $previousAnswer->question;

        $response = (new Interviewer())->prompt(
            "
                Candidate position:
                {$position->name}

                Current question number:
                {$order} of 10.

                Difficulty:
                {$difficulty}.

                Previous question:
                {$previousQuestion->question}

                Candidate previous answer:
                {$previousAnswer->answer}

                Generate the next technical interview question.

                Consider the candidate's previous answer
                when deciding what to ask next.

                Requirements:
                - Keep the question relevant to {$position->name}.
                - Follow the requested difficulty.
                - Do not repeat the previous question.
                - Ask only one question.
                - Do not provide an answer.
                - Return only the question.
            ",
            provider: Lab::Groq,
            model: 'openai/gpt-oss-20b',
        );

        return (string) $response;
    }

    public function evaluateAnswer(
        Interview $interview,
        Answer $answer
    ): array {
        $position = $interview->position;

        $question = $answer->question;

        $response = (new Interviewer())->prompt(
            "
                You are evaluating a candidate's
                technical interview answer.

                Candidate position:
                {$position->name}

                Question:
                {$question->question}

                Candidate answer:
                {$answer->answer}

                Evaluate the technical quality of the answer.

                Give a score from 0 to 10.

                Score meaning:

                0-2:
                Incorrect or almost no knowledge.

                3-4:
                Weak understanding.

                5-6:
                Basic or acceptable understanding.

                7-8:
                Good technical understanding.

                9:
                Very strong answer.

                10:
                Excellent and professional-level answer.

                Also provide short technical feedback
                explaining the strengths and weaknesses.

                Return ONLY valid JSON.

                Do not use Markdown.

                Use exactly this structure:

                {
                    \"score\": 0,
                    \"feedback\": \"Short technical feedback\"
                }
            ",
            provider: Lab::Groq,
            model: 'openai/gpt-oss-20b',
        );

        $data = json_decode(
            (string) $response,
            true
        );

        return [
            'score' => (int) ($data['score'] ?? 0),

            'feedback' => $data['feedback']
                ?? 'No feedback available.',
        ];
    }

    public function calculateFinalScore(Interview $interview): int
    {
        $interview->load('questions.answer');

        return (int) $interview->questions
            ->sum(function ($question) {
                return $question->answer?->score ?? 0;
            });
    }

    public function getResult(int $score): string
    {
        if ($score < 50) {
            return 'weak';
        }

        if ($score < 75) {
            return 'medium';
        }

        return 'strong';
    }

    public function generateFinalSummary(Interview $interview): string
    {
        $interview->load([
            'position',
            'candidateProfile',
            'questions.answer',
        ]);

        $candidate = $interview->candidateProfile;

        $answersText = $interview->questions
            ->map(function ($question) {
                return "
                    Question:
                    {$question->question}

                    Answer:
                    {$question->answer?->answer}

                    Score:
                    {$question->answer?->score}/10

                    AI feedback:
                    {$question->answer?->ai_feedback}
                ";
            })
            ->implode("\n");

        $response = (new Interviewer())->prompt(
            "
                You are preparing a final technical
                interview summary for a recruiter.

                Candidate:
                {$candidate->name} {$candidate->surname}

                Position:
                {$interview->position->name}

                Interview data:

                {$answersText}

                Write a concise professional summary.

                Include:
                - overall technical impression
                - strongest technical areas
                - weakest technical areas
                - topics that need improvement

                Important:
                - Use only information supported by the interview.
                - Do not invent skills or experience.
                - Do not include a numeric score.
                - Return only the summary.
            ",
            provider: Lab::Groq,
            model: 'openai/gpt-oss-20b',
        );

        return (string) $response;
    }

    private function getDifficulty(int $order): string
    {
        if ($order <= 3) {
            return 'easy';
        }

        if ($order <= 6) {
            return 'medium';
        }

        return 'hard';
    }
}