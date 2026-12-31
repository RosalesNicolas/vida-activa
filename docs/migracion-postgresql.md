# Plan de migración de SQLite a PostgreSQL

## Alcance

Vida Activa utiliza actualmente SQLite mediante Sequelize. La primera versión
puede continuar con SQLite sobre un disco persistente, pero PostgreSQL será la
opción recomendada cuando el backend necesite más de una instancia, mayor
concurrencia, backups administrados o una operación continua sin depender del
filesystem local.

Esta tarea define el plan; no ejecuta todavía la migración ni cambia el motor
de producción.

## Cuándo migrar

Se debe priorizar la migración si aparece cualquiera de estas condiciones:

- se necesita escalar el backend horizontalmente;
- aumenta la concurrencia de escrituras o aparecen bloqueos de SQLite;
- el proveedor ofrece una base PostgreSQL administrada con backups y
  restauración más confiables que el disco de la aplicación;
- el tamaño, la frecuencia de uso o los requisitos de disponibilidad superan
  lo razonable para un único archivo SQLite;
- se incorporan procesos en segundo plano o servicios que necesiten acceder a
  la misma base de datos.

Mientras el proyecto sea pequeño, tenga una sola instancia y cuente con un
disco persistente, no es necesario asumir el costo operativo de PostgreSQL.

## Estado técnico actual

- Sequelize está configurado con `dialect: 'sqlite'`.
- La ruta se controla mediante `DB_STORAGE`.
- El servidor ejecuta `sequelize.sync()` al iniciar.
- El backend usa `sqlite3` y todavía no declara el driver `pg`.
- El endpoint de backup descarga un archivo `.sqlite`; no es un backup
  compatible con PostgreSQL.
- Las migraciones existentes usan `QueryInterface`, por lo que deben revisarse
  en un entorno PostgreSQL antes del cambio definitivo.

## Cambios previstos en Sequelize

1. Agregar `pg` y `pg-hstore` a las dependencias del backend.
2. Introducir una configuración por entorno, por ejemplo `DATABASE_URL`, y
   seleccionar `dialect: 'postgres'` en producción.
3. Configurar SSL según el proveedor, sin desactivar la verificación en forma
   permanente.
4. Mantener SQLite para desarrollo local si facilita el trabajo, o usar
   PostgreSQL también en desarrollo para reducir diferencias entre entornos.
5. Ejecutar migraciones versionadas en vez de depender de `sequelize.sync()`
   en producción.
6. Revisar tipos, índices, nombres de columnas, valores por defecto y todas
   las consultas SQL específicas de SQLite.
7. Mantener pruebas de integración contra PostgreSQL antes del corte.

Ejemplo de variables de producción (los valores reales nunca se guardan en el
repositorio):

```text
DATABASE_URL=postgresql://usuario:contraseña@host:5432/vida_activa
DB_SSL=true
```

## Migración de datos y rollback

El procedimiento propuesto es:

1. Congelar cambios de esquema y crear un backup verificable del archivo
   SQLite original.
2. Crear una base PostgreSQL vacía con el mismo esquema lógico.
3. Ejecutar las migraciones y cargar los datos en un entorno de prueba.
4. Comparar conteos por tabla, claves, relaciones y algunos registros críticos.
5. Ejecutar la suite de tests y pruebas manuales de login, clientes, rutinas,
   mediciones, notificaciones y reportes.
6. Hacer un corte breve de escrituras, repetir la exportación final y cargar
   los cambios que hayan ocurrido desde la primera copia.
7. Cambiar `DATABASE_URL`, desplegar y verificar health check, autenticación y
   operaciones de lectura/escritura.
8. Mantener el SQLite original sin modificar durante el período de validación.
   Si falla el corte, volver a la versión anterior del backend y restaurar la
   configuración de SQLite.

No se debe eliminar el archivo SQLite ni revocar el acceso a la base anterior
hasta confirmar una restauración exitosa y cerrar el período de observación.

## Backups y seguridad

- Los backups deben ser automáticos, cifrados en reposo y con retención
  definida por el proveedor.
- Debe existir al menos una copia independiente de la base de producción.
- Hay que probar periódicamente la restauración, no solo la creación del
  backup.
- `DATABASE_URL`, contraseñas, tokens JWT, credenciales SMTP y archivos de
  backup no deben entrar en Git ni quedar expuestos en logs.
- Los datos de clientes (identidad, contacto, mediciones, observaciones y
  credenciales derivadas) deben limitarse a los roles que los necesitan.
- Los logs deben evitar cuerpos completos de solicitudes, contraseñas, tokens y
  datos personales innecesarios.

## Criterio de salida de esta planificación

La migración podrá convertirse en una tarea de implementación cuando exista:

- un proveedor PostgreSQL elegido y una política de costos definida;
- un script o proceso reproducible de exportación/importación;
- migraciones versionadas y pruebas contra PostgreSQL;
- un procedimiento de rollback documentado;
- backups automáticos y una restauración probada;
- una lista de verificación de seguridad y variables configuradas fuera de Git.

