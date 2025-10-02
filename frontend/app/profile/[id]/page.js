"use client";
import { useEffect, useState, use } from "react";
import "../profile.css";

export default function ProfilePage({ params }) {
  const { id } = use(params);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItems() {
      try {
        const res = await fetch("http://localhost:5555/items/my", {
          credentials: "include", // important so cookies/session are sent
        });
        if (!res.ok) {
          throw new Error("Failed to fetch items");
        }
        const data = await res.json();
        setItems(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, []);

  async function handleDelete(itemId, itemName) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the item: ${itemName}?`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:5555/items/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete item");

      // Remove deleted item from UI
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      console.error("Error deleting item:", err);
      alert("Error deleting item. Please try again.");
    }
  }

  return (
    <div className="profile-container">
      <h1>My Items</h1>

      {loading ? (
        <p>Loading items...</p>
      ) : items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <table className="items-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id}>
                <td>{item.name}</td>
                <td>{item.description}</td>
                <td>${item.price}</td>
                <td>{item.category}</td>
                <td>{item.quantity}</td>
                <td className="actions-cell">
                  <button
                    className="icon-button edit"
                    onClick={() => window.location.href = `/create/${item._id}`}
                  >
                    <img src="/images/pencil.png" alt="Edit" />
                  </button>
                  <button
                    className="icon-button delete"
                    onClick={() => handleDelete(item._id, item.name)}
                  >
                    <img src="/images/delete.png" alt="Delete" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
