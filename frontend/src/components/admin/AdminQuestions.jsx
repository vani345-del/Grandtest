import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../../api/axios";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaUpload,
  FaBook,
  FaFeatherAlt,
  FaFileAlt,
  FaQuestionCircle,
  FaPlus,
  FaTrash
} from "react-icons/fa";
import { ClipLoader } from "react-spinners";

/* -----------------------------------------------
    INITIAL CHILD QUESTION STRUCTURE
------------------------------------------------*/
const initialOption = { text: "", imageFile: null };

// ✅ UPDATED: Now accepts a default negative mark
const initialChild = (defaultNegative = 0) => ({
  title: "",
  options: [{ ...initialOption }, { ...initialOption }, { ...initialOption }, { ...initialOption }],
  correctIndex: 0,
  marks: 1,
  negative: defaultNegative, // Auto-fill from MockTest settings
  difficulty: "medium",
});

/* -----------------------------------------------
    INITIAL FORM STATE
------------------------------------------------*/
// ✅ UPDATED: Now accepts a default negative mark
const getInitialFormState = (defaultCategory, defaultNegative = 0) => ({
  questionType: "mcq",
  title: "", 
  options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
  correct: [],
  correctManualAnswer: "",
  marks: 1,
  negative: defaultNegative, // Auto-fill from MockTest settings
  difficulty: "easy",
  category: defaultCategory || "",
  parentQuestionId: "",
  explanation: ""
});

