import type { Response } from 'express'
import { z } from 'zod'
import type { SellerRequest } from '../middleware/auth.middleware.js'
import { sellerLogin, sellerLogout } from '../auth.js'
import * as svc from '../services/seller.service.js'

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(4) })

export function postLogin(req: SellerRequest, res: Response): void {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payload' })
    return
  }
  const result = sellerLogin(parsed.data.email, parsed.data.password)
  if (!result) {
    res.status(401).json({ error: 'Invalid credentials' })
    return
  }
  res.json(result)
}

export function postLogout(req: SellerRequest, res: Response): void {
  if (req.sellerUser) sellerLogout(req.sellerUser.id)
  res.json({ ok: true })
}

export function getMe(req: SellerRequest, res: Response): void {
  res.json({ user: req.sellerUser })
}

export function getDashboard(_req: SellerRequest, res: Response): void {
  res.json(svc.getDashboard())
}

export function getProducts(_req: SellerRequest, res: Response): void {
  res.json({ items: svc.listProducts() })
}

export function postProduct(req: SellerRequest, res: Response): void {
  const data = z
    .object({
      name: z.string(),
      slug: z.string(),
      category: z.string(),
      price: z.number(),
      stock: z.number(),
      sku: z.string(),
      status: z.enum(['active', 'draft', 'archived']),
      imageUrl: z.string(),
      description: z.string(),
    })
    .parse(req.body)
  res.status(201).json(svc.createProduct(data))
}

export function patchProduct(req: SellerRequest, res: Response): void {
  const updated = svc.updateProduct(String(req.params.id), req.body ?? {})
  if (!updated) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(updated)
}

export function postVariant(req: SellerRequest, res: Response): void {
  const data = z
    .object({ name: z.string(), sku: z.string(), price: z.number(), stock: z.number(), attributes: z.record(z.string()) })
    .parse(req.body)
  const v = svc.addVariant(String(req.params.productId), data)
  if (!v) {
    res.status(404).json({ error: 'Product not found' })
    return
  }
  res.status(201).json(v)
}

export function patchVariant(req: SellerRequest, res: Response): void {
  const v = svc.updateVariant(String(req.params.productId), String(req.params.variantId), req.body ?? {})
  if (!v) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(v)
}

export function patchStock(req: SellerRequest, res: Response): void {
  const { stock } = z.object({ stock: z.number() }).parse(req.body)
  const p = svc.updateStock(String(req.params.id), stock)
  if (!p) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(p)
}

export function getOrders(req: SellerRequest, res: Response): void {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined
  res.json({ items: svc.listOrders(status) })
}

export function patchOrder(req: SellerRequest, res: Response): void {
  const updated = svc.updateOrder(String(req.params.id), req.body ?? {})
  if (!updated) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(updated)
}

export function getCampaigns(_req: SellerRequest, res: Response): void {
  res.json({ items: svc.listCampaigns() })
}

export function postCampaign(req: SellerRequest, res: Response): void {
  const data = z
    .object({
      name: z.string(),
      discountPercent: z.number(),
      startsAt: z.string(),
      endsAt: z.string(),
      active: z.boolean(),
      productIds: z.array(z.string()),
    })
    .parse(req.body)
  res.status(201).json(svc.createCampaign(data))
}

export function getCoupons(_req: SellerRequest, res: Response): void {
  res.json({ items: svc.listCoupons() })
}

export function postCoupon(req: SellerRequest, res: Response): void {
  const data = z
    .object({
      code: z.string(),
      discountPercent: z.number(),
      minOrder: z.number(),
      usageLimit: z.number(),
      active: z.boolean(),
      expiresAt: z.string(),
    })
    .parse(req.body)
  res.status(201).json(svc.createCoupon(data))
}

export function getCommissions(_req: SellerRequest, res: Response): void {
  res.json({ items: svc.getCommissions(), rate: 0.12 })
}

export function getAiSuggestions(_req: SellerRequest, res: Response): void {
  res.json({ suggestions: svc.getSuggestions() })
}
