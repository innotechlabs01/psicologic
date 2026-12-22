import dotenv from 'dotenv';
import { createClient } from '@libsql/client';

dotenv.config();

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

/**
 * Menú por defecto de psicólogo (mismo que src/lib/turso/Header/default-menu.ts).
 * Incluye el módulo "Juegos" con sus 3 subitems activos: cartas, miedo, emociones.
 */
const DEFAULT_PSYCHOLOGIST_MENU = [
  { id: 1, name: 'users', slug: 'users', nametext: 'Pacientes', status: true },
  { id: 2, name: 'agenda', slug: 'agenda', nametext: 'Agenda', status: true },
  { id: 3, name: 'Historia Clinica', slug: 'history', nametext: 'Historia Clínica', status: true },
  {
    id: 4,
    name: 'Juego',
    slug: 'juego',
    nametext: 'Juegos',
    status: true,
    subItem: [
      { id: 1, name: 'cartas', slug: 'cartas', nametext: 'Cartas', status: true },
      { id: 2, name: 'miedo', slug: 'miedo', nametext: 'Superar Miedos', status: true },
      { id: 3, name: 'emociones', slug: 'emociones', nametext: 'Emociones', status: true },
    ],
  },
  { id: 5, name: 'payment', slug: 'payment', nametext: 'Pagos', status: true },
  { id: 6, name: 'message', slug: 'message', nametext: 'Mensajes', status: true },
  { id: 7, name: 'feedback', slug: 'feedback', nametext: 'Feedback', status: true },
  { id: 9, name: 'lectura', slug: 'lectura', nametext: 'Lectura', status: false },
  {
    id: 8,
    name: 'Configuraciones',
    slug: 'settings',
    nametext: 'Configuraciones',
    status: true,
    subItem: [
      { id: 1, name: 'template', slug: 'template', nametext: 'Plantillas', status: true },
      { id: 2, name: 'config_agend', slug: 'config_agend', nametext: 'Config. Horario', status: false },
    ],
  },
];

async function main() {
  // 1. Obtener todos los psicólogos (no admin)
  const users = await db.execute({
    sql: `SELECT id, clerk_user_id, email FROM usuarios WHERE role IS NULL OR role != 'org:admin'`,
  });

  let seeded = 0;
  let skipped = 0;

  for (const row of users.rows as Array<{ id: number; clerk_user_id: string; email: string }>) {
    const uid = row.id;

    // 2. Verificar si ya tiene registro activo en user_games
    const existing = await db.execute({
      sql: `SELECT id FROM user_games WHERE userId = ? AND status = 1 LIMIT 1`,
      args: [uid],
    });

    if (existing.rows && existing.rows.length > 0) {
      skipped++;
      continue;
    }

    // 3. Insertar registro con menú por defecto (incluye los 3 juegos activos)
    const serialized = JSON.stringify({ menu: DEFAULT_PSYCHOLOGIST_MENU });
    await db.execute({
      sql: `INSERT INTO user_games (userId, menu, status) VALUES (?, ?, 1)`,
      args: [uid, serialized],
    });
    seeded++;
    console.log(`✅ Seed: psicólogo id=${uid} (${row.clerk_user_id})`);
  }

  console.log(`\nResumen: ${seeded} psicólogos sembrados, ${skipped} ya tenían registro.`);
}

main().catch((err) => {
  console.error('❌ Error en seed-psychologist-games:', err);
  process.exit(1);
});
