<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('question_answers', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('question_id')->unique();
            $table->text('answer');

            $table->foreign('question_id')
                  ->references('id')->on('questions')
                  ->onDelete('cascade');
        });
    }

    public function down(): void {
        Schema::dropIfExists('question_answers');
    }
};