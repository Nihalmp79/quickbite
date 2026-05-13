import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useOrders } from "../context/OrderContext"
import RatingModal from "../components/RatingModel"

const BASE_URL = "http://localhost:5003"

const STEPS = ["Pending", "Confirmed", "Preparing", "On the way", "Delivered"]

const statusColors = {
  Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  Preparing: "bg-orange-50 text-orange-700 border-orange-200",
  "On the way": "bg-purple-50 text-purple-700 border-purple-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200"
}

const OrderDetail = () => {
  const { id } = useParams()
  const { token } = useAuth()
  const { cancelOrder } = useOrders()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`${BASE_URL}/orders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await response.json()
        setOrder(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchOrder()
  }, [id])

  const [showRating, setShowRating] = useState(false)

  const handleCancel = async () => {
    const result = await cancelOrder(parseInt(id))
    if (result.success) {
      setOrder(prev => ({ ...prev, status: "Cancelled" }))
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400">Loading order...</p>
    </div>
  )

  if (!order) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400">Order not found</p>
    </div>
  )

  const currentStep = STEPS.indexOf(order.status)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <button onClick={() => navigate("/orders")} className="text-gray-500 hover:text-gray-700 mb-6">
          ← Back to orders
        </button>

        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{order.restaurant.name}</h1>
              <p className="text-gray-500 text-sm mt-1">Order #{order.id}</p>
            </div>
            <span className={`text-sm font-medium px-3 py-1 rounded-full border ${statusColors[order.status]}`}>
              {order.status}
            </span>
          </div>

          {/* Progress tracker */}
          {order.status !== "Cancelled" && (
            <div className="mb-6">
              <div className="flex items-center justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200">
                  <div
                    className="h-full bg-orange-500 transition-all duration-500"
                    style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
                  />
                </div>
                {STEPS.map((step, index) => (
                  <div key={step} className="flex flex-col items-center relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      index <= currentStep
                        ? "bg-orange-500 text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}>
                      {index <= currentStep ? "✓" : index + 1}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 text-center w-16">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order items */}
          <div className="border-t border-gray-100 pt-4">
            {order.items.map(item => (
              <div key={item.id} className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium text-gray-900">{item.menuItem.name}</p>
                  <p className="text-gray-400 text-sm">x{item.quantity}</p>
                </div>
                <p className="font-medium text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-3 mt-3">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-orange-500">₹{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery address */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-1">Delivery address</p>
            <p className="text-gray-500 text-sm">{order.address}</p>
          </div>

          {order.status === "Delivered" && (
            <button
              onClick={() => setShowRating(true)}
              className="mt-4 w-full bg-orange-50 border border-orange-200 text-orange-600 py-2 rounded-lg hover:bg-orange-100 transition duration-200 text-sm font-medium"
            >
              ⭐ Rate this restaurant
            </button>
          )}

          {showRating && (
            <RatingModal
              restaurantId={order.restaurant.id}
              restaurantName={order.restaurant.name}
              onClose={() => setShowRating(false)}
              onRated={() => {
                setShowRating(false)
              }}
            />
          )}

          {/* Cancel button */}
          {order.status === "Pending" && (
            <button
              onClick={handleCancel}
              className="mt-4 w-full border border-red-200 text-red-600 py-2 rounded-lg hover:bg-red-50 transition duration-200 text-sm font-medium"
            >
              Cancel order
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrderDetail