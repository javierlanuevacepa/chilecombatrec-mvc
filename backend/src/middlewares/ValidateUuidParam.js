const { validate: isUuid } = require("uuid");

/**
 * Middleware factory que valida que un parámetro sea un UUID válido.
 *
 * Uso:
 *   ValidateUuidParam("id")                                      // path, obligatorio
 *   ValidateUuidParam("disciplinaUuid", { from: "query", optional: true })  // query opcional
 *
 * @param {string} key   Nombre del parámetro a validar.
 * @param {{ from?: "params"|"query"|"body", optional?: boolean }} opts
 */
function ValidateUuidParam(key, { from = "params", optional = false } = {}) {
  return function validateUuidParam(req, res, next) {
    const raw = req[from]?.[key];
    const value = typeof raw === "string" ? raw.trim() : raw;

    // Caso: no vino
    if (value === undefined || value === null || value === "") {
      if (optional) return next();
      return res.status(400).json({
        error: "Parámetro faltante",
        detalle: `El parámetro "${key}" es obligatorio.`,
      });
    }

    // Caso: vino pero no es UUID
    if (!isUuid(value)) {
      return res.status(400).json({
        error: "UUID inválido",
        detalle: `El parámetro "${key}" debe tener formato UUID válido.`,
      });
    }

    next();
  };
}

module.exports = ValidateUuidParam;