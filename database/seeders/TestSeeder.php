<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\User;
use App\Models\Test;

use Illuminate\Support\Facades\Hash;

class TestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Test::testFactory()
        ->count(15) 
        ->withSettings()
        ->withQuestions(5) 
        ->create();
        $this->command->info("TestSeeder: Test created successfully");
    }
}
