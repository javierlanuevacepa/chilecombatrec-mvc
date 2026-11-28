const pool = require("../config/db");

/**
 * Exige que el usuario logueado tenga rol ADMIN (super administrador).
 * Verifica contra la BD (no confía en un claim del JWT), así si el rol
 * del usuario cambia, el cambio se refleja inmediatamente.
 *
 * Requiere: AuthMiddleware ANTES (usuario en req.usuario).
 */
async function RequireSuperAdmin(req, res, next) {
  try {
    const usuarioUuid = req.usuario?.uuid;
    if (!usuarioUuid) {
      return res.status(401).json({ error: "No autenticado" });
    }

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
        detalle: "Solo super administradores pueden realizar esta acción.",
      });
    }
    return next();
  } catch (err) {
    console.error("RequireSuperAdmin:", err);
    return res.status(500).json({ error: "Error interno" });
  }
}

module.exports = RequireSuperAdmin;