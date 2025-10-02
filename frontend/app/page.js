"use client";
import Header from "./parts/header";
import CategoryNav from "./parts/cat_nav";
import ShopPart from "./parts/shop_part";
import { useHome } from "./hooks/useHome";
import "./globals.css";

export default function Home() {
  const {
    items,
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
    setSearchTerm
  } = useHome();

  if (loading) {
    return (
      <div>
        <Header
          userId={userId}
          cart={cart}
          notifications={notifications}
          updateCart={updateCart}
          deleteNotification={deleteNotification}
          deleteAllNotifications={deleteAllNotifications}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <CategoryNav onCategorySelect={setSelectedCategory} />
        <p style={{ textAlign: "center", marginTop: "20px" }}>Loading items...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Header
          userId={userId}
          cart={cart}
          notifications={notifications}
          updateCart={updateCart}
          deleteNotification={deleteNotification}
          deleteAllNotifications={deleteAllNotifications}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <CategoryNav onCategorySelect={setSelectedCategory} />
        <p style={{ textAlign: "center", color: "red", marginTop: "20px" }}>
          {error}
        </p>
      </div>
    );
  }

  return (
    <div>
      <Header
        userId={userId}
        cart={cart}
        notifications={notifications}
        updateCart={updateCart}
        deleteNotification={deleteNotification}
        deleteAllNotifications={deleteAllNotifications}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
      <CategoryNav onCategorySelect={setSelectedCategory} />
      <ShopPart 
        items={items} 
        updateCart={updateCart} 
        cart={cart}
        userId={userId}
      />
    </div>
  );
}