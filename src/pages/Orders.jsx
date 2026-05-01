import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useOrders } from "../context/OrderContext"
import { timeAgo } from "../utils/timeago"

const statusColors = {
  Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  Preparing: "bg-orange-50 text-orange-700 border-orange-200",
  "On the way": "bg-purple-50 text-purple-700 border-purple-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200"
}

const Orders = () => {
  const { orders, loading, fetchMyOrders } = useOrders()
  const navigate = useNavigate()

  useEffect(() => {
    fetchMyOrders()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400">Loading orders...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-4">📦</p>
            <p className="text-gray-400 text-lg">No orders yet</p>
            <p className="text-gray-300 text-sm mt-1">Order some food to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {orders.map(order => (
              <div
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                className="bg-white border border-gray-200 rounded-lg p-5 cursor-pointer hover:shadow-md transition duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="font-bold text-gray-900">{order.restaurant.name}</h2>
                    <p className="text-gray-400 text-sm mt-1">{timeAgo(order.createdAt)}</p>
                  </div>
                  <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </div>
                <div className="text-gray-500 text-sm mb-3">
                  {order.items.map(i => `${i.menuItem.name} x${i.quantity}`).join(", ")}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">{order.items.length} items</span>
                  <span className="font-bold text-orange-500">₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders