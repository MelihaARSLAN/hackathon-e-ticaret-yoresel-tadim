import type { Response } from 'express'
import { z } from 'zod'
import type { AdminRequest } from '../middleware/auth.middleware.js'
import { login, logout } from '../auth.js'
import { getDashboardAnalytics, getLiveSales } from '../services/dashboard.service.js'
import * as crud from '../services/crud.service.js'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
})

export function postLogin(req: AdminRequest, res: Response): void {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid credentials payload' })
    return
  }
  const result = login(parsed.data.email, parsed.data.password)
  if (!result) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }
  res.json(result)
}

export function postLogout(req: AdminRequest, res: Response): void {
  if (req.adminUser) logout(req.adminUser.id)
  res.json({ ok: true })
}

export function getMe(req: AdminRequest, res: Response): void {
  res.json({ user: req.adminUser })
}

export function getDashboard(_req: AdminRequest, res: Response): void {
  res.json(getDashboardAnalytics())
}

export function getLiveSalesHandler(_req: AdminRequest, res: Response): void {
  res.json({ sales: getLiveSales(25) })
}

function queryParams(req: AdminRequest) {
  return {
    page: Number(req.query.page) || 1,
    pageSize: Number(req.query.pageSize) || 20,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    status: typeof req.query.status === 'string' ? req.query.status : undefined,
  }
}

export function getOrders(req: AdminRequest, res: Response): void {
  res.json(crud.listOrders(queryParams(req)))
}

export function patchOrder(req: AdminRequest, res: Response): void {
  const status = z.enum(['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled']).optional().parse(req.body?.status)
  const updated = crud.updateOrder(String(req.params.id), { status })
  if (!updated) {
    res.status(404).json({ error: 'Order not found' })
    return
  }
  res.json(updated)
}

export function getRefunds(req: AdminRequest, res: Response): void {
  res.json(crud.listRefunds(queryParams(req)))
}

export function patchRefund(req: AdminRequest, res: Response): void {
  const status = z.enum(['pending', 'approved', 'rejected', 'processed']).parse(req.body?.status)
  const updated = crud.updateRefund(String(req.params.id), status)
  if (!updated) {
    res.status(404).json({ error: 'Refund not found' })
    return
  }
  res.json(updated)
}

export function getSellers(req: AdminRequest, res: Response): void {
  res.json(crud.listSellers(queryParams(req)))
}

export function patchSeller(req: AdminRequest, res: Response): void {
  const status = z.enum(['pending', 'approved', 'rejected', 'suspended']).parse(req.body?.status)
  const updated = crud.updateSeller(String(req.params.id), status)
  if (!updated) {
    res.status(404).json({ error: 'Seller not found' })
    return
  }
  res.json(updated)
}

export function getFraud(req: AdminRequest, res: Response): void {
  res.json(crud.listFraud(queryParams(req)))
}

export function patchFraud(req: AdminRequest, res: Response): void {
  const status = z.enum(['open', 'investigating', 'resolved', 'false_positive']).parse(req.body?.status)
  const updated = crud.updateFraud(String(req.params.id), status)
  if (!updated) {
    res.status(404).json({ error: 'Alert not found' })
    return
  }
  res.json(updated)
}

export function getUsers(req: AdminRequest, res: Response): void {
  res.json(crud.listUsers(queryParams(req)))
}

export function patchUserBan(req: AdminRequest, res: Response): void {
  const body = z.object({ banned: z.boolean(), banReason: z.string().optional() }).parse(req.body)
  const updated = crud.banUser(String(req.params.id), body.banned, body.banReason)
  if (!updated) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json(updated)
}

export function getCampaigns(req: AdminRequest, res: Response): void {
  res.json(crud.listCampaigns(queryParams(req)))
}

