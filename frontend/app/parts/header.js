import Link from "next/link";
import { useState } from "react";
import Sidebar from "../elements/sidebar";
import "./header.css";

export default function Header({
  userId,
  cart = [],
  updateCart, 
  notifications = [],
  deleteNotification,
  deleteAllNotifications,
  searchTerm,
  onSearchChange,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <header className="header">
      <img src="/images/full_logo.png" className="logo" />
      <div className="search-container">
        <img src="/images/search-icon.png" className="search-icon" />
        <input
          type="text"
          placeholder="Search..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="icons-container">
        <Link href={`/profile/${userId}`} target="_blank">
          <img src="/images/profile.png" className="profile-icon header-icon" />
        </Link>
        <Link href="/create">
          <img src="/images/add-new.png" className="add-item header-icon" />
        </Link>
        <div className="icon-wrapper">
          {notifications.length > 0 && <span className="icon-number">{notifications.length}</span>}
          <img
            src="/images/notification-icon.png"
            className="notif header-icon"
            onClick={() => setNotifOpen(true)}
          />
        </div>
        <div className="icon-wrapper">
          {cart.length > 0 ? <span className="icon-number">{cart.length}</span> : null}
          <img
            src="/images/shopping-cart.png"
            className="cart header-icon"
            onClick={() => setCartOpen(true)}
          />
        </div>
      </div>

      {/* Notifications Sidebar */}
      <Sidebar
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        deleteNotification={deleteNotification}
        deleteAllNotifications={deleteAllNotifications}
        type="notif"
      />

      {/* Cart Sidebar */}
      <Sidebar
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        type="cart"
        items={cart.map((c) => ({
          id: c.item?._id,
          name: c.item?.name,
          price: c.item?.price,
          image: `/uploads/${c.item?.images?.[0]}`,
          quantity: c.quantity,
        }))}
        updateCart={updateCart} // 👈 pass down
      />
    </header>
  );
}
