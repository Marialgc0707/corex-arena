<?php
// Asigna las claves de los 3 usuarios. Solo funciona desde el mismo computador (localhost) y mientras haya usuarios sin clave.
require __DIR__ . '/lib.php';
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) { http_response_code(403); exit('Solo desde el computador del servidor.'); }
$pend = db()->query("SELECT usuario,nombre FROM usuarios WHERE clave_hash='' ORDER BY id")->fetchAll();
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $pend) {
  $up = db()->prepare('UPDATE usuarios SET clave_hash=? WHERE usuario=? AND clave_hash=\'\'');
  foreach ($pend as $p) {
    $c = (string)($_POST['c_' . $p['usuario']] ?? '');
    if (strlen($c) < 8) { $msg = 'Cada clave debe tener al menos 8 caracteres.'; break; }
    $up->execute([password_hash($c, PASSWORD_DEFAULT), $p['usuario']]);
  }
  if (!$msg) { $pend = db()->query("SELECT usuario,nombre FROM usuarios WHERE clave_hash=''")->fetchAll(); $msg = $pend ? 'Faltaron algunas claves.' : '✔ Listo. Ya puedes iniciar sesión.'; }
}
?><!doctype html><meta charset="utf-8"><title>Corex Arena · Claves</title>
<body style="font:16px system-ui;background:#0f1315;color:#e8eef0;max-width:420px;margin:40px auto;padding:0 16px">
<h2>Claves de usuarios</h2><?php if ($msg) echo '<p><b>' . htmlspecialchars($msg) . '</b></p>'; ?>
<?php if (!$pend): ?><p>Todos los usuarios ya tienen clave. Para cambiar una, edítala en phpMyAdmin dejando <code>clave_hash</code> vacío y vuelve aquí.</p>
<?php else: ?><form method="post"><?php foreach ($pend as $p): ?>
<label><?= htmlspecialchars($p['nombre']) ?> (usuario <b><?= htmlspecialchars($p['usuario']) ?></b>)<br>
<input type="password" name="c_<?= htmlspecialchars($p['usuario']) ?>" minlength="8" required style="width:100%;padding:8px;margin:4px 0 14px"></label>
<?php endforeach; ?><button style="padding:10px 18px">Guardar claves</button></form><?php endif; ?></body>
