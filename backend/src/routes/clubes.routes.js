// routes/clubes.routes.js
const { Router } = require("express");
const ctrl = require("../controller/clubes.controller");

const AuthMiddleware            = require("../middlewares/AuthMiddleware");
const ValidateUuidParam         = require("../middlewares/ValidateUuidParam");
const RequireSuperAdmin         = require("../middlewares/RequireSuperAdmin");
const AutorizarAccesoClub       = require("../middlewares/AutorizarAccesoClub");
const AutorizarAccesoUsuario    = require("../middlewares/AutorizarAccesoUsuario");

const router = Router();

// Listado de clubes donde el usuario está vinculado.
// Solo el propio usuario (o un super admin) puede consultarlo.
router.get(
  "/por-usuario/:uuid",
  AuthMiddleware,
  ValidateUuidParam("uuid"),
  AutorizarAccesoUsuario,
  ctrl.listarClubesPorUsuario
);

// Listado completo de clubes activos — solo super admin (payload muy sensible).
router.get(
  "/",
  AuthMiddleware,
  RequireSuperAdmin,
  ctrl.listarClubes
);

// Detalle de un club — solo staff de ESE club o super admin.
router.get(
  "/:uuid",
  AuthMiddleware,
  ValidateUuidParam("uuid"),
  AutorizarAccesoClub(["ADMIN_CLUB", "COACH_CLUB"]),
  ctrl.buscarPorUuid
);

// Registrar un club — solo super admin.
router.post(
  "/",
  AuthMiddleware,
  RequireSuperAdmin,
  ctrl.registrar
);

// Actualizar parcialmente un club — solo admin de ESE club o super admin.
router.patch(
  "/:uuid",
  AuthMiddleware,
  ValidateUuidParam("uuid"),
  AutorizarAccesoClub(["ADMIN_CLUB"]),
  ctrl.actualizar
);

// Eliminar lógicamente un club — solo super admin (acción destructiva).
router.delete(
  "/:uuid",
  AuthMiddleware,
  ValidateUuidParam("uuid"),
  RequireSuperAdmin,
  ctrl.eliminar
);

module.exports = router;