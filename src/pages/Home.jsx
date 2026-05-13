import { useState, useEffect, useMemo } from "react"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import RestaurantCard from "../components/RestaurantCard"
import CartSidebar from "../components/CartSidebar"

const BASE_URL = "http://localhost:5003"
const CATEGORIES = ["All", "Fast Food", "Pizza", "Indian", "Chinese", "Desserts"]

const Home = () => {
  const { token } = useAuth()
  const { itemCount } = useCart()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [cartOpen, setCartOpen] = useState(false)
  const [minRating, setMinRating] = useState(0)
  const [sortBy, setSortBy] = useState("rating")

  useEffect(() => {
  if (!token) return
  const fetchRestaurants = async () => {
    try {
      const response = await fetch(`${BASE_URL}/restaurants`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setRestaurants(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
  fetchRestaurants()
}, [token])

  // update filtered with new filters
const filtered = useMemo(() =>
  restaurants
    .filter(r => category === "All" || r.category === category)
    .filter(r => r.rating >= minRating)
    .filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating
      if (sortBy === "deliveryTime") return a.deliveryTime - b.deliveryTime
      if (sortBy === "minOrder") return a.minOrder - b.minOrder
      return 0
    })
, [restaurants, category, search, minRating, sortBy])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Restaurants</h1>
            <p className="text-gray-500 mt-1">Order food from the best restaurants</p>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition duration-200 font-medium"
          >
            🛒 Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        {/* Search */}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search restaurants..."
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4"
        />

        {/* Categories */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition duration-200 ${
                category === cat
                  ? "bg-orange-500 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>


        <div className="flex gap-3 mb-6 flex-wrap items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Min rating:</span>
            <select
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value={0}>All</option>
              <option value={3}>3+ ⭐</option>
              <option value={4}>4+ ⭐</option>
              <option value={4.5}>4.5+ ⭐</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="rating">Top rated</option>
              <option value="deliveryTime">Fastest delivery</option>
              <option value="minOrder">Lowest min order</option>
            </select>
          </div>
        </div>

        {/* Restaurants grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">🍽️</p>
            <p className="text-gray-400 text-lg">No restaurants found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
        )}
      </div>

      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  )
}

export default Home