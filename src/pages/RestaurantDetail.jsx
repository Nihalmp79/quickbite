import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import CartSidebar from "../components/CartSidebar"

const BASE_URL = "http://localhost:5003"

const RestaurantDetail = () => {
  const { id } = useParams()
  const { token } = useAuth()
  const { addItem, itemCount } = useCart()
  const navigate = useNavigate()
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cartOpen, setCartOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState("All")
  const [added, setAdded] = useState({})

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const response = await fetch(`${BASE_URL}/restaurants/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await response.json()
        setRestaurant(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchRestaurant()
  }, [id])

  const handleAddItem = (item) => {
    addItem(item, restaurant.id, restaurant.name)
    setAdded(prev => ({ ...prev, [item.id]: true }))
    setTimeout(() => setAdded(prev => ({ ...prev, [item.id]: false })), 1000)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400">Loading menu...</p>
    </div>
  )

  if (!restaurant) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400">Restaurant not found</p>
    </div>
  )

  const categories = ["All", ...new Set(restaurant.menuItems.map(i => i.category))]
  const filteredItems = activeCategory === "All"
    ? restaurant.menuItems
    : restaurant.menuItems.filter(i => i.category === activeCategory)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="relative h-64 bg-gray-200 overflow-hidden">
        {restaurant.image ? (
          <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🍽️</div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <p className="text-gray-200 mt-1">{restaurant.description}</p>
          <div className="flex gap-4 mt-2 text-sm">
            <span>⭐ {restaurant.rating.toFixed(1)}</span>
            <span>🕐 {restaurant.deliveryTime} mins</span>
            <span>Min order ₹{restaurant.minOrder}</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Cart button */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700">
            ← Back
          </button>
          <button
            onClick={() => setCartOpen(true)}
            className="relative bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition duration-200"
          >
            🛒 View cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition duration-200 ${
                activeCategory === cat
                  ? "bg-orange-500 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu items */}
        <div className="grid grid-cols-1 gap-4">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4">
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{item.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{item.description}</p>
                <p className="text-orange-500 font-bold mt-2">₹{item.price}</p>
              </div>
              <button
                onClick={() => handleAddItem(item)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                  added[item.id]
                    ? "bg-green-500 text-white"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
              >
                {added[item.id] ? "Added ✓" : "Add"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  )
}

export default RestaurantDetail