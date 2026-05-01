import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"

const BASE_URL = "http://localhost:5003"

const STATUS_OPTIONS = ["Pending", "Confirmed", "Preparing", "On the way", "Delivered", "Cancelled"]

const statusColors = {
  Pending: "bg-yellow-50 text-yellow-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Preparing: "bg-orange-50 text-orange-700",
  "On the way": "bg-purple-50 text-purple-700",
  Delivered: "bg-green-50 text-green-700",
  Cancelled: "bg-red-50 text-red-700"
}

const Admin = () => {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("orders")
  const [updating, setUpdating] = useState(null)

  // restaurant form
  const [restForm, setRestForm] = useState({
    name: "",
    description: "",
    category: "Fast Food",
    deliveryTime: 30,
    minOrder: 150,
    image: ""
  })

  // menu item form
  const [menuForm, setMenuForm] = useState({
    restaurantId: "",
    name: "",
    description: "",
    price: "",
    category: "",
    image: ""
  })

  const [restSuccess, setRestSuccess] = useState("")
  const [menuSuccess, setMenuSuccess] = useState("")
  const [restError, setRestError] = useState("")
  const [menuError, setMenuError] = useState("")

  useEffect(() => {
    fetchAllOrders()
    fetchRestaurants()
  }, [])

  const fetchAllOrders = async () => {
    try {
      const response = await fetch(`${BASE_URL}/orders/all`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setOrders(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchRestaurants = async () => {
    try {
      const response = await fetch(`${BASE_URL}/restaurants`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setRestaurants(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    }
  }

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId)
    try {
      const response = await fetch(`${BASE_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      })
      const updated = await response.json()
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o))
    } catch (err) {
      console.error(err)
    } finally {
      setUpdating(null)
    }
  }

  const addRestaurant = async (e) => {
    e.preventDefault()
    setRestError("")
    setRestSuccess("")
    try {
      const response = await fetch(`${BASE_URL}/restaurants`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(restForm)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setRestSuccess(`"${data.name}" added successfully!`)
      setRestaurants(prev => [...prev, data])
      setRestForm({
        name: "", description: "", category: "Fast Food",
        deliveryTime: 30, minOrder: 150, image: ""
      })
    } catch (err) {
      setRestError(err.message || "Failed to add restaurant")
    }
  }

  const addMenuItem = async (e) => {
    e.preventDefault()
    setMenuError("")
    setMenuSuccess("")
    try {
      const response = await fetch(
        `${BASE_URL}/restaurants/${menuForm.restaurantId}/menu`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: menuForm.name,
            description: menuForm.description,
            price: parseFloat(menuForm.price),
            category: menuForm.category,
            image: menuForm.image
          })
        }
      )
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setMenuSuccess(`"${data.name}" added successfully!`)
      setMenuForm(prev => ({
        ...prev,
        name: "", description: "",
        price: "", category: "", image: ""
      }))
    } catch (err) {
      setMenuError(err.message || "Failed to add menu item")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
              activeTab === "orders"
                ? "bg-orange-500 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("restaurants")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
              activeTab === "restaurants"
                ? "bg-orange-500 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
            }`}
          >
            Add Restaurant
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
              activeTab === "menu"
                ? "bg-orange-500 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
            }`}
          >
            Add Menu Item
          </button>
        </div>

        {/* Orders tab */}
        {activeTab === "orders" && (
          <div>
            {loading ? (
              <div className="grid grid-cols-1 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white border border-gray-200 rounded-lg p-5 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-4xl mb-4">📦</p>
                <p className="text-gray-400 text-lg">No orders yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {orders.map(order => (
                  <div
                    key={order.id}
                    className="bg-white border border-gray-200 rounded-lg p-5"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h2 className="font-bold text-gray-900">
                          Order #{order.id} — {order.restaurant.name}
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                          {order.user.name} · {order.user.phone || order.user.email}
                        </p>
                        <p className="text-gray-400 text-sm mt-1">
                          📍 {order.address}
                        </p>
                        {order.notes && (
                          <p className="text-gray-400 text-sm mt-1">
                            📝 {order.notes}
                          </p>
                        )}
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[order.status]}`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="text-gray-500 text-sm mb-3 bg-gray-50 rounded-lg p-3">
                      {order.items.map(i => (
                        <span key={i.id} className="mr-3">
                          {i.menuItem.name} x{i.quantity}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-orange-500 text-lg">
                        ₹{order.total.toFixed(2)}
                      </span>
                      <div className="flex items-center gap-2">
                        {updating === order.id && (
                          <span className="text-xs text-gray-400">Updating...</span>
                        )}
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updating === order.id}
                          className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add restaurant tab */}
        {activeTab === "restaurants" && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Restaurant</h2>

            {restSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg mb-4">
                {restSuccess}
              </div>
            )}
            {restError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">
                {restError}
              </div>
            )}

            <form onSubmit={addRestaurant}>
              <div className="grid grid-cols-1 gap-4">
                <input
                  value={restForm.name}
                  onChange={(e) => setRestForm({ ...restForm, name: e.target.value })}
                  placeholder="Restaurant name *"
                  required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <input
                  value={restForm.description}
                  onChange={(e) => setRestForm({ ...restForm, description: e.target.value })}
                  placeholder="Description"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <select
                  value={restForm.category}
                  onChange={(e) => setRestForm({ ...restForm, category: e.target.value })}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {["Fast Food", "Pizza", "Indian", "Chinese", "Desserts"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    value={restForm.deliveryTime}
                    onChange={(e) => setRestForm({ ...restForm, deliveryTime: parseInt(e.target.value) })}
                    placeholder="Delivery time (mins)"
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="number"
                    value={restForm.minOrder}
                    onChange={(e) => setRestForm({ ...restForm, minOrder: parseFloat(e.target.value) })}
                    placeholder="Min order (₹)"
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <input
                  value={restForm.image}
                  onChange={(e) => setRestForm({ ...restForm, image: e.target.value })}
                  placeholder="Image URL (optional)"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 font-medium"
                >
                  Add Restaurant
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Add menu item tab */}
        {activeTab === "menu" && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Menu Item</h2>

            {menuSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg mb-4">
                {menuSuccess}
              </div>
            )}
            {menuError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">
                {menuError}
              </div>
            )}

            <form onSubmit={addMenuItem}>
              <div className="grid grid-cols-1 gap-4">

                {/* Restaurant dropdown */}
                <select
                  value={menuForm.restaurantId}
                  onChange={(e) => setMenuForm({ ...menuForm, restaurantId: e.target.value })}
                  required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Select restaurant *</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>

                <input
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  placeholder="Item name *"
                  required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <input
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  placeholder="Description"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    placeholder="Price (₹) *"
                    required
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    placeholder="Category (e.g. Burgers) *"
                    required
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <input
                  value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  placeholder="Image URL (optional)"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 font-medium"
                >
                  Add Menu Item
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default Admin