import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { requireAdminAuth, requirePermission } from '../middleware/auth.middleware.js'
import * as ctrl from '../controllers/admin.controller.js'

const loginLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  message: { error: 'Too many login attempts' },
})

export const adminRouter = Router()

adminRouter.post('/auth/login', loginLimiter, ctrl.postLogin)
adminRouter.post('/auth/logout', requireAdminAuth, ctrl.postLogout)
adminRouter.get('/auth/me', requireAdminAuth, ctrl.getMe)

adminRouter.get('/dashboard', requireAdminAuth, requirePermission('dashboard.view'), ctrl.getDashboard)
adminRouter.get('/dashboard/live-sales', requireAdminAuth, requirePermission('dashboard.view'), ctrl.getLiveSalesHandler)

adminRouter.get('/orders', requireAdminAuth, requirePermission('orders.read'), ctrl.getOrders)
adminRouter.patch('/orders/:id', requireAdminAuth, requirePermission('orders.write'), ctrl.patchOrder)

adminRouter.get('/refunds', requireAdminAuth, requirePermission('refunds.read'), ctrl.getRefunds)
adminRouter.patch('/refunds/:id', requireAdminAuth, requirePermission('refunds.write'), ctrl.patchRefund)

adminRouter.get('/sellers', requireAdminAuth, requirePermission('sellers.read'), ctrl.getSellers)
adminRouter.patch('/sellers/:id', requireAdminAuth, requirePermission('sellers.approve'), ctrl.patchSeller)

adminRouter.get('/fraud', requireAdminAuth, requirePermission('fraud.read'), ctrl.getFraud)
adminRouter.patch('/fraud/:id', requireAdminAuth, requirePermission('fraud.write'), ctrl.patchFraud)

adminRouter.get('/users', requireAdminAuth, requirePermission('users.read'), ctrl.getUsers)
adminRouter.patch('/users/:id/ban', requireAdminAuth, requirePermission('users.ban'), ctrl.patchUserBan)

adminRouter.get('/campaigns', requireAdminAuth, requirePermission('campaigns.read'), ctrl.getCampaigns)
adminRouter.post('/campaigns', requireAdminAuth, requirePermission('campaigns.write'), ctrl.postCampaign)
adminRouter.patch('/campaigns/:id', requireAdminAuth, requirePermission('campaigns.write'), ctrl.patchCampaign)
adminRouter.delete('/campaigns/:id', requireAdminAuth, requirePermission('campaigns.write'), ctrl.deleteCampaign)

adminRouter.get('/banners', requireAdminAuth, requirePermission('banners.read'), ctrl.getBanners)
adminRouter.post('/banners', requireAdminAuth, requirePermission('banners.write'), ctrl.postBanner)
adminRouter.patch('/banners/:id', requireAdminAuth, requirePermission('banners.write'), ctrl.patchBanner)
adminRouter.delete('/banners/:id', requireAdminAuth, requirePermission('banners.write'), ctrl.deleteBanner)

adminRouter.get('/roles', requireAdminAuth, requirePermission('roles.read'), ctrl.getRoles)
adminRouter.patch('/roles/:id', requireAdminAuth, requirePermission('roles.write'), ctrl.patchRole)

adminRouter.get('/tickets', requireAdminAuth, requirePermission('tickets.read'), ctrl.getTickets)
adminRouter.patch('/tickets/:id', requireAdminAuth, requirePermission('tickets.write'), ctrl.patchTicket)

adminRouter.get('/export/:entity', requireAdminAuth, requirePermission('analytics.export'), ctrl.getExport)
