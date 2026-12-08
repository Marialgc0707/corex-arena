<?php
// Prueba de conexión: abre http://localhost/corex-arena/api/health.php
require __DIR__ . '/lib.php';
try {
  $t = db()->query('SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()')->fetchColumn();
  $s = db()->query("SELECT COUNT(*) FROM usuarios WHERE clave_hash=''")->fetchColumn();
  out(['ok' => true, 'base' => $GLOBALS['CFG']['db_name'], 'tablas' => (int)$t, 'usuarios_sin_clave' => (int)$s]);
} catch (Throwable $e) { out(['ok' => false, 'error' => 'No se pudo conectar. ¿MySQL está iniciado y se importó corex_arena.sql?'], 500); }
