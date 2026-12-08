<?php
require __DIR__ . '/lib.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['error' => 'Método no permitido'], 405);
$b = body(); $user = strtolower(trim((string)($b['usuario'] ?? ''))); $pass = (string)($b['clave'] ?? '');
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
// Freno básico: máx. 5 intentos fallidos por IP en 15 minutos
$n = db()->prepare("SELECT COUNT(*) FROM bitacora WHERE accion='login_fallido' AND ip=? AND creado_en > (NOW() - INTERVAL 15 MINUTE)");
$n->execute([$ip]);
if ((int)$n->fetchColumn() >= 5) out(['error' => 'Demasiados intentos. Espera 15 minutos.'], 429);
$q = db()->prepare('SELECT id,usuario,nombre,rol,clave_hash FROM usuarios WHERE usuario=? AND activo=1');
$q->execute([$user]); $u = $q->fetch();
if ($u && $u['clave_hash'] === '') out(['error' => 'Este usuario aún no tiene clave. Abre api/setup.php desde el computador del gimnasio.'], 403);
if (!$u || !password_verify($pass, $u['clave_hash'])) { audit($u ? (int)$u['id'] : null, 'login_fallido', $user); out(['error' => 'Usuario o clave incorrectos'], 401); }
start(); session_regenerate_id(true);
$_SESSION['u'] = ['id' => (int)$u['id'], 'usuario' => $u['usuario'], 'nombre' => $u['nombre'], 'rol' => $u['rol']];
db()->prepare('UPDATE usuarios SET ultimo_acceso=NOW() WHERE id=?')->execute([$u['id']]);
audit((int)$u['id'], 'login');
out($_SESSION['u']);
