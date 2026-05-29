import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import usersRouter from "./users.js";
import webhookRouter from "./webhook.js";
import adminRouter from "./admin.js";
import paymentsRouter from "./payments.js";
import messagesRouter from "./messages.js";
import settingsRouter from "./settings.js";
import couponsRouter from "./coupons.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/webhook", webhookRouter);
router.use("/admin", adminRouter);
router.use("/payments", paymentsRouter);
router.use("/messages", messagesRouter);
router.use("/settings", settingsRouter);
router.use("/coupons", couponsRouter);

export default router;
