<?php
declare(strict_types=1);
$CFG = require __DIR__ . '/config.php';

function db(): PDO {
  static $p = null; global $CFG;
  if (!$p) {
    $p = new PDO("mysql:host={$CFG['db_host']};dbname={$CFG['db_name']};charset=utf8mb4", $CFG['db_user'], $CFG['db_pass'],
      [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]);
    $p->exec("SET time_zone='{$CFG['tz']}'");
  }
  return $p;
}
function start(): void {
  global $CFG;
  if (session_status() === PHP_SESSION_NONE) {
    session_name($CFG['session']);
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
    session_start();
  }
}
function out($data, int $code = 200) {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function body(): array { $j = json_decode(file_get_contents('php://input') ?: '', true); return is_array($j) ? $j : []; }
function me(): ?array { start(); return $_SESSION['u'] ?? null; }
/** Exige sesión y (opcional) uno de los roles indicados. */
function need(string ...$roles): array {
  $u = me();
  if (!$u) out(['error' => 'No autenticado'], 401);
  if ($roles && !in_array($u['rol'], $roles, true)) out(['error' => 'Sin permiso'], 403);
  return $u;
}
function audit(?int $uid, string $accion, string $detalle = ''): void {
  db()->prepare('INSERT INTO bitacora(usuario_id,accion,detalle,ip) VALUES(?,?,?,?)')
     ->execute([$uid, $accion, mb_substr($detalle, 0, 255), $_SERVER['REMOTE_ADDR'] ?? '']);
}
