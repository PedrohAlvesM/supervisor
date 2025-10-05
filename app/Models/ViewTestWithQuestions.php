<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewTestWithQuestions extends Model
{
    protected $table = 'view_test_with_questions';

    public $incrementing = false;
    public $timestamps = false;

    protected $guarded = [];

    protected $casts = [
        'is_correct' => 'boolean',
    ];
}
