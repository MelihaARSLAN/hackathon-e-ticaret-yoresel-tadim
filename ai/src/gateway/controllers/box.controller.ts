import type { Request, Response, NextFunction } from 'express'
import { boxBodySchema } from '../validation/schemas.js'
import { buildAiTasteBox } from '../services/tasteBox.service.js'

export async function postBox(req: Request, res: Response, next: NextFunction) {
  try {
    const body = boxBodySchema.parse(req.body)
    const result = await buildAiTasteBox({
      ...body,
      diet: body.diet || undefined,
    })
    res.json(result)
  } catch (e) {
    next(e)
  }
}
