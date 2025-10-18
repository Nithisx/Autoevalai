// controllers/notesController.js
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const pool = require('../Config/Config');
const UploadsModel = require('../Model/Uploads');
const ClassesModel = require('../Model/Class');
const { BASE_NOTES_DIR } = require('../Middleware/Notesuploadmiddleware');

const RAG_ENDPOINT = process.env.RAG_NOTES_ENDPOINT || 'http://localhost:5000/api/notes'; // override via .env if needed

console.log("RAG_ENDPOINT:", RAG_ENDPOINT);

const notesController = {
  // POST /api/sections/:sectionId/exams/:examId/subjects/:subjectId/notes
  async uploadNotesPdf(req, res, next) {
    try {
      const uploader = req.user; // { user_id, role, ... }
      const { sectionId, examId, subjectId } = req.params;

      // Validate section exists
      const section = await ClassesModel.getSectionById(sectionId);
      if (!section) return res.status(404).json({ error: 'Section not found' });

      // Authorization: principal allowed; teacher must be assigned
      if (uploader.role === 'teacher') {
        const assigned = await ClassesModel.isTeacherAssigned(uploader.user_id, section.class_id, sectionId);
        if (!assigned) return res.status(403).json({ error: 'Forbidden: you are not assigned to this section' });
      } else if (uploader.role !== 'principal' && uploader.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden: only principal/assigned teacher can upload notes' });
      }

      // multer should have placed file in req.file
      if (!req.file) return res.status(400).json({ error: 'No file uploaded. Field name must be "file"' });

      // Save upload metadata in DB (uploads + uploaded_pages). Use a DB transaction for safety.
      const client = await pool.connect();
      let uploadRow, pageRow;
      try {
        await client.query('BEGIN');

        // Create uploads row (file_type = 'notes_pdf')
        uploadRow = await UploadsModel.createUpload({
          uploader_id: uploader.user_id,
          exam_id: examId,
          file_name: req.file.originalname,
          storage_path: req.file.path,
          file_type: 'notes_pdf'
        }, client);

        // We still create an uploaded_pages row (page_number = 1) for consistency
        pageRow = await UploadsModel.createUploadedPage({
          upload_id: uploadRow.upload_id,
          page_number: 1,
          storage_path: req.file.path,
          ocr_text: null
        }, client);

        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        // cleanup file saved on disk
        try { if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path); } catch(e) {}
        throw err;
      } finally {
        client.release();
      }

      // Now call the RAG model API with multipart/form-data: file + fields
      // Build form-data
      const form = new FormData();
      form.append('file', fs.createReadStream(req.file.path));
      // include metadata fields expected by your RAG model
      form.append('class_id', String(section.class_id));
      form.append('section_id', String(sectionId));
      form.append('exam_id', String(examId));
      form.append('subject_id', String(subjectId));
      form.append('upload_id', String(uploadRow.upload_id));
      form.append('filename', req.file.originalname);

      let ragResponse = null;
      try {
        const headers = form.getHeaders();
        // optional: include an API key header if your RAG API requires it
        const axiosResp = await axios.post(RAG_ENDPOINT, form, {
          headers,
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
          timeout: 60_000 // 60s - tune as needed
        });
        ragResponse = {
          status: axiosResp.status,
          data: axiosResp.data
        };
      } catch (err) {
        // RAG call failed — continue but return warning
        ragResponse = {
          error: true,
          message: err.message,
          // include more info if available
          status: err.response ? err.response.status : null,
          responseData: err.response ? err.response.data : null
        };
      }

      // Return created upload metadata and rag response status
      return res.status(201).json({
        message: 'Notes PDF uploaded',
        upload: uploadRow,
        uploaded_page: pageRow,
        rag_call: ragResponse
      });
    } catch (err) {
      next(err);
    }
  },

  // GET notes for an exam/section/subject
  // GET /api/sections/:sectionId/exams/:examId/subjects/:subjectId/notes
  async listNotes(req, res, next) {
    try {
      const { sectionId, examId, subjectId } = req.params;

      // Query uploads table for exam_id and file_type = 'notes_pdf'
      const { rows } = await pool.query(
        `SELECT upload_id, uploader_id, exam_id, filename, storage_path, file_type, uploaded_at
         FROM uploads
         WHERE exam_id = $1 AND file_type = 'notes_pdf'
         ORDER BY uploaded_at DESC`,
         [examId]
      );
      // If you need to filter by subject_id you'd need to store subject_id in uploads table (not present in original schema).
      // For now we return per exam; clients can match subject if required.
      return res.json({ notes: rows });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = notesController;
