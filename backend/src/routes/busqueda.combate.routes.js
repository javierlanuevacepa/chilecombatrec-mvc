const { Router } = require("express");
const ctrl = require("../controller/busqueda.combate.controller");
const AuthMiddleware = require("../middlewares/AuthMiddleware");
const ValidateUuidParam = require("../middlewares/ValidateUuidParam");
const AutorizarBusquedaDeportista = require("../middlewares/AutorizarBusquedaDeportista");

const router = Router();

// Buscar candidatos de combate para un deportista.
// Query params opcionales: ?disciplinaUuid=<uuid>&limite=<1..100>
//
// `:deportistaUuid` = el deportista del PROPIO club (el que busca rival).
// Los rivales devueltos son SIEMPRE de otros clubes (excluirMismoClub
// en el repository lo garantiza).
router.get(
  "/:deportistaUuid",
  AuthMiddleware,
  ValidateUuidParam("deportistaUuid"),
  ValidateUuidParam("disciplinaUuid", { from: "query", optional: true }),
  AutorizarBusquedaDeportista,
  ctrl.buscarCandidatos
);

module.exports = router;