import "./cat_nav.css";

export default function CategoryNav({ onCategorySelect }) {
  const categories = [
    { category: "All", image: "shop.png" },
    { category: "T-Shirt", image: "tshirt_icon.png" },
    { category: "Sportwear", image: "sportwear_icon.png" },
    { category: "Accessories", image: "woman_bag_icon.png" },
    { category: "Tech", image: "mobile_icon.png" },
    { category: "Watches", image: "watch_icon.png" },
  ];

  return (
    <nav className="nav-container">
      <ul className="category-nav">
        {categories.map((category) => (
          <li
            key={category.category}
            onClick={() => onCategorySelect(category.category)}
            style={{ cursor: "pointer" }}
          >
            <img src={`/images/${category.image}`} style={{ width: "20px" }} alt={category.category} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
