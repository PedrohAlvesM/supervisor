<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViewFullTest extends Model
{
    protected $table = 'view_full_test';

    public $incrementing = false;
    public $timestamps = false;

    protected $guarded = []; 

    protected $casts = [
        'is_correct' => 'boolean',
        'randomize_questions' => 'boolean',
        'block_copy_paste' => 'boolean',
    ];
}
