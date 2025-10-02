"use client";
import { useEffect, useRef } from "react";
import "./sidebar.css";
import Link from "next/link";

export default function Sidebar({
  isOpen,
  onClose,
  type,
  items = [],
  notifications = [],
  updateCart,
  deleteNotification,
  deleteAllNotifications,
}) {
  const sidebarRef = useRef(null);

  // Lock body scroll when sidebar is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Close sidebar when clicking backdrop
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 100);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Close sidebar with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  const handleQuantityChange = (itemId, newQuantity, stock) => {
    if (newQuantity >= 1) {
      const cappedValue = Math.min(newQuantity, stock || 99);
      updateCart("update", itemId, cappedValue);
    }
  };

  const incrementQuantity = (itemId, currentQuantity, stock) => {
    if (currentQuantity < (stock || 99)) {
      handleQuantityChange(itemId, currentQuantity + 1, stock);
    }
  };

  const decrementQuantity = (itemId, currentQuantity, stock) => {
    if (currentQuantity > 1) {
      handleQuantityChange(itemId, currentQuantity - 1, stock);
    }
  };

  const calculateTotal = () => {
    return items
      .reduce((acc, item) => {
        const price = item.item?.price || item.price || 0;
        const quantity = item.quantity || 0;
        return acc + price * quantity;
      }, 0)
      .toFixed(2);
  };

  const formatCartItems = () => {
    return items.map((cartItem) => {
      if (cartItem.item && typeof cartItem.item === "object") {
        return {
          id: cartItem.item._id,
          name: cartItem.item.name,
          price: cartItem.item.price,
          quantity: cartItem.quantity,
          stock: cartItem.item.quantity,
          image: cartItem.item.images?.[0]
            ? `/uploads/${cartItem.item.images[0]}`
            : "/images/placeholder.jpg",
        };
      } else {
        return {
          id: cartItem._id || cartItem.id,
          name: cartItem.name || "Unknown Item",
          price: cartItem.price || 0,
          quantity: cartItem.quantity || 1,
          stock: cartItem.stock || 99,
          image: cartItem.image || "/images/placeholder.jpg",
        };
      }
    });
  };

  const handleDeleteNotification = (notifId) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      deleteNotification(notifId);
    }
  };

  const handleDeleteAllNotifications = () => {
    if (window.confirm("Are you sure you want to delete all notifications?")) {
      deleteAllNotifications();
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const formattedItems = formatCartItems();

  return (
    <>
      <div
        className={`sidebar-container ${isOpen ? "open" : ""}`}
        ref={sidebarRef}
      >
        <div className="sidebar-header">
          <h2>{type === "cart" ? "Shopping Cart" : "Notifications"}</h2>
          <button
            onClick={onClose}
            className="close-btn"
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="sidebar-content">
          {type === "notif" ? (
            <>
              {notifications.length === 0 ? (
                <div className="empty-cart">
                  <div className="empty-cart-icon">🔔</div>
                  <h3>No notifications</h3>
                  <p>You're all caught up!</p>
                </div>
              ) : (
                <ul className="notif-list">
                  {notifications.map((notif) => (
                    <li key={notif._id} className="notif-item">
                      <div className="notif-content">
                        <p className="notif-message">{notif.message}</p>
                        <span className="notif-timestamp">
                          {formatTimestamp(notif.timestamp)}
                        </span>
                      </div>
                      <button
                        className="notif-delete-btn"
                        onClick={() => handleDeleteNotification(notif._id)}
                        aria-label="Delete notification"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              {formattedItems.length === 0 ? (
                <div className="empty-cart">
                  <div className="empty-cart-icon">🛒</div>
                  <h3>Your cart is empty</h3>
                  <p>Add some items to get started!</p>
                </div>
              ) : (
                <ul className="cart-list">
                  {formattedItems.map((item) => (
                    <li key={item.id} className="cart-item">
                      <img
                        src={`http://localhost:5555${item.image}`}
                        alt={item.name}
                        className="cart-thumb"
                        onError={(e) => {
                          e.target.src = "/images/placeholder.jpg";
                        }}
                      />
                      <div className="cart-details">
                        <p className="cart-name" title={item.name}>
                          {item.name}
                        </p>
                        <p className="cart-price">
                          ${item.price} × {item.quantity} = $
                          {(item.price * item.quantity).toFixed(2)}
                        </p>
                        <div className="qty-controls">
                          <button
                            className="qty-btn"
                            onClick={() =>
                              decrementQuantity(
                                item.id,
                                item.quantity,
                                item.stock
                              )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={item.stock || 99}
                            value={item.quantity}
                            className="qty-input"
                            onChange={(e) => {
                              const value = parseInt(e.target.value, 10);
                              if (!isNaN(value) && value > 0) {
                                handleQuantityChange(
                                  item.id,
                                  value,
                                  item.stock
                                );
                              }
                            }}
                            aria-label="Quantity"
                          />
                          <button
                            className="qty-btn"
                            onClick={() =>
                              incrementQuantity(
                                item.id,
                                item.quantity,
                                item.stock
                              )
                            }
                            disabled={item.quantity >= (item.stock || 99)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-btn"
                        onClick={() => updateCart("remove", item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {type === "notif" && notifications.length > 0 && (
          <div className="cart-footer">
            <button
              className="clear-btn"
              onClick={handleDeleteAllNotifications}
              aria-label="Clear all notifications"
            >
              Clear All Notifications
            </button>
          </div>
        )}

        {type === "cart" && formattedItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <strong>${calculateTotal()}</strong>
            </div>
            <div className="cart-actions">
              <button
                className="clear-btn"
                onClick={() => {
                  if (
                    window.confirm("Are you sure you want to clear your cart?")
                  ) {
                    updateCart("clear");
                  }
                }}
                aria-label="Clear all items from cart"
              >
                Clear All
              </button>
              <Link href="/checkout">
                <button
                  className="checkout-btn"
                  aria-label="Proceed to checkout"
                >
                  Checkout
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}