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
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("orders")
  const [updating, setUpdating] = useState(null)
  const [editingRest, setEditingRest] = useState(null)
  const [editingMenu, setEditingMenu] = useState(null)

  // restaurant form
  const [restForm, setRestForm] = useState({
    name: "", description: "", category: "Fast Food",
    deliveryTime: 30, minOrder: 150, image: ""
  })

  // menu item form
  const [menuForm, setMenuForm] = useState({
    restaurantId: "", name: "", description: "",
    price: "", category: "", image: ""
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

  const fetchMenuItems = async (restaurantId) => {
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setMenuItems(data.menuItems || [])
      setSelectedRestaurant(data)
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
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(restForm)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setRestSuccess(`"${data.name}" added successfully!`)
      setRestaurants(prev => [...prev, data])
      setRestForm({ name: "", description: "", category: "Fast Food", deliveryTime: 30, minOrder: 150, image: "" })
    } catch (err) {
      setRestError(err.message || "Failed to add restaurant")
    }
  }

  const updateRestaurant = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${editingRest.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editingRest)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setRestaurants(prev => prev.map(r => r.id === data.id ? data : r))
      setEditingRest(null)
      setRestSuccess("Restaurant updated!")
    } catch (err) {
      setRestError("Failed to update restaurant")
    }
  }

  const deleteRestaurant = async (id) => {
    if (!confirm("Delete this restaurant? All menu items will be deleted too.")) return
    try {
      await fetch(`${BASE_URL}/restaurants/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      })
      setRestaurants(prev => prev.filter(r => r.id !== id))
      if (selectedRestaurant?.id === id) {
        setSelectedRestaurant(null)
        setMenuItems([])
      }
    } catch (err) {
      console.error(err)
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
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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
      setMenuSuccess(`"${data.name}" added!`)
      // refresh menu if viewing same restaurant
      if (selectedRestaurant?.id === parseInt(menuForm.restaurantId)) {
        setMenuItems(prev => [...prev, data])
      }
      setMenuForm(prev => ({ ...prev, name: "", description: "", price: "", category: "", image: "" }))
    } catch (err) {
      setMenuError(err.message || "Failed to add menu item")
    }
  }

  const updateMenuItem = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${BASE_URL}/restaurants/menu/${editingMenu.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: editingMenu.name,
          description: editingMenu.description,
          price: parseFloat(editingMenu.price),
          category: editingMenu.category,
          image: editingMenu.image,
          isAvailable: editingMenu.isAvailable
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setMenuItems(prev => prev.map(m => m.id === data.id ? data : m))
      setEditingMenu(null)
    } catch (err) {
      console.error(err)
    }
  }

  const TABS = [
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "restaurants", label: "Restaurants" },
    { id: "addRest", label: "Add Restaurant" },
    { id: "addMenu", label: "Add Menu Item" },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                activeTab === tab.id
                  ? "bg-orange-500 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── ORDERS TAB ── */}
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
                  <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h2 className="font-bold text-gray-900">
                          Order #{order.id} — {order.restaurant.name}
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                          {order.user.name} · {order.user.phone || order.user.email}
                        </p>
                        <p className="text-gray-400 text-sm mt-1">📍 {order.address}</p>
                        {order.notes && <p className="text-gray-400 text-sm mt-1">📝 {order.notes}</p>}
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[order.status]}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-gray-500 text-sm mb-3 bg-gray-50 rounded-lg p-3">
                      {order.items.map(i => (
                        <span key={i.id} className="mr-3">{i.menuItem.name} x{i.quantity}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-orange-500 text-lg">₹{order.total.toFixed(2)}</span>
                      <div className="flex items-center gap-2">
                        {updating === order.id && <span className="text-xs text-gray-400">Updating...</span>}
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updating === order.id}
                          className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── RESTAURANTS TAB ── */}
        {activeTab === "restaurants" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Restaurant list */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                All Restaurants ({restaurants.length})
              </h2>
              {restaurants.length === 0 ? (
                <p className="text-gray-400">No restaurants yet</p>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {restaurants.map(r => (
                    <div
                      key={r.id}
                      className={`bg-white border rounded-lg p-4 cursor-pointer transition duration-200 ${
                        selectedRestaurant?.id === r.id
                          ? "border-orange-400 shadow-md"
                          : "border-gray-200 hover:shadow-md"
                      }`}
                    >
                      {editingRest?.id === r.id ? (
                        // Edit form
                        <form onSubmit={updateRestaurant}>
                          <div className="grid grid-cols-1 gap-3">
                            <input
                              value={editingRest.name}
                              onChange={(e) => setEditingRest({ ...editingRest, name: e.target.value })}
                              placeholder="Name *"
                              required
                              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                            <input
                              value={editingRest.description || ""}
                              onChange={(e) => setEditingRest({ ...editingRest, description: e.target.value })}
                              placeholder="Description"
                              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                            <select
                              value={editingRest.category}
                              onChange={(e) => setEditingRest({ ...editingRest, category: e.target.value })}
                              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            >
                              {["Fast Food", "Pizza", "Indian", "Chinese", "Desserts"].map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="number"
                                value={editingRest.deliveryTime}
                                onChange={(e) => setEditingRest({ ...editingRest, deliveryTime: parseInt(e.target.value) })}
                                placeholder="Delivery time"
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                              <input
                                type="number"
                                value={editingRest.minOrder}
                                onChange={(e) => setEditingRest({ ...editingRest, minOrder: parseFloat(e.target.value) })}
                                placeholder="Min order"
                                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              />
                            </div>
                            <input
                              value={editingRest.image || ""}
                              onChange={(e) => setEditingRest({ ...editingRest, image: e.target.value })}
                              placeholder="Image URL"
                              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                            <label className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="checkbox"
                                checked={editingRest.isOpen}
                                onChange={(e) => setEditingRest({ ...editingRest, isOpen: e.target.checked })}
                              />
                              Restaurant is open
                            </label>
                            <div className="flex gap-2">
                              <button type="submit"
                                className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm hover:bg-orange-600 transition duration-200">
                                Save
                              </button>
                              <button type="button" onClick={() => setEditingRest(null)}
                                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-200 transition duration-200">
                                Cancel
                              </button>
                            </div>
                          </div>
                        </form>
                      ) : (
                        // Display mode
                        <div onClick={() => fetchMenuItems(r.id)}>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              {r.image && (
                                <img src={r.image} alt={r.name}
                                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                              )}
                              <div>
                                <h3 className="font-bold text-gray-900">{r.name}</h3>
                                <p className="text-gray-500 text-sm">{r.category}</p>
                                <div className="flex gap-3 text-xs text-gray-400 mt-1">
                                  <span>🕐 {r.deliveryTime} mins</span>
                                  <span>Min ₹{r.minOrder}</span>
                                  <span className={r.isOpen ? "text-green-500" : "text-red-400"}>
                                    {r.isOpen ? "● Open" : "● Closed"}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingRest(r) }}
                                className="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 rounded hover:bg-blue-50 transition duration-200"
                              >
                                Edit
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); deleteRestaurant(r.id) }}
                                className="text-red-400 hover:text-red-600 text-sm px-2 py-1 rounded hover:bg-red-50 transition duration-200"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-blue-500 mt-2">
                            Click to view menu →
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Menu items panel */}
            <div>
              {selectedRestaurant ? (
                <>
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    {selectedRestaurant.name} — Menu ({menuItems.length} items)
                  </h2>
                  {menuItems.length === 0 ? (
                    <p className="text-gray-400">No menu items yet</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {menuItems.map(item => (
                        <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4">
                          {editingMenu?.id === item.id ? (
                            // Edit menu item form
                            <form onSubmit={updateMenuItem}>
                              <div className="grid grid-cols-1 gap-3">
                                <input
                                  value={editingMenu.name}
                                  onChange={(e) => setEditingMenu({ ...editingMenu, name: e.target.value })}
                                  placeholder="Name *"
                                  required
                                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                                />
                                <input
                                  value={editingMenu.description || ""}
                                  onChange={(e) => setEditingMenu({ ...editingMenu, description: e.target.value })}
                                  placeholder="Description"
                                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="number"
                                    value={editingMenu.price}
                                    onChange={(e) => setEditingMenu({ ...editingMenu, price: e.target.value })}
                                    placeholder="Price (₹)"
                                    required
                                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                  <input
                                    value={editingMenu.category}
                                    onChange={(e) => setEditingMenu({ ...editingMenu, category: e.target.value })}
                                    placeholder="Category"
                                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />
                                </div>
                                <input
                                  value={editingMenu.image || ""}
                                  onChange={(e) => setEditingMenu({ ...editingMenu, image: e.target.value })}
                                  placeholder="Image URL"
                                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                                />
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                  <input
                                    type="checkbox"
                                    checked={editingMenu.isAvailable}
                                    onChange={(e) => setEditingMenu({ ...editingMenu, isAvailable: e.target.checked })}
                                  />
                                  Item is available
                                </label>
                                <div className="flex gap-2">
                                  <button type="submit"
                                    className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm hover:bg-orange-600 transition duration-200">
                                    Save
                                  </button>
                                  <button type="button" onClick={() => setEditingMenu(null)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-200 transition duration-200">
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </form>
                          ) : (
                            // Display mode
                            <div className="flex items-center gap-3">
                              {item.image && (
                                <img src={item.image} alt={item.name}
                                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                              )}
                              <div className="flex-1">
                                <h3 className="font-bold text-gray-900">{item.name}</h3>
                                <p className="text-gray-500 text-xs">{item.category}</p>
                                <p className="text-orange-500 font-medium text-sm">₹{item.price}</p>
                                <span className={`text-xs ${item.isAvailable ? "text-green-500" : "text-red-400"}`}>
                                  {item.isAvailable ? "● Available" : "● Unavailable"}
                                </span>
                              </div>
                              <button
                                onClick={() => setEditingMenu(item)}
                                className="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 rounded hover:bg-blue-50 transition duration-200"
                              >
                                Edit
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
                  <p className="text-4xl mb-4">🍽️</p>
                  <p className="text-gray-400">Click a restaurant to view its menu</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ADD RESTAURANT TAB ── */}
        {activeTab === "addRest" && (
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
                <input value={restForm.name}
                  onChange={(e) => setRestForm({ ...restForm, name: e.target.value })}
                  placeholder="Restaurant name *" required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input value={restForm.description}
                  onChange={(e) => setRestForm({ ...restForm, description: e.target.value })}
                  placeholder="Description"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <select value={restForm.category}
                  onChange={(e) => setRestForm({ ...restForm, category: e.target.value })}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500">
                  {["Fast Food", "Pizza", "Indian", "Chinese", "Desserts"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" value={restForm.deliveryTime}
                    onChange={(e) => setRestForm({ ...restForm, deliveryTime: parseInt(e.target.value) })}
                    placeholder="Delivery time (mins)"
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                  <input type="number" value={restForm.minOrder}
                    onChange={(e) => setRestForm({ ...restForm, minOrder: parseFloat(e.target.value) })}
                    placeholder="Min order (₹)"
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                </div>
                <input value={restForm.image}
                  onChange={(e) => setRestForm({ ...restForm, image: e.target.value })}
                  placeholder="Image URL (optional)"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <button type="submit"
                  className="bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 font-medium">
                  Add Restaurant
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── ADD MENU ITEM TAB ── */}
        {activeTab === "addMenu" && (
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
                <select value={menuForm.restaurantId}
                  onChange={(e) => setMenuForm({ ...menuForm, restaurantId: e.target.value })}
                  required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500">
                  <option value="">Select restaurant *</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                <input value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  placeholder="Item name *" required
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <input value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  placeholder="Description"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    placeholder="Price (₹) *" required
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                  <input value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    placeholder="Category *" required
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                </div>
                <input value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  placeholder="Image URL (optional)"
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                <button type="submit"
                  className="bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 font-medium">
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