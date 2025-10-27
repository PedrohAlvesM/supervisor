<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentAnswerChoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_answer_id',
        'question_choice_id', 
    ];

    // Relationships
    public function studentAnswer()
    {
        return $this->belongsTo(StudentAnswer::class, 'student_answer_id');
    }

    public function questionChoice()
    {
        return $this->belongsTo(QuestionChoice::class, 'question_choice_id');
    }
}
