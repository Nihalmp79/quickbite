import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"

const Navbar = () => {
  const { token, user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-orange-500">
          🍔 QuickBite
        </Link>
        {token && (
          <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-600 hover:text-orange-500 transition duration-200 text-sm">
              Restaurants
            </Link>
            <Link to="/orders" className="text-gray-600 hover:text-orange-500 transition duration-200 text-sm">
              My Orders
            </Link>
            {user?.role === "admin" && (
              <Link to="/admin" className="text-gray-600 hover:text-orange-500 transition duration-200 text-sm">
                Admin
              </Link>
            )}
            <Link to="/profile"
              className="text-gray-600 hover:text-orange-500 transition duration-200 text-sm">
              {user?.name}
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-lg transition duration-200"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar