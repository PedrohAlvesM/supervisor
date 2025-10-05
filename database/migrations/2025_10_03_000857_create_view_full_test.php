<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement(<<<SQL
            CREATE OR REPLACE VIEW view_full_test AS
            SELECT
                t.id AS test_id,
                t.name AS test_name,
                t.instructor_id,
                s.time_limit,
                s.max_students,
                s.randomize_questions,
                s.block_copy_paste,
                q.id AS question_id,
                q.type AS question_type,
                q.statement AS question_statement,
                qc.id AS choice_id,
                qc.choice_index,
                qc.text AS choice_text,
                qc.is_correct,
                qa.id AS answer_id,
                qa.answer AS answer_text
            FROM tests t
            LEFT JOIN test_settings s ON t.id = s.test_id
            LEFT JOIN questions q ON t.id = q.test_id
            LEFT JOIN question_choices qc ON q.id = qc.question_id
            LEFT JOIN question_answers qa ON q.id = qa.question_id
        SQL);
    }

    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_full_test");
    }
};