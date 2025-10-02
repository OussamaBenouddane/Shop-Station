export default function ItemInfo({ item }) {
  return (
    <div className="item-info">
      <h2 className="text-2xl font-bold mb-4">{item.name}</h2>
      <p className="text-gray-600 mb-3">{item.description}</p>
      <p className="mb-2">
        <strong>Category:</strong> {item.category}
      </p>
      <p className="text-xl font-semibold text-green-600">
        <strong>Price:</strong> ${item.price}
      </p>
    </div>
  );
}
