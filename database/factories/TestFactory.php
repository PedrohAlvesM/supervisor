<?php

namespace Database\Factories;

use App\Models\Test;
use Illuminate\Database\Eloquent\Factories\Factory;

class TestFactory extends Factory
{
    protected $model = Test::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->sentence(3),
            'instructor_id' => 10, 
        ];
    }

    public function withSettings(): self
    {
        return $this->afterCreating(function (Test $test) {
            $test->settings()->create([
                'time_limit' => $this->faker->numberBetween(30, 120),
                'max_students' => $this->faker->numberBetween(10, 100),
                'randomize_questions' => $this->faker->boolean(),
                'block_copy_paste' => $this->faker->boolean(),
            ]);
        });
    }

    public function withQuestions(int $count = 10): self
    {
        return $this->afterCreating(function (Test $test) use ($count) {
            // Multiple Choice
            for ($i = 0; $i < $count; $i++) {
                $question = $test->questions()->create([
                    'statement' => $this->faker->sentence(10),
                    'type' => 'multiple',
                ]);

                foreach (range(0, 3) as $index) {
                    $question->choices()->create([
                        'text' => $this->faker->word(),
                        'is_correct' => $index === 0,
                        'choice_index' => $index
                    ]);
                }
            }

            // Essay
            $essay = $test->questions()->create([
                'statement' => $this->faker->sentence(15),
                'type' => 'essay',
            ]);

            // Code
            $test->questions()->create([
                'statement' => 'Explique o funcionamento de um algoritmo de ordenação.',
                'type' => 'code',
            ]);
        });
    }
}