import React, { useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const AddCategory = () => {
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ handle file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) {
      const reader = new FileReader();
      const previewUrl = URL.createObjectURL(file); // Optional optimization, but reader works fine too
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // ✅ handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !image) {
      toast.error("Please enter category name and select an image");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("image", image);

    setLoading(true);
    try {
      const res = await api.post("/api/admin/categories", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(res.data.message);
      setName("");
      setImage(null);
      setPreview("");
      window.dispatchEvent(new Event("categoryAdded"));
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 text-center">
        Add New Category
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Category Title */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Category Title
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-700 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200"
            placeholder="e.g. SSC, Banking, Railways"
            required
          />
        </div>

        {/* Image Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Upload Image
          </label>
          
          <div className="relative border border-gray-300 border-dashed rounded-lg bg-gray-50 p-4 hover:bg-gray-100 transition">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-green-100 file:text-green-700
                hover:file:bg-green-200 cursor-pointer"
            />
          </div>

          {/* Image Preview Container */}
          {preview && (
            <div className="mt-4 p-2 border border-gray-200 rounded-lg bg-white shadow-sm">
              <p className="text-xs text-gray-500 mb-2">Preview:</p>
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-md"
              />
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg text-white font-bold text-lg shadow-md transition-all duration-300 transform 
            ${loading 
              ? "bg-gray-400 cursor-not-allowed" 
              : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </span>
          ) : (
            "Add Category"
          )}
        </button>
      </form>
    </div>
  );
};

export default AddCategory;