export function postCampaign(req: AdminRequest, res: Response): void {
  const data = z
    .object({
      name: z.string(),
      code: z.string(),
      discountPercent: z.number(),
      minOrder: z.number(),
      startsAt: z.string(),
      endsAt: z.string(),
      active: z.boolean(),
    })
    .parse(req.body)
  res.status(201).json(crud.createCampaign(data))
}

export function patchCampaign(req: AdminRequest, res: Response): void {
  const updated = crud.updateCampaign(String(req.params.id), req.body ?? {})
  if (!updated) {
    res.status(404).json({ error: 'Campaign not found' })
    return
  }
  res.json(updated)
}

export function deleteCampaign(req: AdminRequest, res: Response): void {
  if (!crud.deleteCampaign(String(req.params.id))) {
    res.status(404).json({ error: 'Campaign not found' })
    return
  }
  res.status(204).send()
}

export function getBanners(_req: AdminRequest, res: Response): void {
  res.json({ items: crud.listBanners() })
}

export function postBanner(req: AdminRequest, res: Response): void {
  const data = z
    .object({
      title: z.string(),
      subtitle: z.string(),
      imageUrl: z.string().url(),
      link: z.string(),
      position: z.enum(['hero', 'sidebar', 'footer']),
      active: z.boolean(),
      sortOrder: z.number(),
    })
    .parse(req.body)
  res.status(201).json(crud.createBanner(data))
}

export function patchBanner(req: AdminRequest, res: Response): void {
  const updated = crud.updateBanner(String(req.params.id), req.body ?? {})
  if (!updated) {
    res.status(404).json({ error: 'Banner not found' })
    return
  }
  res.json(updated)
}

export function deleteBanner(req: AdminRequest, res: Response): void {
  if (!crud.deleteBanner(String(req.params.id))) {
    res.status(404).json({ error: 'Banner not found' })
    return
  }
  res.status(204).send()
}

export function getRoles(_req: AdminRequest, res: Response): void {
  res.json({ items: crud.listRoles() })
}

export function patchRole(req: AdminRequest, res: Response): void {
  const permissions = z.array(z.string()).parse(req.body?.permissions) as import('../types.js').Permission[]
  const updated = crud.updateRolePermissions(String(req.params.id), permissions)
  if (!updated) {
    res.status(404).json({ error: 'Role not found' })
    return
  }
  res.json(updated)
}

export function getTickets(req: AdminRequest, res: Response): void {
  res.json(crud.listTickets(queryParams(req)))
}

export function patchTicket(req: AdminRequest, res: Response): void {
  const updated = crud.updateTicket(String(req.params.id), req.body ?? {})
  if (!updated) {
    res.status(404).json({ error: 'Ticket not found' })
    return
  }
  res.json(updated)
}

export function getExport(req: AdminRequest, res: Response): void {
  const entity = String(req.params.entity)
  const q = queryParams(req)
  let rows: Record<string, unknown>[] = []
  let columns: string[] = []

  if (entity === 'orders') {
    const data = crud.listOrders({ ...q, pageSize: 1000 })
    rows = data.items as unknown as Record<string, unknown>[]
    columns = ['orderNumber', 'customerName', 'total', 'status', 'shippingCity', 'createdAt']
  } else if (entity === 'refunds') {
    const data = crud.listRefunds({ ...q, pageSize: 1000 })
    rows = data.items as unknown as Record<string, unknown>[]
    columns = ['orderNumber', 'customerName', 'amount', 'status', 'reason', 'createdAt']
  } else if (entity === 'users') {
    const data = crud.listUsers({ ...q, pageSize: 1000 })
    rows = data.items as unknown as Record<string, unknown>[]
    columns = ['name', 'email', 'ordersCount', 'totalSpent', 'banned', 'createdAt']
  } else {
    res.status(400).json({ error: 'Unknown export entity' })
    return
  }

  const csv = crud.toCsv(rows, columns)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${entity}-${Date.now()}.csv"`)
  res.send('\uFEFF' + csv)
}
