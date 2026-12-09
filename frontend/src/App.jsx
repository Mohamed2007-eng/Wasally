import { useEffect, useState } from 'react'
import {
  createListing,
  deleteListing,
  getListing,
  getListings,
  updateListing,
} from './api.js'
import ListingForm from './components/ListingForm.jsx'

function App() {
  const [darkMode, setDarkMode] = useState(
    () => window.localStorage.getItem('wasally-theme') === 'dark',
  )
  const [view, setView] = useState('browse')
  const [listings, setListings] = useState([])
  const [selectedListing, setSelectedListing] = useState(null)
  const [typeFilter, setTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  async function loadListings() {
    setError('')
    try {
      const data = await getListings({
        type: typeFilter,
        category: categoryFilter,
      })
      setListings(data)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    async function fetchFilteredListings() {
      try {
        const data = await getListings({
          type: typeFilter,
          category: categoryFilter,
        })
        if (!ignore) setListings(data)
      } catch (loadError) {
        if (!ignore) setError(loadError.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchFilteredListings()
    return () => {
      ignore = true
    }
  }, [typeFilter, categoryFilter])

  async function openDetails(listing) {
    setError('')
    setDeleteError('')
    try {
      const fullListing = await getListing(listing.id)
      setSelectedListing(fullListing)
      setView('details')
    } catch (loadError) {
      setError(loadError.message)
    }
  }

  async function handleCreate(data) {
    await createListing(data)
    setView('browse')
    await loadListings()
  }

  async function handleUpdate(data) {
    const updated = await updateListing(selectedListing.id, data)
    setSelectedListing(updated)
    setView('details')
    await loadListings()
  }

  async function handleResponseStatus(status) {
    setDeleteError('')
    try {
      const updated = await updateListing(selectedListing.id, {
        studentName: selectedListing.studentName,
        title: selectedListing.title,
        description: selectedListing.description,
        category: selectedListing.category,
        type: selectedListing.type,
        price: selectedListing.price,
        contact: selectedListing.contact,
        status,
      })
      setSelectedListing(updated)
      await loadListings()
    } catch (responseError) {
      setDeleteError(responseError.message)
    }
  }

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteListing(selectedListing.id)
      setSelectedListing(null)
      setView('browse')
      await loadListings()
    } catch (deleteErrorFromServer) {
      setDeleteError(deleteErrorFromServer.message)
    }
  }

  const categories = [...new Set([
    'Books',
    'Tutoring',
    'Electronics',
    ...listings.map((listing) => listing.category),
  ])]
  const visibleListings = listings
    .filter((listing) => (
      `${listing.title} ${listing.description} ${listing.category} ${listing.studentName}`
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase())
    ))
    .sort((first, second) => {
      if (sortOrder === 'price-low') return first.price - second.price
      if (sortOrder === 'price-high') return second.price - first.price
      if (sortOrder === 'title') return first.title.localeCompare(second.title)
      return new Date(second.createdAt) - new Date(first.createdAt)
    })

  function toggleTheme() {
    const nextDarkMode = !darkMode
    setDarkMode(nextDarkMode)
    window.localStorage.setItem('wasally-theme', nextDarkMode ? 'dark' : 'light')
  }

  return (
    <main className={`app-shell${darkMode ? ' theme-dark' : ''}`}>
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setView('browse')}>
          <svg className="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
            <path
              className="brand-icon-depth"
              d="M4 8h8l5 18 7-13 7 13 5-18h8l-9 32h-7l-4-9-4 9h-7z"
              transform="translate(4 4)"
            />
            <path
              className="brand-icon-side"
              d="M4 8h8l5 18 7-13 7 13 5-18h8l-9 32h-7l-4-9-4 9h-7z"
              transform="translate(2 2)"
            />
            <path
              className="brand-icon-front"
              d="M4 8h8l5 18 7-13 7 13 5-18h8l-9 32h-7l-4-9-4 9h-7z"
            />
          </svg>
          <span>Wasally</span>
        </button>
        <div className="header-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
          >
            {darkMode ? (
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />
              </svg>
            )}
          </button>
          {view !== 'create' && (
            <button className="primary-button" type="button" onClick={() => setView('create')}>
              Add listing
            </button>
          )}
        </div>
      </header>

      {view === 'browse' && (
        <section className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">Student marketplace</p>
              <h1>Browse listings</h1>
              {!loading && !error && (
                <p className="result-count">
                  {visibleListings.length} {visibleListings.length === 1 ? 'listing' : 'listings'} found
                </p>
              )}
            </div>
          </div>

          <div className="listing-toolbar">
            <label className="search-field">
              <span>Search listings</span>
              <input
                type="search"
                placeholder="Try books, tutoring, or a name..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>
            <div className="filters" aria-label="Listing filters">
              <label>
                Type
                <select value={typeFilter} onChange={(event) => {
                  setLoading(true)
                  setTypeFilter(event.target.value)
                }}>
                  <option value="">All types</option>
                  <option value="request">Requests</option>
                  <option value="offer">Offers</option>
                </select>
              </label>
              <label>
                Category
                <select value={categoryFilter} onChange={(event) => {
                  setLoading(true)
                  setCategoryFilter(event.target.value)
                }}>
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="sort-field">
              Sort by
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                <option value="newest">Newest first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="title">Title: A to Z</option>
              </select>
            </label>
          </div>

          {loading && (
            <div className="listing-grid loading-grid" aria-label="Loading listings" aria-busy="true">
              {[0, 1, 2].map((item) => (
                <div className="listing-skeleton" key={item} aria-hidden="true">
                  <span className="skeleton-line skeleton-line--short" />
                  <span className="skeleton-line skeleton-line--title" />
                  <span className="skeleton-line" />
                  <span className="skeleton-line skeleton-line--medium" />
                  <span className="skeleton-button" />
                </div>
              ))}
            </div>
          )}
          {!loading && error && <p className="error-message" role="alert">{error}</p>}
          {!loading && !error && visibleListings.length === 0 && (
            <div className="empty-state">
              <span className="empty-state-icon" aria-hidden="true">⌕</span>
              <h2>{searchTerm ? 'No matches found' : 'No listings found'}</h2>
              <p>{searchTerm ? 'Try another search or adjust the filters.' : 'Try changing the filters or add a new listing.'}</p>
            </div>
          )}
          {!loading && !error && visibleListings.length > 0 && (
            <div className="listing-grid">
              {visibleListings.map((listing, index) => (
                <article
                  className="listing-card"
                  key={listing.id}
                  style={{ animationDelay: `${index * 65}ms` }}
                >
                  <div className="listing-card__top">
                    <div className="card-badges">
                      <span className={`badge badge--${listing.type}`}>{listing.type}</span>
                      <span className="badge">{listing.category}</span>
                      {listing.type === 'request' && (
                        <span className={`badge badge--${listing.status ?? 'pending'}`}>
                          {listing.status ?? 'pending'}
                        </span>
                      )}
                    </div>
                    <span className="price-pill">
                      {listing.price === 0 ? 'Free' : `${listing.price} EGP`}
                    </span>
                  </div>
                  <h2>{listing.title}</h2>
                  <p className="card-description">{listing.description}</p>
                  <div className="listing-card__footer">
                    <div className="student-summary">
                      <span className="student-avatar" aria-hidden="true">
                        {listing.studentName.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="student-name">{listing.studentName}</span>
                    </div>
                    <button className="details-link" type="button" onClick={() => openDetails(listing)}>
                      Details <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {view === 'details' && selectedListing && (
        <section className="content details-view">
          <button className="back-button" type="button" onClick={() => setView('browse')}>← Back to listings</button>
          <div className="details-layout">
            <article className="details-card details-main">
              <p className="details-eyebrow">Listing details</p>
              <div className="card-badges">
                <span className={`badge badge--${selectedListing.type}`}>{selectedListing.type}</span>
                <span className="badge">{selectedListing.category}</span>
                {selectedListing.type === 'request' && (
                  <span className={`badge badge--${selectedListing.status ?? 'pending'}`}>
                    {selectedListing.status ?? 'pending'}
                  </span>
                )}
              </div>
              <h1>{selectedListing.title}</h1>
              <div className="details-description-block">
                <h2>Description</h2>
                <p className="details-description">{selectedListing.description}</p>
              </div>
              <p className="details-date">
                Posted {new Date(selectedListing.createdAt).toLocaleDateString()}
              </p>
            </article>
            <aside className="details-sidebar">
              <section className="details-price-panel">
                <p>{selectedListing.type === 'request' ? 'Maximum budget' : 'Asking price'}</p>
                <strong>
                  {selectedListing.price === 0 ? 'Free' : `${selectedListing.price} EGP`}
                </strong>
              </section>
              <section className="details-contact-card">
                <p className="details-eyebrow">Student</p>
                <h2>{selectedListing.studentName}</h2>
                <p className="details-eyebrow contact-label">Public contact</p>
                <p className="contact-value">{selectedListing.contact}</p>
              </section>
              {deleteError && <p className="error-message" role="alert">{deleteError}</p>}
              <div className="details-actions">
                {selectedListing.type === 'request' && (
                  <>
                    <button className="secondary-button" type="button" onClick={() => handleResponseStatus('rejected')}>Reject</button>
                    <button className="primary-button" type="button" onClick={() => handleResponseStatus('accepted')}>Accept</button>
                  </>
                )}
                {selectedListing.type === 'offer' && (
                  <>
                    <button className="danger-button" type="button" onClick={handleDelete}>Delete</button>
                    <button className="primary-button" type="button" onClick={() => setView('edit')}>Edit listing</button>
                  </>
                )}
              </div>
            </aside>
          </div>
        </section>
      )}

      {view === 'create' && (
        <section className="content">
          <div className="page-heading"><h1>Create a listing</h1></div>
          <ListingForm onSubmit={handleCreate} onCancel={() => setView('browse')} submitLabel="Create listing" />
        </section>
      )}

      {view === 'edit' && selectedListing && (
        <section className="content">
          <div className="page-heading"><h1>Edit listing</h1></div>
          <ListingForm initialListing={selectedListing} onSubmit={handleUpdate} onCancel={() => setView('details')} submitLabel="Save changes" />
        </section>
      )}
    </main>
  )
}

export default App
