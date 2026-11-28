import { Router } from 'express';
import { getRepositories, type AfrinoveraRepositories } from '../repositories/index.ts';
import { authenticate } from '../security.ts';
import { registerAdminCmsRecruitmentRoutes } from './admin/cmsRecruitmentRoutes.ts';
import { registerAdminCrmRoutes } from './admin/crmRoutes.ts';
import { registerAdminOverviewRoutes } from './admin/overviewRoutes.ts';
import { registerAdminProjectsSupportRoutes } from './admin/projectsSupportRoutes.ts';
import { registerAdminSettingsUsersRoutes } from './admin/settingsUsersRoutes.ts';

export function createAdminRouter(repos: AfrinoveraRepositories = getRepositories()): Router {
  const router = Router();
  router.use(authenticate);

  registerAdminOverviewRoutes(router, repos);
  registerAdminCrmRoutes(router, repos);
  registerAdminProjectsSupportRoutes(router, repos);
  registerAdminCmsRecruitmentRoutes(router, repos);
  registerAdminSettingsUsersRoutes(router, repos);

  return router;
}
