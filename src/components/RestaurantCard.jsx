import { useNavigate } from "react-router-dom"

const RestaurantCard = ({ restaurant }) => {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/restaurants/${restaurant.id}`)}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md cursor-pointer transition duration-200"
    >
      <div className="h-48 bg-gray-100 overflow-hidden">
        {restaurant.image ? (
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🍽️
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <h2 className="font-bold text-gray-900 text-lg">{restaurant.name}</h2>
          <span className={`text-xs px-2 py-1 rounded-full ${
            restaurant.isOpen
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}>
            {restaurant.isOpen ? "Open" : "Closed"}
          </span>
        </div>
        <p className="text-gray-500 text-sm mt-1">{restaurant.description}</p>
        <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
          <span>⭐ {restaurant.rating.toFixed(1)}</span>
          <span>🕐 {restaurant.deliveryTime} mins</span>
          <span>Min ₹{restaurant.minOrder}</span>
        </div>
        <span className="inline-block mt-2 text-xs bg-orange-50 text-orange-600 px-2 py-1 rounded-full">
          {restaurant.category}
        </span>
      </div>
    </div>
  )
}

export default RestaurantCard