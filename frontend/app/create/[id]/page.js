"use client";
import { useRef } from "react";
import { useParams } from "next/navigation";
import { useItemForm } from "../../hooks/useItemForm";
import "../create.css";

export default function EditPage() {
  const { id } = useParams();
  const {
    formData,
    files,
    existingImages,
    errors,
    success,
    isSubmitting,
    updateField,
    handleFileChange,
    removeFile,
    removeExistingImage,
    clearFiles,
    submitForm,
  } = useItemForm(id);

  const fileInputRef = useRef(null);

  const triggerFilePicker = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const onFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    handleFileChange(newFiles);
    e.target.value = "";
  };

  return (
    <div className="create-page">
      <form
        className="create-form"
        onSubmit={(e) => {
          e.preventDefault();
          submitForm();
        }}
      >
        <h1>Edit Item</h1>

        {errors.length > 0 && (
          <div className="error-box">
            <ul>
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {success && <div className="success-box">{success}</div>}

        <input
          type="text"
          placeholder="Item Name"
          className="input"
          value={formData.name}
          onChange={(e) => updateField("name", e.target.value)}
          disabled={isSubmitting}
        />

        <input
          type="text"
          placeholder="Item Description"
          className="input"
          value={formData.description}
          onChange={(e) => updateField("description", e.target.value)}
          disabled={isSubmitting}
        />

        <div className="input-row">
          <div className="price-input-wrapper">
            <span className="price-prefix">Price: $</span>
            <input
              type="number"
              min="1"
              step="0.01"
              className="input price-input"
              value={formData.price}
              onChange={(e) => updateField("price", e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="quantity-input-wrapper">
            <span className="quantity-prefix">Qty:</span>
            <input
              type="number"
              min="0"
              className="input quantity-input"
              value={formData.quantity}
              onChange={(e) => updateField("quantity", e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <input
          type="file"
          multiple
          accept="image/*"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={onFileChange}
          disabled={isSubmitting}
        />

        {existingImages && existingImages.length > 0 && (
          <div className="image-section">
            <h3 className="section-title">Current Images</h3>
            <div className="thumbnails">
              {existingImages.map((img, i) => (
                <div className="thumbnail" key={`existing-${i}`}>
                  <img src={`http://localhost:5555/uploads/${img}`} alt={`Current image ${i + 1}`} />
                  <span
                    className="remove-btn"
                    onClick={() => !isSubmitting && removeExistingImage(i)}
                    style={{
                      opacity: isSubmitting ? 0.5 : 1,
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                    }}
                  >
                    ✖
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {files && files.length > 0 && (
          <div className="image-section">
            <h3 className="section-title">New Images to Add</h3>
            <div className="thumbnails">
              {files.map((file, i) => (
                <div className="thumbnail" key={`new-${i}`}>
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt={`New image ${i + 1}`} 
                  />
                  <span
                    className="remove-btn"
                    onClick={() => !isSubmitting && removeFile(i)}
                    style={{
                      opacity: isSubmitting ? 0.5 : 1,
                      cursor: isSubmitting ? "not-allowed" : "pointer",
                    }}
                  >
                    ✖
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="button-row">
          <button
            type="button"
            className="plus-button"
            onClick={triggerFilePicker}
            disabled={isSubmitting}
          >
            + Add New Images
          </button>

          {((files && files.length > 0) || (existingImages && existingImages.length > 0)) && (
            <button
              type="button"
              className="clear-button"
              onClick={clearFiles}
              disabled={isSubmitting}
            >
              Clear All Images
            </button>
          )}
        </div>

        <select
          className="select-input"
          value={formData.category || "none"}
          onChange={(e) => updateField("category", e.target.value)}
          disabled={isSubmitting}
        >
          <option value="none">Select Category</option>
          <option value="T-Shirt">T-Shirt</option>
          <option value="Sportwear">Sportwear</option>
          <option value="Accessories">Accessories</option>
          <option value="Tech">Tech</option>
          <option value="Watches">Watches</option>
        </select>

        <button type="submit" disabled={isSubmitting} className="submit-button">
          {isSubmitting ? "Updating Item..." : "Update Item"}
        </button>
      </form>
    </div>
  );
}