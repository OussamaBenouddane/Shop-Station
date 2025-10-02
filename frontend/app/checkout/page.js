"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./checkout.css";

export default function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Payment form fields
  const [formData, setFormData] = useState({
    cardNumber: "",
    cardName: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    billingAddress: "",
    city: "",
    zipCode: "",
    country: "",
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await fetch("http://localhost:5555/checkout/my", {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch cart");
        const data = await res.json();
        setCart(data.items || []);
        const totalPrice = data.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        setTotal(totalPrice);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, "");
    const formatted = cleaned.match(/.{1,4}/g);
    return formatted ? formatted.join(" ") : cleaned;
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\s/g, "");
    if (value.length <= 16 && /^\d*$/.test(value)) {
      setFormData((prev) => ({
        ...prev,
        cardNumber: value,
      }));
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (formData.cardNumber.length !== 16) {
      alert("Please enter a valid 16-digit card number");
      return;
    }
    if (formData.cvv.length !== 3) {
      alert("Please enter a valid 3-digit CVV");
      return;
    }

    try {
      const res = await fetch("http://localhost:5555/checkout/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Payment failed");
        return;
      }
      alert("Payment successful!");
      router.push("/");
    } catch (err) {
      console.error("Payment error:", err);
      alert("Server error");
    }
  };

  if (loading) return <p className="loading-text">Loading...</p>;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 15 }, (_, i) => currentYear + i);
  const months = [
    { value: "01", label: "01 - January" },
    { value: "02", label: "02 - February" },
    { value: "03", label: "03 - March" },
    { value: "04", label: "04 - April" },
    { value: "05", label: "05 - May" },
    { value: "06", label: "06 - June" },
    { value: "07", label: "07 - July" },
    { value: "08", label: "08 - August" },
    { value: "09", label: "09 - September" },
    { value: "10", label: "10 - October" },
    { value: "11", label: "11 - November" },
    { value: "12", label: "12 - December" },
  ];

  return (
    <div className="checkout-container">
      <div className="checkout-box">
        <h1>Secure Checkout</h1>

        <div className="order-summary">
          <h2>Order Summary</h2>
          <ul className="cart-list">
            {cart.map((item) => (
              <li key={item._id}>
                <span className="item-details">
                  {item.name} × {item.quantity}
                </span>
                <span className="item-price">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="total-section">
            <span className="total-label">Total:</span>
            <span className="total-amount">${total.toFixed(2)}</span>
          </div>
        </div>

        <form className="checkout-form" onSubmit={handlePayment}>
          <h2>Payment Information</h2>

          <div className="form-group">
            <label htmlFor="cardNumber">Card Number</label>
            <input
              id="cardNumber"
              name="cardNumber"
              className="checkout-input"
              type="text"
              placeholder="1234 5678 9012 3456"
              value={formatCardNumber(formData.cardNumber)}
              onChange={handleCardNumberChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cardName">Cardholder Name</label>
            <input
              id="cardName"
              name="cardName"
              className="checkout-input"
              type="text"
              placeholder="John Doe"
              value={formData.cardName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="expiryMonth">Expiry Month</label>
              <select
                id="expiryMonth"
                name="expiryMonth"
                className="checkout-select"
                value={formData.expiryMonth}
                onChange={handleInputChange}
                required
              >
                <option value="">Month</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="expiryYear">Expiry Year</label>
              <select
                id="expiryYear"
                name="expiryYear"
                className="checkout-select"
                value={formData.expiryYear}
                onChange={handleInputChange}
                required
              >
                <option value="">Year</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cvv">CVV</label>
              <input
                id="cvv"
                name="cvv"
                className="checkout-input"
                type="text"
                placeholder="123"
                maxLength="3"
                value={formData.cvv}
                onChange={(e) => {
                  if (/^\d*$/.test(e.target.value)) {
                    handleInputChange(e);
                  }
                }}
                required
              />
            </div>
          </div>

          <h2>Billing Address</h2>

          <div className="form-group">
            <label htmlFor="billingAddress">Street Address</label>
            <input
              id="billingAddress"
              name="billingAddress"
              className="checkout-input"
              type="text"
              placeholder="123 Main Street"
              value={formData.billingAddress}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                className="checkout-input"
                type="text"
                placeholder="New York"
                value={formData.city}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="zipCode">ZIP Code</label>
              <input
                id="zipCode"
                name="zipCode"
                className="checkout-input"
                type="text"
                placeholder="10001"
                value={formData.zipCode}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="country">Country</label>
            <select
              id="country"
              name="country"
              className="checkout-select"
              value={formData.country}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Country</option>
              <option value="US">United States</option>
              <option value="CA">Canada</option>
              <option value="UK">United Kingdom</option>
              <option value="AU">Australia</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="IT">Italy</option>
              <option value="ES">Spain</option>
              <option value="JP">Japan</option>
              <option value="CN">China</option>
            </select>
          </div>

          <button className="checkout-button" type="submit">
            Complete Payment - ${total.toFixed(2)}
          </button>

          <p className="security-note">
            🔒 Your payment information is secure and encrypted
          </p>
        </form>
      </div>
    </div>
  );
}