import { Router } from "express";

import { authMiddleware } from
        "../../middleware/auth.middleware.js";

import * as controller from
        "./knowledge-base.controller.js";

const router = Router();

router.use(authMiddleware);

router.post("/", controller.create);

router.get("/", controller.getAll);

router.get("/:id", controller.getById);

router.patch("/:id", controller.update);

router.delete("/:id", controller.remove);

export default router;