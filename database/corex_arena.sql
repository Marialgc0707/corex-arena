-- =====================================================================
-- Corex Arena · Base de datos MySQL/MariaDB (XAMPP)
-- Importar en phpMyAdmin → pestaña "Importar". Se puede repetir sin borrar datos.
-- Para empezar de cero: DROP DATABASE corex_arena; y volver a importar.
-- =====================================================================
CREATE DATABASE IF NOT EXISTS corex_arena CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE corex_arena;
SET NAMES utf8mb4;

-- ---------- Usuarios y configuración ----------
CREATE TABLE IF NOT EXISTS usuarios(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  clave_hash VARCHAR(255) NOT NULL DEFAULT '',          -- bcrypt (password_hash de PHP); vacío = aún sin clave
  rol ENUM('coach','propietario','desarrollador') NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  ultimo_acceso DATETIME NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ajustes(
  clave VARCHAR(60) PRIMARY KEY,
  valor VARCHAR(255) NOT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tasas_cambio(                -- historial de la tasa del día (Bs. por 1 USD)
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tasa DECIMAL(14,4) NOT NULL CHECK (tasa > 0),
  usuario_id INT UNSIGNED NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (creado_en),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Planes y socios ----------
CREATE TABLE IF NOT EXISTS planes(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  tipo ENUM('mensual','diario','prueba') NOT NULL,
  precio_usd DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (precio_usd >= 0),
  duracion_dias SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  regla VARCHAR(120) NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS socios(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NULL,                            -- solo dígitos con código de país: 584121234567
  plan_id INT UNSIGNED NULL,
  vence DATE NOT NULL,
  es_prueba TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  codigo VARCHAR(12) AS (CONCAT('CX-',id)) VIRTUAL,     -- CX-101, CX-102…
  KEY (vence), KEY (nombre),
  FOREIGN KEY (plan_id) REFERENCES planes(id) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=101;

CREATE TABLE IF NOT EXISTS asistencias(
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  socio_id INT UNSIGNED NOT NULL,
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, -- incluye el horario de asistencia
  registrado_por INT UNSIGNED NULL,
  KEY (socio_id, fecha_hora), KEY (fecha_hora),
  FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE,
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Clases y reservas ----------
CREATE TABLE IF NOT EXISTS clases(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  dia_semana TINYINT UNSIGNED NULL COMMENT '1=lunes … 7=domingo; NULL si es una clase puntual',
  fecha DATE NULL COMMENT 'solo para clases puntuales',
  hora TIME NOT NULL,
  coach VARCHAR(80) NULL,
  cupo SMALLINT UNSIGNED NOT NULL DEFAULT 20,
  activa TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservas(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clase_id INT UNSIGNED NOT NULL,
  socio_id INT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  en_espera TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (clase_id, socio_id, fecha),
  FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE,
  FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- Productos, ventas y movimientos de dinero ----------
CREATE TABLE IF NOT EXISTS productos(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  categoria VARCHAR(40) NOT NULL DEFAULT 'Otros',
  costo_usd DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (costo_usd >= 0),   -- precio del proveedor
  precio_usd DECIMAL(10,2) NOT NULL CHECK (precio_usd > 0),            -- precio de la calle
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  foto VARCHAR(255) NULL,                                              -- ruta del archivo (carpeta uploads/)
  activo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ventas(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  socio_id INT UNSIGNED NULL,
  cliente VARCHAR(100) NULL,
  metodo ENUM('efectivo','pago_movil','zelle','tarjeta') NOT NULL,
  total_usd DECIMAL(10,2) NOT NULL,
  tasa DECIMAL(14,4) NOT NULL,                          -- tasa vigente al momento del pago (para el comprobante)
  vence_hasta DATE NULL,                                -- nuevo vencimiento si fue una mensualidad
  usuario_id INT UNSIGNED NULL,
  KEY (fecha_hora),
  FOREIGN KEY (socio_id) REFERENCES socios(id) ON DELETE SET NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=1001;

CREATE TABLE IF NOT EXISTS venta_items(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  venta_id INT UNSIGNED NOT NULL,
  producto_id INT UNSIGNED NULL,
  plan_id INT UNSIGNED NULL,
  descripcion VARCHAR(160) NOT NULL,
  cantidad INT UNSIGNED NOT NULL DEFAULT 1,
  precio_usd DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL,
  FOREIGN KEY (plan_id) REFERENCES planes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimientos(                  -- libro único de entradas y salidas (Panel y Control administrativo)
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tipo ENUM('entrada','salida') NOT NULL,
  categoria ENUM('Membresías','Ventas','Pagos Local','Pagos Internet','Otros gastos') NOT NULL,
  descripcion VARCHAR(200) NOT NULL,
  monto_usd DECIMAL(12,2) NOT NULL CHECK (monto_usd > 0),
  venta_id INT UNSIGNED NULL,
  usuario_id INT UNSIGNED NULL,
  KEY (fecha_hora), KEY (tipo, fecha_hora),
  FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE SET NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- Entrenamientos, promociones y bitácora ----------
CREATE TABLE IF NOT EXISTS entrenamientos(               -- calendario del coach
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  tipo ENUM('wod','especial','actividad') NOT NULL DEFAULT 'wod',
  responsable VARCHAR(80) NULL,
  detalle TEXT NULL,
  usuario_id INT UNSIGNED NULL,
  KEY (fecha),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS promociones(
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  descripcion TEXT NULL,
  etiqueta VARCHAR(40) NULL,
  desde DATE NOT NULL,
  hasta DATE NOT NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  foto VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bitacora(                     -- quién hizo qué (inicios de sesión, cambios de precio, etc.)
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  accion VARCHAR(60) NOT NULL,
  detalle VARCHAR(255) NULL,
  ip VARCHAR(45) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY (accion, creado_en)
) ENGINE=InnoDB;

-- ---------- Vista: socios con estado de membresía ----------
CREATE OR REPLACE VIEW v_socios AS
SELECT s.*, p.nombre AS plan, DATEDIFF(s.vence, CURDATE()) AS dias_restantes,
  CASE WHEN s.vence < CURDATE() THEN 'vencida'
       WHEN DATEDIFF(s.vence, CURDATE()) <= 7 THEN '0-7'
       WHEN DATEDIFF(s.vence, CURDATE()) <= 15 THEN '8-15' ELSE '15+' END AS estado,
  (SELECT MAX(a.fecha_hora) FROM asistencias a WHERE a.socio_id = s.id) AS ultima_asistencia
FROM socios s LEFT JOIN planes p ON p.id = s.plan_id;

-- ---------- Datos iniciales ----------
INSERT IGNORE INTO ajustes(clave,valor) VALUES ('gimnasio','Corex Arena'),('alerta_vencimiento_dias','7'),('inactividad_dias','7');
INSERT IGNORE INTO planes(id,nombre,tipo,precio_usd,duracion_dias,regla) VALUES
 (1,'Clases grupales','mensual',25,30,'Renueva al vencer; aviso a los 7 días'),
 (2,'Open Box','mensual',35,30,'Renueva al vencer; aviso a los 7 días'),
 (3,'Pase diario','diario',5,1,'Sin renovación automática'),
 (4,'Primera clase gratis','prueba',0,1,'Un solo uso por persona');
INSERT IGNORE INTO tasas_cambio(id,tasa) VALUES (1,48);   -- tasa de ejemplo: actualízala desde la app
INSERT IGNORE INTO usuarios(usuario,nombre,rol) VALUES ('coach','Coach','coach'),('propietario','Propietario','propietario'),('desarrollador','Desarrollador','desarrollador');
-- Las claves se asignan con api/setup.php (no se guardan claves en este archivo).
