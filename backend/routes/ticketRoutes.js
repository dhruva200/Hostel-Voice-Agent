import { Router } from "express";
import { listTickets } from "../controllers/ticketController.js";

const router = Router();

router.get("/tickets", listTickets);

export default router;
