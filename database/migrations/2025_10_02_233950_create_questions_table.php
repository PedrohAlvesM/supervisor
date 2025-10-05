<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('questions', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('test_id');
            $table->enum('type', ['multiple', 'multiple_answer', 'essay', 'code']);
            $table->text('statement');
            $table->timestamps();

            $table->foreign('test_id')
                  ->references('id')->on('tests')
                  ->onDelete('cascade');
        });
    }

    public function down(): void {
        Schema::dropIfExists('questions');
    }
};