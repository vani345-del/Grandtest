import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMockTestByIdForEdit,
  updateMockTest,
} from "../../redux/mockTestSlice";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaClipboardList } from "react-icons/fa"; // ✅ Added Icon
import { toast } from "react-hot-toast";
import api from "../../api/axios";

const defaultSubject = { name: "", easy: "", medium: "", hard: "" };

export default function FormMocktest({
  onSubmitHandler = () => {},
  initialData,
  formTitle,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const params = useParams();
  
  const categoryParam = params.category;
  const id = params.id;
  const isEditMode = Boolean(id);

  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [isFree, setIsFree] = useState(false);
  const [isGrandTest, setIsGrandTest] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [subjects, setSubjects] = useState([{ ...defaultSubject }]);
  const [errors, setErrors] = useState({});
  const [displayCategory, setDisplayCategory] = useState("");

  const {
    selectedMocktest: currentMocktest,
    selectedStatus,
  } = useSelector((state) => state.mocktest);

  const sliceLoading = selectedStatus === "loading";

  const [form, setForm] = useState({
    category: "",
    subcategory: "",
    title: "",
    description: "",
    durationMinutes: "",
    totalMarks: "",
    negativeMarking: "",
    price: "",
    discountPrice: "",
    isPublished: false,
    // Note: totalQuestions is now derived from subjects
  });

  // ✅ HELPER: Calculate total questions dynamically
  const calculateBlueprintSum = (subjectsArray) => {
    let sum = 0;
    subjectsArray.forEach((subject) => {
      sum += (Number(subject.easy) || 0) + (Number(subject.medium) || 0) + (Number(subject.hard) || 0);
    });
    return sum;
  };

  const currentTotalQuestions = calculateBlueprintSum(subjects);

  // 1. Fetch Data in Edit Mode
  useEffect(() => {
    if (isEditMode && id) {
      dispatch(fetchMockTestByIdForEdit(id));
    }
  }, [isEditMode, id, dispatch]);

  // 2. Set Category for Create Mode
  useEffect(() => {
    if (!isEditMode && categoryParam) {
      setDisplayCategory(categoryParam.toUpperCase());
      setForm((prev) => ({ ...prev, category: categoryParam }));
    }
  }, [isEditMode, categoryParam]);

  // 3. Populate Form Data
  useEffect(() => {
    if (!isEditMode || !currentMocktest) return;

    const data = currentMocktest.mocktest || currentMocktest.data || currentMocktest;
    if (!data) return;

    setForm({
      category: data.category?._id || data.category || "", 
      subcategory: data.subcategory || "", // ✅ Now backed by Schema
      title: data.title || "",
      description: data.description || "", // ✅ Now backed by Schema
      durationMinutes: data.durationMinutes?.toString() || "",
      totalMarks: data.totalMarks?.toString() || "",
      negativeMarking: data.negativeMarking?.toString() || "",
      price: data.price?.toString() || "",
      discountPrice: data.discountPrice?.toString() || "",
      isPublished: data.isPublished || false,
    });

    if (data.thumbnail) {
       const imgUrl = data.thumbnail.startsWith("http") 
          ? data.thumbnail 
          : `${api.defaults.baseURL.replace(/\/api\/?$/, "")}${data.thumbnail}`;
       setThumbnailPreview(imgUrl);
    }

    if (Array.isArray(data.subjects) && data.subjects.length > 0) {
      setSubjects(
        data.subjects.map((s) => ({
          name: s.name || "",
          easy: s.easy?.toString() || "",
          medium: s.medium?.toString() || "",
          hard: s.hard?.toString() || "",
        }))
      );
    }

    setIsGrandTest(data.isGrandTest || false);
    setIsFree(data.isFree || false);
    setScheduledFor(
      data.scheduledFor
        ? new Date(data.scheduledFor).toISOString().slice(0, 16)
        : ""
    );

    setDisplayCategory(
      data.category?.name || 
      data.category?.slug || 
      data.categorySlug ||   
      categoryParam ||       
      "General"
    );

  }, [isEditMode, currentMocktest, categoryParam]);

  const handleSubjectChange = (i, key, value) => {
    const copy = [...subjects];
    copy[i][key] = value;
    setSubjects(copy);
  };

  const addSubject = () => setSubjects([...subjects, { ...defaultSubject }]);
  const removeSubject = (i) => setSubjects(subjects.filter((_, idx) => idx !== i));

  const validateForm = () => {
    const newErrors = {};
    const { title, subcategory, description, durationMinutes, totalMarks, negativeMarking, price, discountPrice } = form;

    if (!title.trim()) newErrors.title = "Title is required.";
    if (!subcategory.trim()) newErrors.subcategory = "Subcategory is required.";
    if (!description.trim()) newErrors.description = "Description is required.";

    if (!durationMinutes || Number(durationMinutes) <= 0) newErrors.durationMinutes = "Valid duration required.";
    if (!totalMarks || Number(totalMarks) <= 0) newErrors.totalMarks = "Valid marks required.";
    if (negativeMarking === "") newErrors.negativeMarking = "Negative marking required.";

    if (!isFree) {
      if (!price) newErrors.price = "Price required.";
      if (Number(discountPrice) >= Number(price)) newErrors.discountPrice = "Discount must be less than price.";
    }

    if (isGrandTest && !scheduledFor) newErrors.scheduledFor = "Date required for Grand Test.";

    if (currentTotalQuestions === 0) {
        newErrors.subjectsRoot = "You must add at least one question in subjects (Easy/Medium/Hard).";
    }

    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0 };
  };

  const handleCreateOrSave = async (e, publish = false) => {
    e.preventDefault();
    const { isValid } = validateForm();
    if (!isValid) return toast.error("Please fix errors.");

    const trimmedSubjects = subjects.map((s) => ({
      name: s.name.trim(),
      easy: Number(s.easy) || 0,
      medium: Number(s.medium) || 0,
      hard: Number(s.hard) || 0,
    }));

    const payload = {
      ...form,
      durationMinutes: Number(form.durationMinutes),
      totalMarks: Number(form.totalMarks),
      negativeMarking: Number(form.negativeMarking),
      price: isFree ? 0 : Number(form.price),
      discountPrice: isFree ? 0 : Number(form.discountPrice) || 0,
      ...(thumbnail && { thumbnail }),
      isFree,
      subjects: trimmedSubjects,
      isPublished: publish,
      isGrandTest,
      // ✅ FIX: Force totalQuestions to match blueprint sum
      totalQuestions: currentTotalQuestions,
      ...(isGrandTest && { scheduledFor }),
    };

    try {
      if (isEditMode) {
        toast.loading("Updating...");
        const resultAction = await dispatch(updateMockTest({ ...payload, id }));
        toast.dismiss();

        if (updateMockTest.fulfilled.match(resultAction)) {
          toast.success("Updated successfully!");
          const slug = resultAction.payload.categorySlug || categoryParam || "general";
          navigate(`/admin/mocktests/${slug}`);
        } else {
          toast.error(resultAction.payload || "Update failed.");
        }
      } else {
        if (onSubmitHandler) await onSubmitHandler(payload, publish);
      }
    } catch (err) {
      toast.dismiss();
      toast.error("Error occurred.");
    }
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  if (isEditMode && sliceLoading) return <div className="text-center text-white p-10">Loading...</div>;

  return (
    <motion.div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center py-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="w-full max-w-3xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl rounded-2xl p-8 text-white">
        
        <div className="flex justify-between items-center mb-6">
           <button onClick={() => navigate(-1)} className="text-cyan-400 hover:text-cyan-200 flex items-center gap-2"><FaArrowLeft /> Back</button>
           <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
             {formTitle || (isEditMode ? "Edit Mock Test" : "Create Mock Test")}
           </h2>
        </div>

        <form onSubmit={(e) => handleCreateOrSave(e, false)} className="space-y-6">
          
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Category" value={displayCategory} disabled />
            <Input label="Subcategory" name="subcategory" value={form.subcategory} onChange={handleFormChange} error={errors.subcategory} placeholder="e.g. Algebra, Physics" />
          </div>

          <Input label="Title" name="title" value={form.title} onChange={handleFormChange} error={errors.title} />
          
          <Textarea label="Description" name="description" value={form.description} onChange={handleFormChange} error={errors.description} />

          {/* Thumbnail */}
          <div>
            <label className="text-sm text-gray-300">Thumbnail</label>
            <input type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setThumbnail(file);
                  const reader = new FileReader();
                  reader.onloadend = () => setThumbnailPreview(reader.result);
                  reader.readAsDataURL(file);
                }
              }}
              className="mt-2 block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100"
            />
            {thumbnailPreview && <img src={thumbnailPreview} alt="preview" className="mt-3 w-32 h-32 object-cover rounded-lg border border-white/20" />}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <Input label="Duration (mins)" type="number" name="durationMinutes" value={form.durationMinutes} onChange={handleFormChange} error={errors.durationMinutes} />
            <Input label="Total Marks" type="number" name="totalMarks" value={form.totalMarks} onChange={handleFormChange} error={errors.totalMarks} />
            <Input label="Negative Marking" type="number" name="negativeMarking" value={form.negativeMarking} onChange={handleFormChange} error={errors.negativeMarking} />
          </div>

          <div className="flex items-center gap-3 mb-2">
            <input type="checkbox" checked={isFree} onChange={(e) => { setIsFree(e.target.checked); if(e.target.checked) setForm({...form, price:"0", discountPrice:"0"}); }} className="w-4 h-4" />
            <span className="text-cyan-400">Make this test FREE</span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Price" type="number" disabled={isFree} name="price" value={form.price} onChange={handleFormChange} error={errors.price} />
            <Input label="Discount Price" type="number" disabled={isFree} name="discountPrice" value={form.discountPrice} onChange={handleFormChange} error={errors.discountPrice} />
          </div>

          {/* ✅ FIX: Read-only Calculated Total Questions */}
          <div className="p-3 bg-blue-900/30 border border-blue-500/30 rounded-lg">
              <label className="text-sm text-gray-300">Total Questions (Auto-calculated from Subjects)</label>
              <div className="text-2xl font-bold text-cyan-400">{currentTotalQuestions}</div>
          </div>

          <div className="pt-4 border-t border-white/20 flex flex-col md:flex-row md:items-center gap-4">
             <label className="flex items-center gap-2 text-cyan-400 font-medium">
               <input type="checkbox" checked={isGrandTest} onChange={(e) => setIsGrandTest(e.target.checked)} className="w-5 h-5" /> Is Grand Test?
             </label>
             {isGrandTest && <Input label="Scheduled For" type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} error={errors.scheduledFor} />}
          </div>

          <div className="pt-6 border-t border-white/20">
             <div className="flex justify-between text-cyan-400 mb-2"><h3>Subjects (Blueprint)</h3> <span>Total: {currentTotalQuestions}</span></div>
             {errors.subjectsRoot && <p className="text-red-400 text-sm mb-2">{errors.subjectsRoot}</p>}
             {subjects.map((s, i) => (
                <div key={i} className="p-3 bg-white/5 rounded-lg mb-2 border border-white/10">
                   <div className="flex justify-between mb-2">
                      <input className="bg-transparent border-b border-white/30 text-white w-1/2 focus:border-cyan-400 outline-none" placeholder="Subject Name" value={s.name} onChange={(e) => handleSubjectChange(i, 'name', e.target.value)} />
                      {subjects.length > 1 && <button type="button" onClick={() => removeSubject(i)} className="text-red-400 text-sm">Remove</button>}
                   </div>
                   <div className="grid grid-cols-3 gap-2">
                      <InputMini label="Easy" type="number" value={s.easy} onChange={(e) => handleSubjectChange(i, 'easy', e.target.value)} />
                      <InputMini label="Medium" type="number" value={s.medium} onChange={(e) => handleSubjectChange(i, 'medium', e.target.value)} />
                      <InputMini label="Hard" type="number" value={s.hard} onChange={(e) => handleSubjectChange(i, 'hard', e.target.value)} />
                   </div>
                </div>
             ))}
             <button type="button" onClick={addSubject} className="text-cyan-400 text-sm mt-2">+ Add Subject</button>
          </div>

          {/* ✅ NEW SECTION: Manage Questions (Only in Edit Mode) */}
          {isEditMode && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-5 bg-cyan-900/20 border border-cyan-500/30 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
                  <FaClipboardList /> Manage Questions
                </h3>
                <p className="text-slate-300 text-sm mt-1">
                  Add, edit, or import questions based on the blueprint above.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/admin/mocktests/${id}/questions`)}
                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg shadow-lg shadow-cyan-900/50 transition-all transform hover:scale-105 flex items-center gap-2"
              >
                <FaClipboardList /> Open Question Manager
              </button>
            </motion.div>
          )}

          <div className="flex justify-center gap-4 pt-6">
            <button type="submit" className="px-6 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition"> {isEditMode ? "Save Changes" : "Save Draft"} </button>
            <button type="button" onClick={(e) => handleCreateOrSave(e, true)} className="px-6 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold"> {isEditMode ? "Update & Publish" : "Save & Publish"} </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------
// ✅ UPDATED HELPER COMPONENTS
// ----------------------------------------------------------------------

function Input({ label, error, type, onChange, ...props }) {
  // Check if it was intended to be a number field
  const isNumber = type === "number";

  const handleChange = (e) => {
    if (isNumber) {
      // ✅ REGEX: Allow only numbers and one decimal point
      const val = e.target.value;
      if (val === "" || /^\d*\.?\d*$/.test(val)) {
        onChange(e);
      }
    } else {
      onChange(e);
    }
  };

  return (
    <label className="flex flex-col space-y-1">
      <span className="text-sm text-gray-300">{label}</span>
      <input
        {...props}
        // ✅ 1. Use "text" to stop the scroll-wheel issue
        type={isNumber ? "text" : type}
        // ✅ 2. Use "numeric" to show number pad on mobile
        inputMode={isNumber ? "numeric" : undefined}
        // ✅ 3. Use custom handler to prevent letters
        onChange={handleChange}
        className={`bg-white/10 border ${
          error ? "border-red-400" : "border-white/20"
        } rounded px-3 py-2 text-white focus:outline-none focus:border-cyan-400 disabled:opacity-50 transition-colors`}
      />
      {error && <span className="text-red-400 text-xs">{error}</span>}
    </label>
  );
}

function Textarea({ label, error, ...props }) {
  return (
    <label className="flex flex-col space-y-1">
      <span className="text-sm text-gray-300">{label}</span>
      <textarea
        {...props}
        className={`bg-white/10 border ${
          error ? "border-red-400" : "border-white/20"
        } rounded px-3 py-2 text-white h-24 focus:outline-none focus:border-cyan-400 transition-colors`}
      />
      {error && <span className="text-red-400 text-xs">{error}</span>}
    </label>
  );
}

function InputMini({ label, type, onChange, ...props }) {
  const isNumber = type === "number";

  const handleChange = (e) => {
    if (isNumber) {
      const val = e.target.value;
      // Allow only Integers for Easy/Medium/Hard (no decimals)
      if (val === "" || /^\d+$/.test(val)) {
        onChange(e);
      }
    } else {
      onChange(e);
    }
  };

  return (
    <label className="flex flex-col text-xs text-gray-300">
      {label}
      <input
        {...props}
        type={isNumber ? "text" : type}
        inputMode={isNumber ? "numeric" : undefined}
        onChange={handleChange}
        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white focus:border-cyan-400 focus:outline-none transition-colors"
      />
    </label>
  );
}