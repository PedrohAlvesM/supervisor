<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement(<<<SQL
            CREATE OR REPLACE VIEW view_test_with_settings AS
            SELECT
                t.id AS test_id,
                t.name AS test_name,
                s.time_limit,
                s.max_students,
                s.randomize_questions,
                s.block_copy_paste
            FROM tests t
            LEFT JOIN test_settings s ON t.id = s.test_id
        SQL);
    }

    public function down(): void
    {
        DB::statement("DROP VIEW IF EXISTS view_test_with_settings");
    }
};
