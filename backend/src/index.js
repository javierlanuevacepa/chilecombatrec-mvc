require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const pool = require("./config/db");
const manejadorErrores = require("./middlewares/manejadorErrores");

// =====================================================
// ROUTES
// =====================================================
const usuariosRoutes = require("./routes/usuarios.routes");
const coachesRoutes = require("./routes/coaches.routes");
const deportistasRoutes = require("./routes/deportistas.routes");
const clubesRoutes = require("./routes/clubes.routes");
const disciplinasRoutes = require("./routes/disciplinas.routes");
const superadminRoutes = require("./routes/superadmin.routes");
const busquedaCombateRoutes = require("./routes/busqueda.combate.routes");

// =====================================================
// CONFIG
// =====================================================

const app = express();

const PUERTO = process.env.PORT || 4000;
const VERSION = process.env.API_VERSION || "v1";

// =====================================================
// START
// =====================================================

async function iniciar() {
  // Falla rápido si la base de datos no responde
  await pool.query("SELECT 1");
  console.log("Conectado a MySQL");

  // ===================================================
  // MIDDLEWARES
  // ===================================================

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    })
  );

  app.use(morgan("dev"));
  app.use(express.json());

  // ===================================================
  // API ROUTES
  // ===================================================

  app.use(`/api/${VERSION}/usuarios`, usuariosRoutes);
  app.use(`/api/${VERSION}/coaches`, coachesRoutes);
  app.use(`/api/${VERSION}/deportistas`, deportistasRoutes);
  app.use(`/api/${VERSION}/clubes`, clubesRoutes);
  app.use(`/api/${VERSION}/disciplinas`, disciplinasRoutes);
  app.use(`/api/${VERSION}/superadmin`, superadminRoutes);
  app.use(`/api/${VERSION}/busqueda-combate`, busquedaCombateRoutes);

  // Cualquier /api que no exista responde JSON
  app.use("/api", (req, res) => {
    res.status(404).json({ ok: false, mensaje: "Ruta no encontrada" });
  });

  // ===================================================
  // ERROR HANDLER
  // ===================================================

  app.use(manejadorErrores);

  // ===================================================
  // SERVER
  // ===================================================

  const server = app.listen(PUERTO, "0.0.0.0", () => {
    console.log(`API ejecutándose en puerto ${PUERTO}`);
  });

  // Cierre ordenado
  const cerrar = () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on("SIGINT", cerrar);
  process.on("SIGTERM", cerrar);
}

iniciar().catch((error) => {
  console.error("Error iniciando la aplicación:", error);
  process.exit(1);
});