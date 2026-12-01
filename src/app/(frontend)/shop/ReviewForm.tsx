'use client'

import { useState } from 'react'

export default function ReviewForm({ productId }: { productId: number }) {
  const [title, setTitle] = useState('')
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        product: productId,
        rating: Number(rating),
        comment,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      setMessage(result.errors?.[0]?.message || 'Please login to submit a review.')
      return
    }

    setMessage('Review submitted successfully!')
    setTitle('')
    setRating('5')
    setComment('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-4 rounded-xl border bg-white p-6 text-gray-800 "
    >
      <h2 className="text-xl text-gray-800  font-bold">Write a Review</h2>

      <input
        className="w-full rounded border text-gray-800  p-3"
        placeholder="Review Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <select
        className="w-full rounded border p-3"
        value={rating}
        onChange={(e) => setRating(e.target.value)}
      >
        <option value="5">5 - Excellent</option>
        <option value="4">4 - Very Good</option>
        <option value="3">3 - Good</option>
        <option value="2">2 - Average</option>
        <option value="1">1 - Poor</option>
      </select>

      <textarea
        className="w-full rounded border p-3"
        placeholder="Write your review..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        required
      />

      <button className="rounded-full bg-[#145a50] px-6 py-3 font-semibold text-white transition hover:bg-[#0c3934]">
        Submit review
      </button>

      {message && <p>{message}</p>}
    </form>
  )
}
