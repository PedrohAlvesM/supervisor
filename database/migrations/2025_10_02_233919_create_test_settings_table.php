<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('test_settings', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('test_id')->unique();
            $table->integer('time_limit')->default(1);
            $table->integer('max_students')->default(1);
            $table->boolean('randomize_questions')->default(false);
            $table->boolean('block_copy_paste')->default(false);

            $table->foreign('test_id')
                  ->references('id')->on('tests')
                  ->onDelete('cascade');
        });
    }

    public function down(): void {
        Schema::dropIfExists('test_settings');
    }
};