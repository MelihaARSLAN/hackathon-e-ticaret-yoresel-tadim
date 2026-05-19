import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { requireSellerAuth } from '../middleware/auth.middleware.js'
import * as ctrl from '../controllers/seller.controller.js'

const loginLimiter = rateLimit({ windowMs: 60_000, max: 10, message: { error: 'Too many attempts' } })

export const sellerRouter = Router()

sellerRouter.post('/auth/login', loginLimiter, ctrl.postLogin)
sellerRouter.post('/auth/logout', requireSellerAuth, ctrl.postLogout)
sellerRouter.get('/auth/me', requireSellerAuth, ctrl.getMe)

sellerRouter.get('/dashboard', requireSellerAuth, ctrl.getDashboard)
sellerRouter.get('/products', requireSellerAuth, ctrl.getProducts)
sellerRouter.post('/products', requireSellerAuth, ctrl.postProduct)
sellerRouter.patch('/products/:id', requireSellerAuth, ctrl.patchProduct)
sellerRouter.patch('/products/:id/stock', requireSellerAuth, ctrl.patchStock)
sellerRouter.post('/products/:productId/variants', requireSellerAuth, ctrl.postVariant)
sellerRouter.patch('/products/:productId/variants/:variantId', requireSellerAuth, ctrl.patchVariant)

sellerRouter.get('/orders', requireSellerAuth, ctrl.getOrders)
sellerRouter.patch('/orders/:id', requireSellerAuth, ctrl.patchOrder)

sellerRouter.get('/campaigns', requireSellerAuth, ctrl.getCampaigns)
sellerRouter.post('/campaigns', requireSellerAuth, ctrl.postCampaign)
sellerRouter.get('/coupons', requireSellerAuth, ctrl.getCoupons)
sellerRouter.post('/coupons', requireSellerAuth, ctrl.postCoupon)

sellerRouter.get('/commissions', requireSellerAuth, ctrl.getCommissions)
sellerRouter.get('/ai/suggestions', requireSellerAuth, ctrl.getAiSuggestions)
