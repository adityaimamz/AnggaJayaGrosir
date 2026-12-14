<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\DB;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Test tidak butuh aset hasil build (public/build/manifest.json).
        $this->withoutVite();

        // Pengaman: RefreshDatabase mengosongkan database. Tolak menjalankan test
        // bila koneksi bukan sqlite :memory: atau database berakhiran "_test".
        $connection = DB::connection();
        $database = (string) $connection->getDatabaseName();
        $isSafe = ($connection->getDriverName() === 'sqlite' && $database === ':memory:')
            || str_ends_with($database, '_test');

        if (! $isSafe) {
            throw new RuntimeException(
                "Test dibatalkan: database \"{$database}\" bukan database test. Buat .env.testing (lihat CLAUDE.md)."
            );
        }
    }
}
