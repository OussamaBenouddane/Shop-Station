import './shop_part.css';
import ItemCard from "../elements/item_card";

export default function ShopPart({ items = [], updateCart, cart = [], userId }) {
  // filter out items with 0 stock
  const availableItems = items.filter(item => item.quantity > 0);

  if (availableItems.length === 0) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px", color: "#666" }}>
        <h3>No items available</h3>
        <p>Please check back later</p>
      </div>
    );
  }

  return (
    <div className="shop-part">
      {availableItems.map((item) => (
        <ItemCard
          key={item._id}
          id={item._id}
          images={item.images}
          name={item.name}
          description={item.description}
          price={item.price}
          updateCart={updateCart}
          cart={cart}
          userId={userId}
        />
      ))}
    </div>
  );
}
