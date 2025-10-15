<?php

namespace App\Models;

use Database\Factories\TestFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Test extends Model
{
    protected $table = 'tests';
    protected $guarded = [];
    protected $hidden = ['created_at','updated_at'];

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(Question::class, 'test_id');
    }

    public function settings(): HasOne
    {
        return $this->hasOne(TestSetting::class, 'test_id');
    }

    protected static function testFactory()

    {

        return TestFactory::new();
    }

    public function loadFull(): self
    {
        return $this->load([
            'settings',
            'questions.choices',
            'instructor',
        ]);
    }
}
