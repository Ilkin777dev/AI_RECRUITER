<?php

namespace App\Http\Controllers;

use App\Models\Interview;
use App\Models\Question;
use App\Services\InterviewAIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InterviewController extends Controller
{
    public function __construct(
        private InterviewAIService $interviewAIService
    ) {
    }

    public function start(Request $request): JsonResponse
    {
        $user = $request->user();

        $candidateProfile = $user->candidateProfile;

        if (!$candidateProfile) {
            return response()->json([
                'message' => 'Candidate profile not found.',
            ], 404);
        }

        $existingInterview = Interview::where(
            'candidate_profile_id',
            $candidateProfile->id
        )
            ->where('status', 'in_progress')
            ->first();

        if ($existingInterview) {
            return response()->json([
                'message' => 'You already have an interview in progress.',
                'interview' => $existingInterview,
            ], 409);
        }

        $interview = Interview::create([
            'candidate_profile_id' => $candidateProfile->id,
            'position_id' => $candidateProfile->position_id,
            'status' => 'in_progress',
            'started_at' => now(),
        ]);

        $questionText = $this->interviewAIService
            ->generateFirstQuestion($interview);

        $question = Question::create([
            'interview_id' => $interview->id,
            'question' => $questionText,
            'order' => 1,
            'source' => 'ai',
        ]);

        return response()->json([
            'message' => 'Interview started successfully!',
            'interview' => $interview,
            'question' => $question,
        ], 201);
    }

    public function finish(Request $request, Interview $interview): JsonResponse
    {
        $candidateProfile = $request->user()->candidateProfile;

        if (!$candidateProfile) {
            return response()->json([
                'message' => 'Candidate profile not found.',
            ], 404);
        }

        if ($interview->candidate_profile_id !== $candidateProfile->id) {
            return response()->json([
                'message' => 'You cannot finish this interview.',
            ], 403);
        }

        if ($interview->status === 'completed') {
            return response()->json([
                'message' => 'Interview is already completed.',
            ], 409);
        }

        $interview->update([
            'status' => 'completed',
            'finished_at' => now(),
        ]);

        return response()->json([
            'message' => 'Interview finished successfully!',
            'interview' => $interview,
        ]);
    }
}