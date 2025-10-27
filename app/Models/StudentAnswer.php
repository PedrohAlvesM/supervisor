<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentAnswer extends Model
{
    use HasFactory;

    protected $fillable = [
        'test_attempt_id',
        'question_id',
        'answer_text',
        'is_correct',
    ];

    protected $casts = [
        'is_correct' => 'boolean',
    ];

    // Relationships
    public function attempt()
    {
        return $this->belongsTo(TestAttempt::class, 'test_attempt_id');
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    public function choices()
    {
        return $this->hasMany(StudentAnswerChoice::class, 'student_answer_id');
    }
    
    public function selectedQuestionChoices()
    {
        return $this->belongsToMany(
            QuestionChoice::class,     
            'student_answer_choices',  
            'student_answer_id',       
            'question_choice_id'      
        );
    }
}
