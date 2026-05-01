import { createContext, useContext, useReducer, useCallback } from "react"

const CartContext = createContext()

const initialState = {
  items: [],
  restaurantId: null,
  restaurantName: ""
}

const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM": {
      // if adding from different restaurant clear cart first
      if (state.restaurantId && state.restaurantId !== action.payload.restaurantId) {
        return {
          items: [{ ...action.payload.item, quantity: 1 }],
          restaurantId: action.payload.restaurantId,
          restaurantName: action.payload.restaurantName
        }
      }
      const existing = state.items.find(i => i.id === action.payload.item.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.id === action.payload.item.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        }
      }
      return {
        ...state,
        restaurantId: action.payload.restaurantId,
        restaurantName: action.payload.restaurantName,
        items: [...state.items, { ...action.payload.item, quantity: 1 }]
      }
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter(i => i.id !== action.payload)
      }
    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items.map(i =>
          i.id === action.payload.id
            ? { ...i, quantity: action.payload.quantity }
            : i
        ).filter(i => i.quantity > 0)
      }
    case "CLEAR_CART":
      return initialState
    default:
      return state
  }
}

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  const addItem = useCallback((item, restaurantId, restaurantName) => {
    dispatch({ type: "ADD_ITEM", payload: { item, restaurantId, restaurantName } })
  }, [])

  const removeItem = useCallback((id) => {
    dispatch({ type: "REMOVE_ITEM", payload: id })
  }, [])

  const updateQuantity = useCallback((id, quantity) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } })
  }, [])

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" })
  }, [])

  const total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <CartContext.Provider value={{
      items: state.items,
      restaurantId: state.restaurantId,
      restaurantName: state.restaurantName,
      total,
      itemCount,
      addItem,
      removeItem,
      updateQuantity,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)