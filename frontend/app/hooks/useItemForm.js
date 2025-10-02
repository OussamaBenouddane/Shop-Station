import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export function useItemForm(id) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 1,
    quantity: 1,
    category: "none",
  });
  const [files, setFiles] = useState([]);                    // new uploads
  const [existingImages, setExistingImages] = useState([]);  // currently displayed existing images
  const [originalImages, setOriginalImages] = useState([]);  // original images from server
  const [originalFormData, setOriginalFormData] = useState({});  // original form data from server
  const [removedImages, setRemovedImages] = useState([]);    // images marked for deletion
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // fetch item if editing
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await fetch(`http://localhost:5555/items/${id}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load item");
        const data = await res.json();
        const formDataFromServer = {
          name: data.name || "",
          description: data.description || "",
          price: data.price || 1,
          quantity: data.quantity || 1,
          category: data.category || "none",
        };
        setFormData(formDataFromServer);
        setOriginalFormData(formDataFromServer); // Store original for comparison
        setExistingImages(data.images || []);
        setOriginalImages(data.images || []); // Keep track of original images
      } catch (err) {
        console.error(err);
        setErrors(["Failed to load item details"]);
      }
    })();
  }, [id]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (newFiles) => {
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    const imageToRemove = existingImages[index];
    
    // Add to removed list if it was in original images
    if (originalImages.includes(imageToRemove)) {
      setRemovedImages((prev) => [...prev, imageToRemove]);
    }
    
    // Remove from displayed existing images
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const clearFiles = () => {
    // Clear new files
    setFiles([]);
    
    // If in edit mode, mark all existing images for removal
    if (id && existingImages.length > 0) {
      const imagesToRemove = existingImages.filter(img => originalImages.includes(img));
      setRemovedImages((prev) => [...prev, ...imagesToRemove]);
      setExistingImages([]);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: 1,
      quantity: 1,
      category: "none",
    });
    setFiles([]);
    setExistingImages([]);
    setOriginalImages([]);
    setRemovedImages([]);
    setErrors([]);
    setSuccess("");
  };

  // Check if anything has changed
  const hasChanges = () => {
    if (!id) return true; // Always allow creation

    // Check form data changes
    const formChanged = 
      formData.name !== (originalFormData.name || "") ||
      formData.description !== (originalFormData.description || "") ||
      formData.price !== (originalFormData.price || 1) ||
      formData.quantity !== (originalFormData.quantity || 1) ||
      formData.category !== (originalFormData.category || "none");

    // Check image changes
    const imagesChanged = 
      files.length > 0 || // New files added
      removedImages.length > 0 || // Images removed
      existingImages.length !== originalImages.length; // Images count changed

    return formChanged || imagesChanged;
  };

  const submitForm = async () => {
    setErrors([]);
    setSuccess("");

    // Check if anything actually changed (for edit mode)
    if (id && !hasChanges()) {
      setSuccess("No changes were made.");
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("price", formData.price);
      submitData.append("quantity", formData.quantity);
      submitData.append("category", formData.category);

      // Add new files
      for (let file of files) {
        submitData.append("images", file);
      }

      // For edit mode, we need to handle existing images
      if (id) {
        // Send remaining existing images (images that weren't removed)
        submitData.append("keepImages", JSON.stringify(existingImages));
        
        // Send images to delete
        submitData.append("removeImages", JSON.stringify(removedImages));
      }

      const method = id ? "PUT" : "POST";
      const url = id
        ? `http://localhost:5555/items/${id}`
        : "http://localhost:5555/items";

      const res = await fetch(url, {
        method,
        body: submitData,
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors || ["Something went wrong"]);
        return;
      }

      const responseData = await res.json();
      setSuccess(
        id
          ? `"${formData.name}" has been updated successfully!`
          : `"${formData.name}" has been created successfully!`
      );

      resetForm();

      // redirect home
      router.push("/");
    } catch (err) {
      console.error(err);
      setErrors(["Failed to connect to server"]);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Validation function to check if we have at least one image
  const hasImages = () => {
    return files.length > 0 || existingImages.length > 0;
  };

  return {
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
    resetForm,
    hasImages,
    removedImages, // expose for debugging if needed
  };
}