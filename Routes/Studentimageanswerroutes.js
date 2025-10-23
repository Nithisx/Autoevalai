// Routes/Studentimageanswerroutes.js
const express = require("express");
const router = express.Router();
const StudentImageAnswerController = require("../Controllers/Studentimageanswercontroller");
const authenticate = require("../Middleware/Authmiddleware");

const { upload } = require("../Middleware/Uploadmiddleware");

// Store multiple image answers (accepts files)
router.post(
  "/studentimageanswers",
  authenticate,
  upload.array("images", 10), // up to 10 images per request
  StudentImageAnswerController.createImageAnswer
);

// Get all image answers for a student in an exam/section/subject
router.get(
  "/studentimageanswers/:examId/:sectionId/:subjectId/:studentId",
  authenticate,
  StudentImageAnswerController.getStudentImageAnswers
);

// Get all image answers for an exam/section/subject
router.get(
  "/studentimageanswers/:examId/:sectionId/:subjectId",
  authenticate,
  StudentImageAnswerController.getAllImageAnswers
);

module.exports = router;
