<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'candidate_profile_id',
    'position_id',
    'status',
    'started_at',
    'finished_at',
    'score',
    'result',
])]
class Interview extends Model
{
    public function candidateProfile(): BelongsTo
    {
        return $this->belongsTo(CandidateProfile::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }
}