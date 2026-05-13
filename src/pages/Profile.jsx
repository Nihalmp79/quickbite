import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useOrders } from "../context/OrderContext"
import { useNavigate } from "react-router-dom"

const BASE_URL = "http://localhost:5003"

const Profile = () => {
  const { token, user, login } = useAuth()
  const { orders, fetchMyOrders } = useOrders()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: "", phone: "", address: "" })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await response.json()
        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || ""
        })
      } catch (err) {
        console.error(err)
      }
    }
    fetchProfile()
    fetchMyOrders()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setSuccess("")
    setError("")
    try {
      const response = await fetch(`${BASE_URL}/auth/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setSuccess("Profile updated successfully!")
      // update localStorage
      const updatedUser = { ...user, name: data.name }
      localStorage.setItem("user", JSON.stringify(updatedUser))
    } catch (err) {
      setError("Failed to update profile")
    } finally {
      setLoading(false)
    }
  }

  const stats = {
    total: orders.length,
    delivered: orders.filter(o => o.status === "Delivered").length,
    cancelled: orders.filter(o => o.status === "Cancelled").length,
    pending: orders.filter(o => !["Delivered", "Cancelled"].includes(o.status)).length
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Profile form */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Personal details</h2>

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg mb-4">
                {success}
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    value={user?.email || ""}
                    disabled
                    className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 text-gray-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone number"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Default delivery address
                  </label>
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Your default delivery address"
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    This will be pre-filled when you checkout
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 disabled:opacity-50 font-medium"
                >
                  {loading ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>

          {/* Order stats */}
          <div>
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order summary</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-gray-500 text-sm mt-1">Total orders</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-600">{stats.delivered}</p>
                  <p className="text-gray-500 text-sm mt-1">Delivered</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-orange-500">{stats.pending}</p>
                  <p className="text-gray-500 text-sm mt-1">Active</p>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-red-400">{stats.cancelled}</p>
                  <p className="text-gray-500 text-sm mt-1">Cancelled</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate("/orders")}
              className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-lg hover:shadow-md transition duration-200 font-medium"
            >
              View all orders →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile