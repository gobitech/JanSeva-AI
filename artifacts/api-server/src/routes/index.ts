import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profilesRouter from "./profiles";
import schemesRouter from "./schemes";
import matchSchemesRouter from "./matchSchemes";
import applicationsRouter from "./applications";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profilesRouter);
router.use(schemesRouter);
router.use(matchSchemesRouter);
router.use(applicationsRouter);
router.use(dashboardRouter);

export default router;
