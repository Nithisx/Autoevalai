// routes/teacherAnswersRoutes.js
const express = require("express");
const router = express.Router();
const teacherAnswersController = require("../Controllers/TeacherAnswersController");
const authMiddleware = require("../Middleware/Authmiddleware"); // assumes you have auth

// Create teacher answers (accepts JSON body)
router.post(
  "/sections/:sectionId/exams/:examId/subjects/:subjectId/teacher-answers",
  authMiddleware,
  teacherAnswersController.create
);

// List teacher answers for an exam/section/subject
router.get(
  "/sections/:sectionId/exams/:examId/subjects/:subjectId/teacher-answers",
  authMiddleware,
  teacherAnswersController.list
);

// Get single teacher answer by id
router.get(
  "/:id",
  authMiddleware,
  teacherAnswersController.getById
);

module.exports = router;
