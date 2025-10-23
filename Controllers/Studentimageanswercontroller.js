// Controllers/Studentimageanswercontroller.js
const StudentImageAnswerModel = require("../Model/Studentimageanswermodel");

const StudentImageAnswerController = {
  /**
   * POST /api/studentimageanswers
   * Accepts multiple image URLs and stores them in the DB
   * Body: { exam_id, section_id, subject_id, student_id, image_urls: [url1, url2, ...] }
   */
  async createImageAnswer(req, res, next) {
    try {
      const { exam_id, section_id, subject_id, student_id } = req.body;
      if (!exam_id || !section_id || !subject_id || !student_id) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No images uploaded" });
      }
      // Store relative file paths
      const image_urls = req.files.map((f) => {
        // Save as relative to /uploads/answers/
        const rel = f.path.split("uploads")[1].replace(/\\/g, "/");
        return "/uploads" + rel;
      });
      const answer = await StudentImageAnswerModel.createImageAnswer({
        exam_id,
        section_id,
        subject_id,
        student_id,
        image_urls,
      });
      return res.status(201).json({ message: "Image answers stored", answer });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/studentimageanswers/:examId/:sectionId/:subjectId/:studentId
   * Get all image answers for a student in an exam/section/subject
   */
  async getStudentImageAnswers(req, res, next) {
    try {
      const { examId, sectionId, subjectId, studentId } = req.params;
      const answers =
        await StudentImageAnswerModel.listByExamSectionSubjectStudent(
          examId,
          sectionId,
          subjectId,
          studentId
        );
      return res.json({ answers });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/studentimageanswers/:examId/:sectionId/:subjectId
   * Get all image answers for an exam/section/subject
   */
  async getAllImageAnswers(req, res, next) {
    try {
      const { examId, sectionId, subjectId } = req.params;
      const answers = await StudentImageAnswerModel.listByExamSectionSubject(
        examId,
        sectionId,
        subjectId
      );
      return res.json({ answers });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = StudentImageAnswerController;
