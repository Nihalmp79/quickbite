import { useState } from "react"
import { useCart } from "../context/CartContext"
import { useOrders } from "../context/OrderContext"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

const CartSidebar = ({ isOpen, onClose }) => {
  const { items, total, restaurantId, restaurantName, updateQuantity, clearCart } = useCart()
  const { placeOrder } = useOrders()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [address, setAddress] = useState(user?.address || "")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleCheckout = async () => {
    if (!address.trim()) {
      setError("Please enter a delivery address")
      return
    }
    setLoading(true)
    setError("")

    const result = await placeOrder({
      restaurantId,
      address,
      notes,
      items: items.map(i => ({ menuItemId: i.id, quantity: i.quantity }))
    })

    setLoading(false)
    if (result.success) {
      clearCart()
      onClose()
      navigate(`/orders/${result.order.id}`)
    } else {
      setError(result.error || "Failed to place order")
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md h-full flex flex-col shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">
            Your cart {restaurantName && `— ${restaurantName}`}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-4">🛒</p>
              <p className="text-gray-400">Your cart is empty</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-orange-500 text-sm">₹{item.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-sm font-bold"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 flex items-center justify-center text-sm font-bold text-orange-600"
                  >
                    +
                  </button>
                </div>
                <p className="text-gray-900 font-medium w-16 text-right">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Checkout */}
        {items.length > 0 && (
          <div className="p-4 border-t border-gray-200">
            {error && (
              <p className="text-red-500 text-sm mb-3">{error}</p>
            )}
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Delivery address *"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-2"
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Special instructions (optional)"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4"
            />
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-gray-900">Total</span>
              <span className="font-bold text-orange-500 text-xl">₹{total.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition duration-200 disabled:opacity-50"
            >
              {loading ? "Placing order..." : "Place order"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartSidebar