import express from 'express';
import {
    wingoPage1,
    wingoPage3,
    wingoPage5,
    wingoPage10,
    middlewareAdminController,
    totalJoin,
    wingoStats,
    previewNextResult,
    setNextResult
} from '../controllers/wingoController.js';

const router = express.Router();

// Wingo Admin Pages
router.get('/admin/manager/wingo', middlewareAdminController, wingoPage1);
router.get('/admin/manager/wingo/3', middlewareAdminController, wingoPage3);
router.get('/admin/manager/wingo/5', middlewareAdminController, wingoPage5);
router.get('/admin/manager/wingo/10', middlewareAdminController, wingoPage10);

// Wingo APIs
router.post('/api/wingo/total-join', totalJoin);
router.get('/api/wingo/stats', middlewareAdminController, wingoStats);

// Admin-only 10-second result preview & manual override
router.post('/api/wingo/admin/preview-result', middlewareAdminController, previewNextResult);
router.post('/api/wingo/admin/set-result', middlewareAdminController, setNextResult);

export default router;
