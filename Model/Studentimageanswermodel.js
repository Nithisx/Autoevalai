// Model/Studentimageanswermodel.js
const pool = require("../Config/Config");

const StudentImageAnswerModel = {
  /**
   * Insert a new student image answer
   * data: { exam_id, section_id, subject_id, student_id, image_urls }
   */
  async createImageAnswer(data, client = null) {
    const sql = `
      INSERT INTO student_image_answers
        (image_answer_id, exam_id, section_id, subject_id, student_id, image_urls)
      VALUES (COALESCE($1, uuid_generate_v4()), $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const params = [
      data.image_answer_id || null,
      data.exam_id,
      data.section_id,
      data.subject_id,
      data.student_id,
      JSON.stringify(data.image_urls || []),
    ];
    if (client) {
      const { rows } = await client.query(sql, params);
      return rows[0];
    } else {
      const { rows } = await pool.query(sql, params);
      return rows[0];
    }
  },

  /**
   * Get all image answers for a student in an exam/section/subject
   */
  async listByExamSectionSubjectStudent(
    examId,
    sectionId,
    subjectId,
    studentId
  ) {
    const sql = `
      SELECT * FROM student_image_answers
      WHERE exam_id = $1 AND section_id = $2 AND subject_id = $3 AND student_id = $4
      ORDER BY created_at DESC;
    `;
    const { rows } = await pool.query(sql, [
      examId,
      sectionId,
      subjectId,
      studentId,
    ]);
    return rows;
  },

  /**
   * Get all image answers for an exam/section/subject
   */
  async listByExamSectionSubject(examId, sectionId, subjectId) {
    const sql = `
      SELECT * FROM student_image_answers
      WHERE exam_id = $1 AND section_id = $2 AND subject_id = $3
      ORDER BY created_at DESC;
    `;
    const { rows } = await pool.query(sql, [examId, sectionId, subjectId]);
    return rows;
  },
};

module.exports = StudentImageAnswerModel;
