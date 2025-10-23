// Model/TeacherAnswers.js
const pool = require("../Config/Config");

const TeacherAnswersModel = {
  /**
   * Insert a teacher answers row.
   * If client is provided, uses the given client (transaction support).
   * data: { exam_id, section_id, subject_id, uploader_id, total_marks, answers }
   */
  async createTeacherAnswer(data, client = null) {
    const sql = `
      INSERT INTO teacher_answers
        (exam_id, section_id, subject_id, uploader_id, total_marks, answers)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    const params = [
      data.exam_id,
      data.section_id,
      data.subject_id,
      data.uploader_id || null,
      data.total_marks || null,
      data.answers,
    ];

    if (client) {
      const { rows } = await client.query(sql, params);
      return rows[0];
    } else {
      const { rows } = await pool.query(sql, params);
      return rows[0];
    }
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM teacher_answers WHERE teacher_answer_id = $1 LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  async listByExamSectionSubject(examId, sectionId, subjectId) {
    const { rows } = await pool.query(
      `SELECT * FROM teacher_answers
       WHERE exam_id = $1 AND section_id = $2 AND subject_id = $3
       ORDER BY created_at DESC`,
      [examId, sectionId, subjectId]
    );
    return rows;
  },
};

module.exports = TeacherAnswersModel;
