"use client";
import { useState, useEffect } from "react";
import ImageGallery from "./ImageGallery";
import ItemInfo from "./ItemInfo";
import "../details.css";

export default function DetailsPage({ id }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`http://localhost:5555/items/${id}`, {
          credentials: "include", // if you use cookies/session auth
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "Failed to fetch item");
          setLoading(false);
          return;
        }

        const data = await res.json();
        setItem(data);
      } catch (err) {
        console.error(err);
        setError("Failed to connect to server");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  if (loading) {
    return <p className="loading">Loading item...</p>;
  }

  if (error) {
    return <p className="error">{error}</p>;
  }

  if (!item) {
    return <p>Item not found</p>;
  }

  return (
    <div className="details-page">
      <ImageGallery images={item.images} name={item.name} />
      <ItemInfo item={item} />
    </div>
  );
}
