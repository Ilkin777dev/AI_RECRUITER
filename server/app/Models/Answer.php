<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'question_id',
    'answer',
    'score',
    'ai_feedback',
])]
class Answer extends Model
{
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class);
    }
}