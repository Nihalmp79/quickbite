import { createContext, useContext, useState, useCallback } from "react"

const OrderContext = createContext()
const BASE_URL = "http://localhost:5003"

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  const getHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${localStorage.getItem("token")}`
  }), [])

  const fetchMyOrders = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`${BASE_URL}/orders/my`, { headers: getHeaders() })
      const data = await response.json()
      setOrders(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [getHeaders])

  const placeOrder = useCallback(async (orderData) => {
    try {
      const response = await fetch(`${BASE_URL}/orders`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(orderData)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setOrders(prev => [data, ...prev])
      return { success: true, order: data }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }, [getHeaders])

  const cancelOrder = useCallback(async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/orders/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      })
      if (!response.ok) throw new Error("Failed to cancel")
      setOrders(prev => prev.map(o =>
        o.id === id ? { ...o, status: "Cancelled" } : o
      ))
      return { success: true }
    } catch (err) {
      return { success: false, error: "Failed to cancel order" }
    }
  }, [getHeaders])

  return (
    <OrderContext.Provider value={{
      orders, loading,
      fetchMyOrders, placeOrder, cancelOrder
    }}>
      {children}
    </OrderContext.Provider>
  )
}

export const useOrders = () => useContext(OrderContext)