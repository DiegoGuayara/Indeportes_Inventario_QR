import { Router } from 'express'
import { createAsset, deleteAsset, listAssets, updateAsset } from './asset.controller.js'
import { qrImageUpload } from './asset.upload.js'

export const assetRouter = Router()
assetRouter.get('/', listAssets)
assetRouter.post('/', qrImageUpload.single('qrImage'), createAsset)
assetRouter.put('/:id', qrImageUpload.single('qrImage'), updateAsset)
assetRouter.delete('/:id', deleteAsset)
