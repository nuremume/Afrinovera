import { Router, type Request, type Response } from 'express';
import type { AfrinoveraRepositories } from '../../repositories/types.ts';
import { requirePermission } from '../../security.ts';

export function registerAdminOverviewRoutes(router: Router, repos: AfrinoveraRepositories): void {
  const staffReadGuard = requirePermission(
    'projects:read_all',
    'inquiries:read',
    'requests:read',
    'quotations:read',
    'cms:manage',
    'analytics:read',
    'support:read'
  );

  const overviewHandler = (_req: Request, res: Response) => {
    res.json(repos.admin.getOverview());
  };

  router.get('/overview', staffReadGuard, overviewHandler);
  router.get('/dashboard', staffReadGuard, overviewHandler);

  router.get('/leads', requirePermission('inquiries:read', 'requests:read'), (_req, res) => {
    res.json(repos.admin.getLeads());
  });

  router.get('/customers', requirePermission('clients:read'), (_req, res) => {
    res.json({ customers: repos.admin.getCustomers() });
  });

  router.get('/projects', requirePermission('projects:read_all'), (_req, res) => {
    res.json({ projects: repos.admin.getProjects() });
  });

  router.get('/quotations', requirePermission('quotations:read'), (_req, res) => {
    res.json({ quotations: repos.admin.getQuotations() });
  });

  router.get('/users', requirePermission('settings:manage', 'clients:manage'), (_req, res) => {
    res.json({ users: repos.admin.getUsers() });
  });
}
