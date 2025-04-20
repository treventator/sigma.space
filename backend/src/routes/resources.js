const express = require('express');
const router = express.Router();
const resourcesController = require('../controllers/resourcesController');

// เพิ่ม resource ใหม่
router.post('/', resourcesController.createResource);
// ดู resource ทั้งหมด
router.get('/', resourcesController.getResources);
// ดู resource เดียว
router.get('/:resourceId', resourcesController.getResourceById);
// แก้ไข resource
router.put('/:resourceId', resourcesController.updateResource);
// ลบ resource
router.delete('/:resourceId', resourcesController.deleteResource);

module.exports = router;