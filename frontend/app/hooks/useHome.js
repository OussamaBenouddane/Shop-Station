import { useState, useEffect, useCallback } from "react";

export function useHome() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5555/items", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch items");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error("Error fetching items:", err);
      setError("Could not load items.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5555/users/notifications", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setNotifications([]);
    }
  }, []);

  const fetchUserAndCart = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5555/users/me", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUserId(data.user?._id || null);

        if (data.user?._id) {
          const cartRes = await fetch("http://localhost:5555/cart", {
            credentials: "include",
          });
          if (cartRes.ok) {
            const cartData = await cartRes.json();
            setCart(cartData);
          } else {
            setCart([]);
          }

          // Fetch notifications when user is logged in
          await fetchNotifications();
        } else {
          setCart([]);
          setNotifications([]);
        }
      } else {
        setUserId(null);
        setCart([]);
        setNotifications([]);
      }
    } catch (err) {
      console.error("Error fetching user/cart:", err);
      setUserId(null);
      setCart([]);
      setNotifications([]);
    }
  }, [fetchNotifications]);

  const updateCart = useCallback(async (action, itemId, quantity = 1) => {
    if (!userId) {
      alert("Please log in to add items to cart");
      return;
    }

    try {
      let res;
      if (action === "add") {
        res = await fetch(`http://localhost:5555/cart/${itemId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ quantity }),
        });
      } else if (action === "remove") {
        res = await fetch(`http://localhost:5555/cart/${itemId}`, {
          method: "DELETE",
          credentials: "include",
        });
      } else if (action === "update") {
        res = await fetch(`http://localhost:5555/cart/${itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ quantity }),
        });
      } else if (action === "clear") {
        await Promise.all(
          cart.map((c) =>
            fetch(`http://localhost:5555/cart/${c.item._id}`, {
              method: "DELETE",
              credentials: "include",
            })
          )
        );
        setCart([]);
        return;
      }

      if (res && res.ok) {
        const updatedCart = await res.json();
        setCart(updatedCart);
      } else if (res) {
        console.log(res);
        const errorData = await res.json();
        if (res.status === 401) {
          alert("Please log in to manage your cart");
          setUserId(null);
          setCart([]);
        }
      }
    } catch (err) {
      console.error("Cart update failed:", err);
      alert("Failed to update cart. Please try again.");
    }
  }, [userId, cart]);

  const deleteNotification = useCallback(async (notificationId) => {
    try {
      const res = await fetch(`http://localhost:5555/users/notifications/${notificationId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        setNotifications((prev) => prev.filter((notif) => notif._id !== notificationId));
      } else {
        alert("Failed to delete notification");
      }
    } catch (err) {
      console.error("Error deleting notification:", err);
      alert("Failed to delete notification. Please try again.");
    }
  }, []);

  const deleteAllNotifications = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5555/users/notifications", {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        setNotifications([]);
      } else {
        alert("Failed to delete notifications");
      }
    } catch (err) {
      console.error("Error deleting all notifications:", err);
      alert("Failed to delete notifications. Please try again.");
    }
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    fetchItems();
    fetchUserAndCart();
  }, [fetchItems, fetchUserAndCart]);

  return {
    items: filteredItems,
    cart,
    notifications,
    userId,
    loading,
    error,
    selectedCategory,
    searchTerm,
    updateCart,
    deleteNotification,
    deleteAllNotifications,
    setSelectedCategory,
    setSearchTerm,
    fetchItems
  };
}