export default function AdminQuestions() {
  const { id } = useParams();
  const navigate = useNavigate();

  /* STATES */
  const [mocktest, setMocktest] = useState(null);
  const [currentMode, setCurrentMode] = useState("manual"); // 'manual' | 'passage' | 'bulk'
  
  // Forms
  const [form, setForm] = useState(getInitialFormState("", 0));
  const [passageForm, setPassageForm] = useState({ title: "", category: "", image: null });
  
  // Files
  const [questionImageFile, setQuestionImageFile] = useState(null);
  const [optionImageFiles, setOptionImageFiles] = useState([null, null, null, null]);
  
  // Passage Children
  const [children, setChildren] = useState([initialChild(0)]); 
  
  // Bulk
  const [bulkFile, setBulkFile] = useState(null);
  
  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const bulkInputRef = useRef(null);

  /* -----------------------------------------------
      LOAD MOCKTEST DATA
  ------------------------------------------------*/
  useEffect(() => {
    const loadMocktest = async () => {
      try {
        const res = await api.get(`/api/admin/mocktests/${id}`);
        setMocktest(res.data);

        const data = res.data;
        // ✅ Pre-fill Category & Negative Marks from the Mock Test Settings
        const defaultSubject = data?.subjects?.[0]?.name || data?.subcategory || "";
        const defaultNegative = data?.negativeMarking || 0;

        setForm(getInitialFormState(defaultSubject, defaultNegative));
        setPassageForm(prev => ({ ...prev, category: defaultSubject }));
        setChildren([initialChild(defaultNegative)]);

      } catch (err) {
        console.error("loadMocktest error:", err);
        toast.error("Failed to load mocktest details.");
      }
    };
    if (id) loadMocktest();
  }, [id]);

  /* -----------------------------------------------
      HELPER: RESET FORMS
  ------------------------------------------------*/
  const resetForm = () => {
    const defaultSubject = mocktest?.subjects?.[0]?.name || mocktest?.subcategory || "";
    // ✅ Keep the negative mark consistent when resetting
    const defaultNegative = mocktest?.negativeMarking || 0;

    setForm(getInitialFormState(defaultSubject, defaultNegative));
    setQuestionImageFile(null);
    setOptionImageFiles([null, null, null, null]);
    
    // Reset Passage
    setPassageForm({ title: "", category: defaultSubject, image: null });
    setChildren([initialChild(defaultNegative)]);
    
    // Reset inputs
    if (bulkInputRef.current) bulkInputRef.current.value = "";
    document.querySelectorAll('input[type="file"]').forEach(input => input.value = "");
  };

  /* -----------------------------------------------
      1. ADD SINGLE QUESTION (Manual)
  ------------------------------------------------*/
  const onAddQuestion = async (e) => {
    e.preventDefault();

    if (!form.category.trim()) return toast.error("Subject/Category is required.");
    if (!form.title.trim()) return toast.error("Question text is required.");
    if (form.questionType === "manual" && !form.correctManualAnswer.trim())
      return toast.error("Manual answer required.");

    const fd = new FormData();
    
    fd.append("title", form.title);          
    fd.append("questionText", form.title);   
    fd.append("category", form.category);    
    fd.append("subject", form.category);     
    fd.append("level", form.difficulty);     
    
    fd.append("questionType", form.questionType);
    fd.append("marks", form.marks);
    fd.append("negative", form.negative);
    fd.append("explanation", form.explanation);

    if (questionImageFile) fd.append("questionImage", questionImageFile);

    if (form.questionType === "mcq") {
      fd.append("options", JSON.stringify(form.options.map((o) => ({ text: o.text }))));
      fd.append("correct", JSON.stringify(form.correct || []));
      
      optionImageFiles.forEach((file, i) => {
        if (file) fd.append(`optionImage${i}`, file);
      });
    } else if (form.questionType === "manual") {
      fd.append("correctManualAnswer", form.correctManualAnswer);
    }

    const toastId = toast.loading("Adding question...");
    setIsSubmitting(true);

    try {
      await api.post(`/api/admin/mocktests/${id}/questions`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Question added successfully!", { id: toastId });
      resetForm();
    } catch (err) {
      console.error("Add Question Error:", err);
      toast.error(err.response?.data?.message || "Failed to add question", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -----------------------------------------------
      2. ADD PASSAGE + CHILDREN
  ------------------------------------------------*/
  const onAddPassageWithChildren = async (e) => {
    e.preventDefault();

    if (!passageForm.category.trim()) return toast.error("Subject is required.");
    if (!passageForm.title.trim()) return toast.error("Passage text is required.");

    // Validate Children
    for (let i = 0; i < children.length; i++) {
      const c = children[i];
      if (!c.title.trim()) return toast.error(`Child #${i + 1} Question text required.`);
      if (typeof c.correctIndex === "undefined" || c.correctIndex === null)
        return toast.error(`Select correct option for child #${i + 1}.`);
    }

    const fd = new FormData();
    fd.append("passageTitle", passageForm.title);
    fd.append("subject", passageForm.category); 
    
    if (passageForm.image) fd.append("passageImage", passageForm.image);

    // Prepare Children JSON
    const questionsPayload = children.map((c) => ({
        title: c.title,
        questionText: c.title, 
        options: c.options.map(o => ({ text: o.text || "" })),
        correct: [parseInt(c.correctIndex)],
        marks: c.marks,
        negative: c.negative,
        difficulty: c.difficulty
    }));
    
    fd.append("questions", JSON.stringify(questionsPayload));

    children.forEach((c, i) => {
      c.options.forEach((opt, j) => {
        if (opt.imageFile) fd.append(`questions[${i}][options][${j}][image]`, opt.imageFile);
      });
    });

    const toastId = toast.loading("Adding passage...");
    setIsSubmitting(true);

    try {
      await api.post(`/api/admin/mocktests/${id}/questions/passage-bulk`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Passage & Questions added!", { id: toastId });
      resetForm();
    } catch (err) {
      console.error("Passage Error:", err);
      toast.error(err.response?.data?.message || "Failed to add passage.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  /* -----------------------------------------------
      3. BULK UPLOAD HANDLER
  ------------------------------------------------*/
  const onBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkFile) return toast.error("Please select a file.");

    const fd = new FormData();
    fd.append("file", bulkFile);

    const toastId = toast.loading("Uploading bulk questions...");
    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      await api.post(`/api/admin/mocktests/${id}/questions/bulk-upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (p) => {
          if (p.total) setUploadProgress(Math.round((p.loaded * 100) / p.total));
        },
      });
      toast.success("Bulk upload successful!", { id: toastId });
      setBulkFile(null);
      if (bulkInputRef.current) bulkInputRef.current.value = "";
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk upload failed.", { id: toastId });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  /* -----------------------------------------------
      UI HELPERS FOR CHILD QUESTIONS
  ------------------------------------------------*/
  const addChild = () => {
      // ✅ Use MockTest default when adding new child
      const defaultNegative = mocktest?.negativeMarking || 0;
      setChildren((prev) => [...prev, initialChild(defaultNegative)]);
  };

  const removeChild = (i) => setChildren((prev) => prev.filter((_, idx) => idx !== i));
  
  const updateChild = (i, field, value) => {
    setChildren(prev => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c));
  };
  
  const updateChildOption = (childIdx, optIdx, field, value) => {
    setChildren(prev => prev.map((c, i) => {
      if (i !== childIdx) return c;
      const newOpts = [...c.options];
      newOpts[optIdx] = { ...newOpts[optIdx], [field]: value };
      return { ...c, options: newOpts };
    }));
  };

  /* -----------------------------------------------
      RENDER UI
  ------------------------------------------------*/
  return (
    <div className="min-h-screen bg-slate-900 py-10 text-white px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="max-w-6xl mx-auto bg-slate-800 rounded-xl border border-slate-700 shadow-2xl overflow-hidden"
      >
        {/* HEADER */}
        <div className="bg-slate-900/50 p-6 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-2)} className="p-2 hover:bg-white/10 rounded-full transition text-cyan-400">
                    <FaArrowLeft />
                </button>
                <h1 className="text-2xl font-bold">Manage Questions</h1>
            </div>
            <div className="text-sm text-gray-400">
                Test ID: {id}
            </div>
        </div>

        {/* TABS */}
        <div className="flex border-b border-slate-700 bg-slate-800">
            <TabButton icon={FaFeatherAlt} label="Manual Question" isActive={currentMode === "manual"} onClick={() => setCurrentMode("manual")} />
            <TabButton icon={FaBook} label="Passage / Paragraph" isActive={currentMode === "passage"} onClick={() => setCurrentMode("passage")} />
            <TabButton icon={FaUpload} label="Bulk Upload" isActive={currentMode === "bulk"} onClick={() => setCurrentMode("bulk")} />
        </div>

        <div className="p-8">
            {/* --- MANUAL MODE --- */}
            {currentMode === "manual" && (
                <form onSubmit={onAddQuestion} className="space-y-6 max-w-4xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Input label="Subject / Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} placeholder="e.g. Maths" />
                        <Select label="Difficulty" value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})} options={['easy', 'medium', 'hard']} />
                        <Select label="Type" value={form.questionType} onChange={e => setForm({...form, questionType: e.target.value})} options={[{val:'mcq', txt:'Multiple Choice'}, {val:'manual', txt:'Integer/Manual'}]} />
                    </div>

                    <Textarea label="Question Text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Type your question here..." />
                    <InputFile label="Question Image (Optional)" onChange={e => setQuestionImageFile(e.target.files[0])} />

                    {/* MCQ Options */}
                    {form.questionType === "mcq" && (
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                            <h3 className="font-semibold mb-3 flex items-center gap-2"><FaQuestionCircle className="text-cyan-400"/> Options & Correct Answer</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {form.options.map((opt, i) => (
                                    <div key={i} className="bg-slate-800 p-3 rounded border border-slate-700">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-xs font-bold text-gray-400">Option {String.fromCharCode(65 + i)}</span>
                                            <label className="flex items-center gap-2 cursor-pointer text-xs">
                                                <input 
                                                    type="checkbox" 
                                                    checked={form.correct.includes(i)} 
                                                    onChange={() => {
                                                        const newCorrect = form.correct.includes(i) 
                                                            ? form.correct.filter(x => x !== i) 
                                                            : [...form.correct, i];
                                                        setForm({...form, correct: newCorrect});
                                                    }}
                                                    className="accent-green-500"
                                                />
                                                Is Correct?
                                            </label>
                                        </div>
                                        <input 
                                            className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm mb-2" 
                                            placeholder={`Option ${i+1} Text`}
                                            value={opt.text}
                                            onChange={e => {
                                                const newOpts = [...form.options];
                                                newOpts[i].text = e.target.value;
                                                setForm({...form, options: newOpts});
                                            }}
                                        />
                                        <input type="file" className="text-xs text-gray-500" onChange={e => {
                                            const newFiles = [...optionImageFiles];
                                            newFiles[i] = e.target.files[0];
                                            setOptionImageFiles(newFiles);
                                        }} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Manual Answer */}
                    {form.questionType === "manual" && (
                         <Input label="Correct Answer" value={form.correctManualAnswer} onChange={e => setForm({...form, correctManualAnswer: e.target.value})} placeholder="e.g. 24 or 3.14" />
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Marks" type="number" value={form.marks} onChange={e => setForm({...form, marks: e.target.value})} />
                        {/* ✅ Auto-filled from Mock Test settings, but editable */}
                        <Input label="Negative Marks" type="number" value={form.negative} onChange={e => setForm({...form, negative: e.target.value})} />
                    </div>

                    <SubmitButton loading={isSubmitting} label="Add Question" />
                </form>
            )}

            {/* --- PASSAGE MODE --- */}
            {currentMode === "passage" && (
                <form onSubmit={onAddPassageWithChildren} className="space-y-6 max-w-5xl mx-auto">
                    <div className="bg-slate-900/50 p-6 rounded-lg border border-slate-700">
                        <h3 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2"><FaBook/> Passage Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <Input label="Subject" value={passageForm.category} onChange={e => setPassageForm({...passageForm, category: e.target.value})} />
                            <InputFile label="Passage Image" onChange={e => setPassageForm({...passageForm, image: e.target.files[0]})} />
                        </div>
                        <Textarea label="Passage Text" value={passageForm.title} onChange={e => setPassageForm({...passageForm, title: e.target.value})} />
                    </div>

                    {children.map((child, i) => (
                        <div key={i} className="bg-slate-900/50 p-6 rounded-lg border border-slate-700 relative">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-purple-400">Child Question #{i + 1}</h4>
                                {children.length > 1 && (
                                    <button type="button" onClick={() => removeChild(i)} className="text-red-400 hover:text-red-300 flex items-center gap-1 text-sm">
                                        <FaTrash /> Remove
                                    </button>
                                )}
                            </div>

                            <Input label="Question Text" value={child.title} onChange={e => updateChild(i, 'title', e.target.value)} />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
                                {child.options.map((opt, j) => (
                                    <div key={j} className="flex gap-2 items-center bg-slate-800 p-2 rounded border border-slate-600">
                                        <input 
                                            type="radio" 
                                            name={`child_correct_${i}`} 
                                            checked={child.correctIndex === j} 
                                            onChange={() => updateChild(i, 'correctIndex', j)}
                                            className="accent-green-500"
                                        />
                                        <input 
                                            className="bg-transparent w-full text-sm outline-none"
                                            placeholder={`Option ${String.fromCharCode(65+j)}`}
                                            value={opt.text}
                                            onChange={e => updateChildOption(i, j, 'text', e.target.value)}
                                        />
                                        <input type="file" className="w-6 h-6 opacity-50" title="Upload Image" onChange={e => updateChildOption(i, j, 'imageFile', e.target.files[0])} />
                                    </div>
                                ))}
                            </div>
                            
                            <div className="flex gap-4">
                                <Input label="Marks" type="number" className="w-24" value={child.marks} onChange={e => updateChild(i, 'marks', e.target.value)} />
                                <Input label="Negative" type="number" className="w-24" value={child.negative} onChange={e => updateChild(i, 'negative', e.target.value)} />
                                <Select label="Difficulty" value={child.difficulty} onChange={e => updateChild(i, 'difficulty', e.target.value)} options={['easy', 'medium', 'hard']} />
                            </div>
                        </div>
                    ))}

                    <div className="flex gap-4">
                        <button type="button" onClick={addChild} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-cyan-400 font-bold transition">
                            <FaPlus /> Add Question
                        </button>
                        <SubmitButton loading={isSubmitting} label="Save Passage & Questions" className="flex-1" />
                    </div>
                </form>
            )}

            {/* --- BULK MODE --- */}
            {currentMode === "bulk" && (
                <form onSubmit={onBulkUpload} className="max-w-xl mx-auto bg-slate-900/50 p-8 rounded-xl border border-slate-700 text-center">
                    <FaUpload className="text-5xl text-cyan-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Upload Bulk Questions</h3>
                    <p className="text-gray-400 mb-6 text-sm">Supported: CSV, XLSX. Max 10MB.</p>
                    
                    <input 
                        ref={bulkInputRef}
                        type="file" 
                        accept=".csv, .xlsx, .xls"
                        onChange={e => setBulkFile(e.target.files[0])}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100 mb-6"
                    />

                    {uploadProgress > 0 && (
                        <div className="w-full bg-slate-700 h-2 rounded-full mb-4 overflow-hidden">
                            <div className="bg-cyan-500 h-full transition-all duration-300" style={{width: `${uploadProgress}%`}}></div>
                        </div>
                    )}

                    <SubmitButton loading={isSubmitting} label="Start Upload" />
                </form>
            )}
        </div>
      </motion.div>
    </div>
  );
}

/* -----------------------------------------------
    REUSABLE COMPONENTS
------------------------------------------------*/
const TabButton = ({ icon: Icon, label, isActive, onClick }) => (
  <button onClick={onClick} className={`flex-1 py-4 flex items-center justify-center gap-2 transition duration-200 ${isActive ? 'bg-cyan-600 text-white shadow-inner' : 'hover:bg-slate-700 text-gray-400'}`}>
    <Icon /> <span className="font-semibold">{label}</span>
  </button>
);

const Input = ({ label, className="", ...props }) => (
  <div className={className}>
    {label && <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">{label}</label>}
    <input className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-cyan-500 focus:outline-none transition" {...props} />
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div>
    {label && <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">{label}</label>}
    <textarea className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white h-32 focus:border-cyan-500 focus:outline-none transition" {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div>
    {label && <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">{label}</label>}
    <select className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-white focus:border-cyan-500 focus:outline-none transition" {...props}>
      {options.map((o, i) => (
        <option key={i} value={typeof o === 'string' ? o : o.val}>
            {typeof o === 'string' ? o.toUpperCase() : o.txt}
        </option>
      ))}
    </select>
  </div>
);

const InputFile = ({ label, ...props }) => (
  <div>
    {label && <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">{label}</label>}
    <input type="file" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-700 file:text-cyan-400 hover:file:bg-slate-600 transition cursor-pointer" {...props} />
  </div>
);

const SubmitButton = ({ loading, label, className="" }) => (
  <button disabled={loading} className={`bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold py-3 px-6 rounded-lg transition shadow-lg flex justify-center items-center gap-2 ${className}`}>
    {loading ? <ClipLoader size={20} color="#000" /> : label}
  </button>
);