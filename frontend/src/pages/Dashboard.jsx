
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "https://campuspress.onrender.com";
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [qty, setQty] = useState(1);
  const [printNote, setPrintNote] = useState("");

  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemStock, setItemStock] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    fetch(`${API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Session expired");
        return data;
      })
      .then((data) => setUser(data.user))
      .catch((err) => {
        setError(err.message);
        localStorage.removeItem("token");
        navigate("/");
      });

    fetch(`${API_URL}/items`)
      .then((res) => res.json())
      .then((data) => setItems(data));

    fetch(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data));
  }, [navigate, token]);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/");
  }

  function handleOrder(itemId) {
    fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        item_id: itemId,
        quantity: qty,
        print_note: printNote,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          alert(data.error);
        } else {
          alert(data.message);
          window.location.reload();
        }
      });
  }

  function handleAddItem(event) {
    event.preventDefault();
    fetch(`${API_URL}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: itemName,
        price: itemPrice,
        quantity: itemStock,
      }),
    }).then(() => window.location.reload());
  }

  function handleUpdateStock(id, currentStock) {
    const newStock = prompt("Enter updated stock quantity:", currentStock);
    if (!newStock) return;

    fetch(`${API_URL}/items/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity: newStock }),
    }).then(() => window.location.reload());
  }

  function handleDeleteItem(id) {
    fetch(`${API_URL}/items/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }).then(() => window.location.reload());
  }

  function handleCompleteOrder(id) {
    fetch(`${API_URL}/orders/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }).then(() => window.location.reload());
  }

  if (!user) return <p>Loading...</p>;

  return (
    <div className="dashboard-container">
      <header className="topbar">
        <h2>CampusPress — Welcome, {user.username} ({user.role})</h2>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </header>

      {error && <p className="error-msg">{error}</p>}

      {user.role === "admin" ? (
        <div className="admin-section">
          <h3>Add New Printable Stock</h3>
          <form onSubmit={handleAddItem} className="inline-form">
            <input
              placeholder="Item Name (e.g. Hoodie)"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Price (KES)"
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Stock Quantity"
              value={itemStock}
              onChange={(e) => setItemStock(e.target.value)}
              required
            />
            <button type="submit">Add Stock</button>
          </form>

          <h3>Manage Inventory</h3>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Price</th>
                <th>In Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>KSh {item.price}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <button onClick={() => handleUpdateStock(item.id, item.quantity)}>
                      Update Stock
                    </button>
                    <button className="btn-danger" onClick={() => handleDeleteItem(item.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>All Customer Orders</h3>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Print Note</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.customer}</td>
                  <td>{o.item}</td>
                  <td>{o.quantity}</td>
                  <td>{o.print_note}</td>
                  <td>{o.status}</td>
                  <td>
                    {o.status === "Pending" && (
                      <button onClick={() => handleCompleteOrder(o.id)}>
                        Mark Completed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="student-section">
          <h3>Order Custom Prints</h3>
          <div className="inline-form">
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Quantity"
            />
            <input
              type="text"
              value={printNote}
              onChange={(e) => setPrintNote(e.target.value)}
              placeholder="Print note (e.g. Size L, Club Logo)"
            />
          </div>

          <div className="items-grid">
            {items.map((item) => (
              <div key={item.id} className="item-card">
                <h4>{item.name}</h4>
                <p className="price-tag">KSh {item.price}</p>
                <p>Available: {item.quantity}</p>
                <button onClick={() => handleOrder(item.id)}>Order Now</button>
              </div>
            ))}
          </div>

          <h3>My Orders</h3>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Print Note</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.item}</td>
                  <td>{o.quantity}</td>
                  <td>{o.print_note}</td>
                  <td>{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}