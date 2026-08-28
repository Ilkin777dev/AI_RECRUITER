<?php

namespace App\Http\Controllers;

use App\Models\Interview;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InterviewController extends Controller
{
    public function start(Request $request): JsonResponse
    {
        $user = $request->user();

        $candidateProfile = $user->candidateProfile;

        if (!$candidateProfile) {
            return response()->json([
                'message' => 'Candidate profile not found.',
            ], 404);
        }

        $existingInterview = Interview::where('candidate_profile_id', $candidateProfile->id)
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

        return response()->json([
            'message' => 'Interview started successfully!',
            'interview' => $interview,
        ], 201);
    }
}