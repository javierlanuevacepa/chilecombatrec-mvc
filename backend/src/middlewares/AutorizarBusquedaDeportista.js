const pool = require("../config/db");

/**
 * Autoriza la búsqueda de candidatos de combate para un deportista.
 *
 * Regla única:
 *   El usuario logueado debe ser ADMIN del club (club_usuario activo)
 *   o COACH del club (usuario_entrenador activo) al que pertenece
 *   el deportista `req.params.deportistaUuid`.
 *
 * La exclusión de rivales del mismo club NO se hace aquí:
 * el repository ya la aplica con `excluirMismoClub`.
 *
 * Requiere: AuthMiddleware y ValidateUuidParam("deportistaUuid")
 * ANTES en la cadena (usuario en req.usuario, uuid válido en params).
 */
async function AutorizarBusquedaDeportista(req, res, next) {
  try {
    const usuarioUuid = req.usuario?.uuid; // ← ajusta si tu AuthMiddleware usa otro nombre
    const deportistaUuid = req.params.deportistaUuid;

    if (!usuarioUuid) {
      return res.status(401).json({
        error: "No autenticado",
        detalle: "Debes iniciar sesión para realizar esta acción.",
      });
    }

    const [rows] = await pool.query(
      `SELECT 1
         FROM deportista d
        WHERE d.uuid = UUID_TO_BIN(?, 1)
          AND d.activo = 1
          AND d.eliminado_en IS NULL
          AND EXISTS (
            SELECT 1
              FROM deportista_club dc
             WHERE dc.deportista_uuid = d.uuid
               AND dc.activo = 1
               AND (
                 EXISTS (
                   SELECT 1 FROM club_usuario cu
                    WHERE cu.club_uuid = dc.club_uuid
                      AND cu.usuario_uuid = UUID_TO_BIN(?, 1)
                      AND cu.activo = 1
                      AND cu.eliminado_en IS NULL
                 )
                 OR
                 EXISTS (
                   SELECT 1 FROM usuario_entrenador ue
                    WHERE ue.club_uuid = dc.club_uuid
                      AND ue.usuario_uuid = UUID_TO_BIN(?, 1)
                      AND ue.activo = 1
                      AND ue.eliminado_en IS NULL
                 )
               )
          )
        LIMIT 1`,
      [deportistaUuid, usuarioUuid, usuarioUuid]
    );

    if (rows.length === 0) {
      // Unificamos "no existe" y "no es tu club" en un solo 403
      // para no filtrar qué deportistas existen en el sistema.
      return res.status(403).json({
        error: "No autorizado",
        detalle:
          "No puedes buscar rivales para un deportista que no pertenece a tu club.",
      });
    }

    return next();
  } catch (err) {
    console.error("AutorizarBusquedaDeportista:", err);
    return res.status(500).json({
      error: "Error interno",
      detalle: "No pudimos verificar tus permisos.",
    });
  }
}

module.exports = AutorizarBusquedaDeportista;