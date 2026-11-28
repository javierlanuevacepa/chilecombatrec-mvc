const pool = require("../config/db");

/**
 * Autoriza el acceso a un club específico (uuid en req.params.uuid).
 *
 * Reglas:
 *   - Super admin (rol ADMIN) → siempre pasa.
 *   - Si el rol está en `rolesPermitidosY, el usuario debe ser miembro
 *     activo de ese club (club_usuario para ADMIN_CLUB,
 *     usuario_entrenador para COACH_CLUB).
 *
 * Uso:
 *   AutorizarAccesoClub(["ADMIN_CLUB"])                    → admin del club o super admin
 *   AutorizarAccesoClub(["ADMIN_CLUB","COACH_CLUB"])       → staff del club o super admin
 *
 * Requiere: AuthMiddleware + ValidateUuidParam("uuid") ANTES.
 */
function AutorizarAccesoClub(rolesPermitidos = []) {
  const set = new Set(rolesPermitidos);

  return async function autorizarAccesoClub(req, res, next) {
    try {
      const usuarioUuid = req.usuario?.uuid;
      const clubUuid = req.params.uuid;
      if (!usuarioUuid) {
        return res.status(401).json({ error: "No autenticado" });
      }

      const [rows] = await pool.query(
        `SELECT
           p.codigo AS rol_codigo,
           EXISTS (
             SELECT 1 FROM club_usuario cu
              WHERE cu.club_uuid     = UUID_TO_BIN(?, 1)
                AND cu.usuario_uuid  = UUID_TO_BIN(?, 1)
                AND cu.activo        = 1
                AND cu.eliminado_en  IS NULL
           ) AS es_admin_club,
           EXISTS (
             SELECT 1 FROM usuario_entrenador ue
              WHERE ue.club_uuid     = UUID_TO_BIN(?, 1)
                AND ue.usuario_uuid  = UUID_TO_BIN(?, 1)
                AND ue.activo        = 1
                AND ue.eliminado_en  IS NULL
           ) AS es_coach_club
         FROM usuario u
         INNER JOIN parametro p ON p.uuid = u.rol_uuid
         WHERE u.uuid = UUID_TO_BIN(?, 1)
           AND u.activo = 1
           AND u.eliminado_en IS NULL
           AND p.activo = 1
         LIMIT 1`,
        [clubUuid, usuarioUuid, clubUuid, usuarioUuid, usuarioUuid]
      );

      if (rows.length === 0) {
        return res.status(401).json({ error: "No autenticado" });
      }

      const { rol_codigo, es_admin_club, es_coach_club } = rows[0];
      const esSuperAdmin = rol_codigo === "ADMIN";
      const esAdminClub  = Number(es_admin_club) === 1;
      const esCoachClub  = Number(es_coach_club) === 1;

      // Super admin siempre pasa (aunque no sea miembro del club)
      if (esSuperAdmin) return next();

      // Roles permitidos y membresía efectiva
      const autorizado =
        (set.has("ADMIN_CLUB")  && esAdminClub) ||
        (set.has("COACH_CLUB")  && esCoachClub);

      if (autorizado) return next();

      return res.status(403).json({
        error: "No autorizado",
        detalle: "No tienes acceso a este club.",
      });
    } catch (err) {
      console.error("AutorizarAccesoClub:", err);
      return res.status(500).json({ error: "Error interno" });
    }
  };
}

module.exports = AutorizarAccesoClub;