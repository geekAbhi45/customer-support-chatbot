import { Router } from "express";
const r = Router();
r.get("/", (_, res) => res.json({ ok: true, service: "fde-support-api" }));
export default r;
