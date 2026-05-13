import { useState } from "react"
import { useAuth } from "../context/AuthContext"

const BASE_URL = "http://localhost:5003"

const RatingModal = ({ restaurantId, restaurantName, onClose, onRated }) => {
  const { token } = useAuth()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rating) {
      setError("Please select a rating")
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`${BASE_URL}/restaurants/${restaurantId}/rate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      onRated()
      onClose()
    } catch (err) {
      setError(err.message || "Failed to submit rating")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Rate {restaurantName}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Star rating */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="text-4xl transition duration-200"
              >
                {star <= (hover || rating) ? "⭐" : "☆"}
              </button>
            ))}
          </div>

          <p className="text-center text-gray-500 text-sm mb-4">
            {rating === 1 && "Poor"}
            {rating === 2 && "Fair"}
            {rating === 3 && "Good"}
            {rating === 4 && "Very Good"}
            {rating === 5 && "Excellent!"}
            {!rating && "Select a rating"}
          </p>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience (optional)"
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none mb-4"
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !rating}
              className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition duration-200 disabled:opacity-50 font-medium"
            >
              {loading ? "Submitting..." : "Submit rating"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RatingModal