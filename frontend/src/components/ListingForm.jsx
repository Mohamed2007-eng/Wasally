import { useState } from 'react'

const EMPTY_LISTING = {
  studentName: '',
  title: '',
  description: '',
  category: '',
  type: 'request',
  price: 0,
  contact: '',
}

function ListingForm({ initialListing, onSubmit, onCancel, submitLabel }) {
  const [values, setValues] = useState(initialListing
    ? {
      studentName: initialListing.studentName,
      title: initialListing.title,
      description: initialListing.description,
      category: initialListing.category,
      type: initialListing.type,
      price: String(initialListing.price),
      contact: initialListing.contact,
    }
    : EMPTY_LISTING)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSubmit({
        ...values,
        price: Number(values.price),
      })
    } catch (submitError) {
      setError(submitError.message)
      setSaving(false)
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          Student name
          <input name="studentName" value={values.studentName} onChange={updateField} maxLength="80" required />
        </label>
        <label>
          Title
          <input name="title" value={values.title} onChange={updateField} maxLength="120" required />
        </label>
        <label className="full-width">
          Description
          <textarea name="description" value={values.description} onChange={updateField} maxLength="1000" rows="5" required />
        </label>
        <label>
          Category
          <input name="category" value={values.category} onChange={updateField} maxLength="40" required />
        </label>
        <label>
          Type
          <select name="type" value={values.type} onChange={updateField}>
            <option value="request">Request</option>
            <option value="offer">Offer</option>
          </select>
        </label>
        <label>
          Price (0-50 EGP)
          <input name="price" type="number" min="0" max="50" step="0.01" value={values.price} onChange={updateField} required />
        </label>
        <label>
          Public contact
          <input name="contact" value={values.contact} onChange={updateField} maxLength="120" required />
        </label>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default ListingForm
