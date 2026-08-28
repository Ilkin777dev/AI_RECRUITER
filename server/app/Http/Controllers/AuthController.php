<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\CandidateProfile;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::all();

        return response()->json([
            'message' => 'Here are all the users:',
            'users' => $users,
        ]);
    }

    public function register(Request $request): JsonResponse
    {
        $validatedData = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'surname' => ['required', 'string', 'max:100'],
            'patronymic' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:30'],
            'position_id' => ['required', 'integer', 'exists:positions,id'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $result = DB::transaction(function () use ($validatedData) {
            $user = User::create([
                'name' => $validatedData['name'],
                'email' => $validatedData['email'],
                'password' => Hash::make($validatedData['password']),
            ]);

            $candidateProfile = CandidateProfile::create([
                'user_id' => $user->id,
                'position_id' => $validatedData['position_id'],
                'name' => $validatedData['name'],
                'surname' => $validatedData['surname'],
                'patronymic' => $validatedData['patronymic'],
                'phone' => $validatedData['phone'],
            ]);

            return [
                'user' => $user,
                'candidateProfile' => $candidateProfile,
            ];
        });

        return response()->json([
            'message' => "Candidate {$result['candidateProfile']->name} registered successfully!",
            'user' => $result['user'],
            'candidate_profile' => $result['candidateProfile']->load('position'),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validatedData = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!Auth::attempt([
            'email' => $validatedData['email'],
            'password' => $validatedData['password'],
        ])) {
            return response()->json([
                'message' => 'Invalid credentials',
            ], 401);
        }

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Login successful!',
            'user' => Auth::user(),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logged out successfully!',
        ]);
    }
}