const ALLOWED_CATEGORIES = [
  "T-Shirt",
  "Sportwear",
  "Accessories",
  "Tech",
  "Watches",
];

function validateItemFields({ name, description, price, quantity, category, files }) {
  const errors = [];

  if (!name || name.trim() === "") errors.push("Name is required");
  if (!description || description.trim() === "")
    errors.push("Description is required");

  if (price === undefined || price === null) {
    errors.push("Price is required");
  } else if (isNaN(price) || price < 1) {
    errors.push("Price must be at least $1");
  }

  if (quantity === undefined || quantity === null) {
    errors.push("Quantity is required");
  } else if (isNaN(quantity) || quantity < 0) {
    errors.push("Quantity must be 0 or greater");
  }

  if (!files || files.length === 0) {
    errors.push("At least one image is required");
  }

  if (!category || category.trim() === "") {
    errors.push("Category is required");
  } else if (!ALLOWED_CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}`);
  }

  return errors;
}

export { validateItemFields, ALLOWED_CATEGORIES };
