import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { CreateUserBody, UpdateUserBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const userId = req.session.userId;
  if (!userId) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user || !user.isAdmin) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  next();
}

router.use("/admin", requireAdmin);

router.get("/admin/users", async (_req, res) => {
  const users = await db.select().from(usersTable).orderBy(usersTable.id);
  res.json(
    users.map((u) => ({
      id: u.id,
      username: u.username,
      balance: Number(u.balance),
      isAdmin: u.isAdmin,
      createdAt: u.createdAt.toISOString(),
    })),
  );
});

router.post("/admin/users", async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos" });
    return;
  }
  const { username, password, balance, isAdmin } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (existing.length > 0) {
    res.status(400).json({ error: "El usuario ya existe" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const [u] = await db
    .insert(usersTable)
    .values({
      username,
      passwordHash,
      balance: Number(balance).toFixed(2),
      isAdmin: !!isAdmin,
    })
    .returning();
  if (!u) {
    res.status(500).json({ error: "Error creando usuario" });
    return;
  }
  res.json({
    id: u.id,
    username: u.username,
    balance: Number(u.balance),
    isAdmin: u.isAdmin,
    createdAt: u.createdAt.toISOString(),
  });
});

router.patch("/admin/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos" });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (parsed.data.password !== undefined) {
    updates.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  }
  if (parsed.data.balance !== undefined) {
    updates.balance = Number(parsed.data.balance).toFixed(2);
  }
  if (parsed.data.isAdmin !== undefined) {
    updates.isAdmin = !!parsed.data.isAdmin;
  }
  const [u] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();
  if (!u) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  res.json({
    id: u.id,
    username: u.username,
    balance: Number(u.balance),
    isAdmin: u.isAdmin,
    createdAt: u.createdAt.toISOString(),
  });
});

router.delete("/admin/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  if (req.session.userId === id) {
    res.status(400).json({ error: "No podés eliminar tu propia cuenta" });
    return;
  }
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ ok: true });
});

export default router;
