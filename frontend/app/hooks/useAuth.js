// hooks/useAuth.js
import { useState } from "react";
import { useRouter } from "next/navigation";

export function useAuth(type = "login") {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form field
  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  // Handle form submission
  const submitForm = async () => {
    setErrors([]);
    setIsSubmitting(true);

    try {
      const endpoint = type === "login" ? "/users/login" : "/users/signin";
      const body = type === "login" 
        ? { username: formData.username, password: formData.password }
        : { email: formData.email, username: formData.username, password: formData.password };

      const res = await fetch(`http://localhost:5555${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (Array.isArray(data.errors)) {
          setErrors(data.errors);
        } else if (data.error) {
          setErrors([data.error]);
        } else {
          setErrors([`${type === "login" ? "Login" : "Signup"} failed`]);
        }
        return;
      }

      router.push("/");
    } catch (err) {
      setErrors([err.message || "Something went wrong"]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    // State
    formData,
    showPassword,
    errors,
    isSubmitting,
    
    // Actions
    updateField,
    togglePasswordVisibility,
    submitForm
  };
}