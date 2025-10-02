"use client";
import { useState, useEffect } from "react";
import "./item_card.css";
import ImagesContainer from "./img_container";
import Link from "next/link";

export default function ItemCard({ id, images, name, description, price, updateCart, cart = [] }) {
  const [isInCart, setIsInCart] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if item is in cart whenever cart changes
  useEffect(() => {
    const itemInCart = cart.some((cartItem) => {
      // Handle different cart item structures
      let cartItemId;
      
      if (cartItem.item && typeof cartItem.item === 'object') {
        // Populated item object
        cartItemId = cartItem.item._id;
      } else if (cartItem.item && typeof cartItem.item === 'string') {
        // Just the ID string
        cartItemId = cartItem.item;
      } else if (cartItem._id) {
        // Direct item structure
        cartItemId = cartItem._id;
      }
      
      return cartItemId === id;
    });
    
    setIsInCart(itemInCart);
  }, [cart, id]);

  const handleCartAction = async (e) => {
    e.preventDefault(); // Prevent link navigation
    e.stopPropagation(); // Prevent event bubbling
    
    if (isLoading) return; // Prevent multiple clicks
    
    setIsLoading(true);
    
    try {
      if (isInCart) {
        await updateCart("remove", id);
      } else {
        await updateCart("add", id, 1);
      }
    } catch (error) {
      console.error("Error updating cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="item-card">
      <ImagesContainer images={images} />
      <Link
        href={`/details/${id}`}
        target="_blank"
        rel="noopener noreferrer"
        prefetch={false}
        className="item-link"
      >
        <div className="item-info">
          <div className="item-name">{name}</div>
          <div className="item-description">{description}</div>
          <div className="item-price">${price}</div>
        </div>
      </Link>

      <button
        className={`cart-button ${isInCart ? "added" : ""} ${isLoading ? "loading" : ""}`}
        onClick={handleCartAction}
        disabled={isLoading}
      >
        <img
          src={isInCart ? "/images/remove-cart.png" : "/images/add-to-cart.png"}
          alt={isInCart ? "Remove from cart" : "Add to cart"}
          className="cart-icon"
        />
        {isLoading && <span className="loading-text">...</span>}
      </button>
    </div>
  );
}