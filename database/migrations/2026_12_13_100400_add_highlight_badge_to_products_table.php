<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Badge kartu produk versi baru: null | TERLARIS | BARU.
 * Kolom `badge` (teks bebas) dibiarkan apa adanya agar tampilan lama tetap jalan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('highlight_badge', 20)->nullable()->after('badge');
        });

        DB::table('products')->where('is_new', true)->update(['highlight_badge' => 'BARU']);
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('highlight_badge');
        });
    }
};
