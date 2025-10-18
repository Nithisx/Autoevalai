// routes/classesRoutes.js
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const classesController = require("../Controllers/Classcontrollers");
const authMiddleware = require("../Middleware/Authmiddleware");
const requireRole = require("../Middleware/Rolemiddlewares");


// Create class (principal only)
router.post(
  '/',
  authMiddleware,
  requireRole('principal'),
  [
    body('name').notEmpty().withMessage('Class name is required'),
    body('grade').optional().isInt().withMessage('Grade must be integer'),
    body('sections').optional().isArray().withMessage('sections must be array of strings'),
    body('sections.*').optional().isString().trim().notEmpty().withMessage('Section name must be non-empty')
  ],
  classesController.createClass
);

// Create section for class
router.post(
  '/:classId/sections',
  authMiddleware,
  requireRole('principal'),
  [
    param('classId').isUUID().withMessage('Valid classId required'),
    body('name').notEmpty().withMessage('Section name required')
  ],
  classesController.createSection
);

// Get all classes with sections
router.get('/', authMiddleware, classesController.getClasses);

// Get sections for a class
router.get('/:classId/sections', authMiddleware, [param('classId').isUUID().withMessage('Valid classId required')], classesController.getSections);

module.exports = router;
