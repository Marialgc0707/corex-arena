-- Datos de ejemplo (socios, asistencias, clases, productos, movimientos y entrenamientos).
-- OPCIONAL. Importar UNA sola vez, después de corex_arena.sql.
USE corex_arena; SET NAMES utf8mb4;
INSERT INTO socios(nombre,telefono,plan_id,vence,es_prueba) VALUES
 ('Valentina Rojas','584121110001',1,DATE_ADD(CURDATE(),INTERVAL 22 DAY),0),('Andrés Pérez','584121110002',2,DATE_ADD(CURDATE(),INTERVAL 3 DAY),0),
 ('Luis Mendoza','584121110003',1,DATE_SUB(CURDATE(),INTERVAL 4 DAY),0),('Carla Núñez','584121110004',2,DATE_ADD(CURDATE(),INTERVAL 11 DAY),0),
 ('Jesús Torres','584121110005',1,DATE_ADD(CURDATE(),INTERVAL 40 DAY),0),('María Gómez','584121110006',1,DATE_SUB(CURDATE(),INTERVAL 12 DAY),0),
 ('Daniel Ruiz','584121110007',2,DATE_ADD(CURDATE(),INTERVAL 6 DAY),0),('Sofía Linares','584121110008',4,DATE_ADD(CURDATE(),INTERVAL 1 DAY),1),
 ('Eduardo Parra','584121110009',1,DATE_ADD(CURDATE(),INTERVAL 30 DAY),0),('Gabriela Díaz','584121110010',2,DATE_ADD(CURDATE(),INTERVAL 14 DAY),0),
 ('Kevin Salas','584121110011',1,DATE_SUB(CURDATE(),INTERVAL 1 DAY),0),('Andreína Lugo','584121110012',2,DATE_ADD(CURDATE(),INTERVAL 55 DAY),0),
 ('Pedro Quintero','584121110013',1,DATE_ADD(CURDATE(),INTERVAL 18 DAY),0),('Rosa Medina','584121110014',4,DATE_ADD(CURDATE(),INTERVAL 2 DAY),1);

INSERT INTO productos(nombre,categoria,costo_usd,precio_usd,stock) VALUES
 ('Proteína whey 1kg','Suplementos',20,28,12),('Creatina 300g','Suplementos',15,22,8),('Agua 600ml','Bebidas',0.5,1,60),
 ('Bebida isotónica','Bebidas',1.2,2,30),('Franela Corex','Indumentaria',8,15,14),('Straps de levantamiento','Accesorios',5,9,3),('Cuerda de saltar','Accesorios',4,8,10);

INSERT INTO clases(nombre,dia_semana,hora,coach,cupo)
SELECT 'Clase grupal',d.k,h.hora,h.coach,20 FROM
 (SELECT 1 k UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5) d JOIN
 (SELECT '07:00:00' hora,'Coach Ricardo' coach UNION ALL SELECT '09:00:00','Coach Mariana' UNION ALL SELECT '17:00:00','Coach Ricardo' UNION ALL SELECT '19:00:00','Coach Mariana') h;
INSERT INTO clases(nombre,dia_semana,hora,coach,cupo) VALUES ('Clase especial',6,'09:00:00','Coach',25);

-- Tabla temporal de números 0..119 para generar historial
CREATE TEMPORARY TABLE tmp_n(d INT PRIMARY KEY);
INSERT INTO tmp_n SELECT a.k+10*b.k+100*c.k FROM
 (SELECT 0 k UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a,
 (SELECT 0 k UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) b,
 (SELECT 0 k UNION ALL SELECT 1) c HAVING 1 OR 1;
DELETE FROM tmp_n WHERE d>=120;

INSERT INTO asistencias(socio_id,fecha_hora)
SELECT s.id, DATE_ADD(DATE_SUB(CURDATE(),INTERVAL (n.d*2+MOD(s.id,2)) DAY), INTERVAL (7+MOD(n.d,3)) HOUR)
FROM socios s JOIN tmp_n n ON n.d<14 WHERE n.d*2+MOD(s.id,2) <= 28;

INSERT INTO movimientos(fecha_hora,tipo,categoria,descripcion,monto_usd)
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '9:15' HOUR_MINUTE),'entrada','Membresías','Renovación · Open Box',35 FROM tmp_n WHERE d>=1 AND MOD(d,2)=0 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '17:15' HOUR_MINUTE),'entrada','Membresías','Renovación · Clases grupales',25 FROM tmp_n WHERE d>=1 AND MOD(d,3)=0 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '18:15' HOUR_MINUTE),'entrada','Ventas','2× Agua 600ml',2 FROM tmp_n WHERE d>=1 AND MOD(d,2)=1 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '19:15' HOUR_MINUTE),'entrada','Ventas','1× Proteína whey 1kg',28 FROM tmp_n WHERE d>=1 AND MOD(d,5)=1 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '10:15' HOUR_MINUTE),'salida','Pagos Local','Alquiler del local',300 FROM tmp_n WHERE d>=1 AND MOD(d,30)=3 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '11:15' HOUR_MINUTE),'salida','Pagos Internet','Internet y servicios',40 FROM tmp_n WHERE d>=1 AND MOD(d,30)=5 UNION ALL
SELECT DATE_ADD(DATE_SUB(CURDATE(),INTERVAL d DAY),INTERVAL '12:15' HOUR_MINUTE),'salida','Otros gastos','Insumos de limpieza',12 FROM tmp_n WHERE d>=1 AND MOD(d,11)=4;

SET @lun = DATE_SUB(CURDATE(),INTERVAL WEEKDAY(CURDATE()) DAY);   -- lunes de esta semana
INSERT INTO entrenamientos(fecha,hora,titulo,tipo,responsable,detalle) VALUES
 (@lun,'07:00','Fuerza + Metcon','wod','Coach','Calentamiento: 5 min remo + movilidad\nFuerza: Sentadilla trasera 5×5\nWOD: 15 min AMRAP · 10 wall balls · 8 burpees · 6 dominadas'),
 (DATE_ADD(@lun,INTERVAL 1 DAY),'07:00','Gimnásticos','wod','Coach','Calentamiento: activación de hombros\nSkill: progresiones de muscle-up 15 min\nWOD: For time 21-15-9 thrusters y pull-ups'),
 (DATE_ADD(@lun,INTERVAL 2 DAY),'07:00','Resistencia','wod','Coach','Calentamiento: 400 m trote\nWOD: 5 rondas · 200 m carrera, 15 kettlebell swings, 10 box jumps'),
 (DATE_ADD(@lun,INTERVAL 3 DAY),'07:00','Fuerza tren superior','wod','Coach','Press militar 5×5\nRemo con barra 4×8\nFinisher: 3 min plancha'),
 (DATE_ADD(@lun,INTERVAL 4 DAY),'18:30','Reunión de coaches','actividad','Coach','Organizar la programación de la próxima semana'),
 (DATE_ADD(@lun,INTERVAL 5 DAY),'09:00','Clase especial: Espartano Open','especial','Coach','Clase abierta de 1 h para socios e invitados. Cupo 25.');

INSERT INTO promociones(titulo,descripcion,etiqueta,desde,hasta,activa) VALUES
 ('Promo del mes','Inscríbete con un amigo y ambos pagan 2x1 en el primer mes.','2x1',DATE_FORMAT(CURDATE(),'%Y-%m-01'),LAST_DAY(CURDATE()),1);
