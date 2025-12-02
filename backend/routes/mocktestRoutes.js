import express from "express";
import {
  createMockTest,
  getMockTestById,
  updateMockTest,      // ✅ Critical for Edit Page
  deleteMockTest,
  togglePublish,
  
  // Lists & Filters
  getFilteredMocktests,
  getMocktestsByCategory,
  getPublishedMockTests,
  
  // Questions
  addQuestion,
  bulkUploadQuestions,
  createGlobalQuestion,
  
  // Passages
  addPassageWithChildren, // ✅ Merged into main import
  getPassagesByCategory,
  
  // Exam Taking (From your controller file)
  startTestAttempt,
  loadExamPaper,
  submitMockTest
} from "../controllers/mockTestController.js";

import { isAuth } from "../middleware/isAuth.js";

// ✅ FIXED: Correct Import Destructuring
import { 
  uploadFile, 
  uploadQuestionImages, 
  uploadImage, 
  uploadAny 
} from "../middleware/upload.js";

const router = express.Router();

/* ============================================================
   1️⃣ STATIC GET ROUTES (MUST BE DEFINED BEFORE /:id)
   ============================================================ */
// Filtered list (Admin)
router.get("/filter", getFilteredMocktests);

// Get by Category (Admin/Public)
router.get("/category", getMocktestsByCategory);

// Published list (Student)
router.get("/published/list", getPublishedMockTests);

// Passage Questions
router.get("/categories/questions/passages", getPassagesByCategory);


/* ============================================================
   2️⃣ EXAM TAKING ROUTES
   ============================================================ */
// Start a new attempt
router.post("/attempt/start", isAuth, startTestAttempt);

// Load the exam paper for a specific attempt
router.get("/attempt/:attemptId/paper", isAuth, loadExamPaper);


/* ============================================================
   3️⃣ ADMIN: CREATE & UPDATE MOCKTESTS
   ============================================================ */

// Create New MockTest
router.post("/", isAuth, uploadImage.single("thumbnail"), createMockTest);

// ✅ FIXED: Update MockTest (Must use middleware to parse FormData)
// Using .single("thumbnail") ensures req.file is populated correctly for the controller
router.put("/:id", isAuth, uploadImage.single("thumbnail"), updateMockTest);

// Toggle Publish Status
router.put("/:id/publish", isAuth, togglePublish);

// Delete MockTest
router.delete("/:id", isAuth, deleteMockTest);


/* ============================================================
   4️⃣ QUESTION MANAGEMENT
   ============================================================ */

// Create Global Question (Independent of MockTest)
router.post("/questions", isAuth, uploadQuestionImages, createGlobalQuestion);

// Add Single Question to specific MockTest
router.post("/:id/questions", isAuth, uploadQuestionImages, addQuestion);

// Bulk Upload (CSV/Excel)
router.post(
  "/:id/questions/bulk-upload",
  isAuth,
  uploadFile.single("file"),
  bulkUploadQuestions
);

// Add Passage with Child Questions
router.post("/:id/questions/passage-bulk", isAuth, uploadAny, addPassageWithChildren);


/* ============================================================
   5️⃣ STUDENT: SUBMIT
   ============================================================ */
router.post("/:id/submit", isAuth, submitMockTest);


/* ============================================================
   6️⃣ GET SINGLE ID (CATCH-ALL)
   ============================================================ */
// ⚠️ This must be the LAST GET route to avoid blocking other paths
router.get("/:id", getMockTestById);


export default router;