<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewTestWithSettings extends Model
{
    protected $table = 'view_test_with_settings';

    public $incrementing = false;
    public $timestamps = false;

    protected $guarded = [];

    protected $casts = [
        'randomize_questions' => 'boolean',
        'block_copy_paste' => 'boolean',
    ];
}