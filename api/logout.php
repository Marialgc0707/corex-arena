<?php
require __DIR__ . '/lib.php';
$u = me(); if ($u) audit($u['id'], 'logout');
$_SESSION = []; if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
out(['ok' => true]);
