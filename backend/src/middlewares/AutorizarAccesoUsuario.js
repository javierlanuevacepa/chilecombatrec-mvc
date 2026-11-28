const pool = require("../config/db");

/**
 * Autoriza el acceso al listado de clubes de un usuario (:uuid).
 * Solo permite:
 *   - Que `:uuid` sea el propio usuario logueado.
 *   - Que el usuario logueado sea super admin (rol ADMIN).
 *
 * Requiere: AuthMiddleware + ValidateUuidParam("uuid") ANTES.
 */
async function AutorizarAccesoUsuario(req, res, next) {
  try {
    const usuarioUuid = req.usuario?.uuid;
    const targetUuid = req.params.uuid;
    if (!usuarioUuid) {
      return res.status(401).json({ error: "No autenticado" });
    }

    // Camino rápido: es el propio usuario.
    if (usuarioUuid === targetUuid) return next();

    // Si no, solo super admin puede consultar a otro.
    const [rows] = await pool.query(
      `SELECT 1
         FROM usuario u
         INNER JOIN parametro p ON p.uuid = u.rol_uuid
        WHERE u.uuid = UUID_TO_BIN(?, 1)
          AND u.activo = 1
          AND u.eliminado_en IS NULL
          AND p.activo = 1
          AND p.codigo = 'ADMIN'
        LIMIT 1`,
      [usuarioUuid]
    );

    if (rows.length === 0) {
      return res.status(403).json({
        error: "No autorizado",
        detalle: "Solo puedes consultar tus propios clubes.",
      });
    }
    return next();
  } catch (err) {
    console.error("AutorizarAccesoUsuario:", err);
    return res.status(500).json({ error: "Error interno" });
  }
}

module.exports = AutorizarAccesoUsuario;