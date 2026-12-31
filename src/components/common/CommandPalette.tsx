import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, CornerDownLeft, Sparkles, X } from 'lucide-react'
import { tools, categories } from '../../data'
import { activeSelection, moveSelection, resultPaths, selectedPath } from './commandSelection'

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isOpen) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50)
    setQuery('')
    setSelectedIndex(0)
    return () => window.clearTimeout(timer)
  }, [isOpen])

  const filteredTools = query.trim()
    ? tools.filter(
        (t) =>
          t.name.toLowerCase().includes(query.toLowerCase()) ||
          t.category.toLowerCase().includes(query.toLowerCase()) ||
          t.description.toLowerCase().includes(query.toLowerCase())
      )
    : tools.filter((t) => t.popular).slice(0, 5)

  const filteredCategories = query.trim()
    ? categories.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    : []

  const paths = resultPaths(filteredCategories, filteredTools)
  const totalResults = paths.length
  const activeIndex = activeSelection(selectedIndex, totalResults)

  useEffect(() => {
    if (!isOpen) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !e.defaultPrevented) onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.defaultPrevented) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!totalResults) return
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setSelectedIndex(prev => moveSelection(prev, totalResults, step))
    } else if (e.key === 'Enter') {
      const path = selectedPath(paths, selectedIndex)
      if (!path) return
      e.preventDefault()
      navigate(path)
      onClose()
    }
  }

  const handleClear = () => {
    setQuery('')
    setSelectedIndex(0)
    inputRef.current?.focus()
  }

  if (!isOpen) return null

  return (
    <div className="command-palette-overlay" onClick={onClose}>
      <div className="command-palette-modal" onClick={(e) => e.stopPropagation()}>
        <div className="command-search-header">
          <Search size={20} className="text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search tools and converters..."
            aria-label="Search command palette"
          />
          {query && (
            <button type="button" className="clear-btn" aria-label="Clear search" onClick={handleClear}>
              <X size={16} />
            </button>
          )}
          <span className="kbd-badge">ESC to exit</span>
        </div>

        <div className="command-results-body">
          {filteredCategories.length > 0 && (
            <div className="command-section">
              <div className="section-label">Categories</div>
              {filteredCategories.map((cat, idx) => {
                const itemIndex = idx
                const Icon = cat.icon
                return (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    onClick={onClose}
                    className={`command-item ${itemIndex === activeIndex ? 'selected' : ''}`}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    onFocus={() => setSelectedIndex(itemIndex)}
                  >
                    <div className="command-icon cat-icon">
                      <Icon size={16} />
                    </div>
                    <div className="command-text">
                      <strong>{cat.name}</strong>
                      <small>{cat.count} tools available</small>
                    </div>
                    {itemIndex === activeIndex && (
                      <span className="enter-badge">
                        Select <CornerDownLeft size={12} />
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          )}

          <div className="command-section">
            <div className="section-label">
              {query.trim() ? 'Tools & Utilities' : 'Popular Tools'}
            </div>
            {filteredTools.length > 0 ? (
              filteredTools.map((t, idx) => {
                const Icon = t.icon
                const itemIndex = filteredCategories.length + idx
                const isSelected = itemIndex === activeIndex
                return (
                  <Link
                    key={t.slug}
                    to={`/tools/${t.slug}`}
                    onClick={onClose}
                    className={`command-item ${isSelected ? 'selected' : ''}`}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    onFocus={() => setSelectedIndex(itemIndex)}
                  >
                    <div className="command-icon">
                      <Icon size={16} />
                    </div>
                    <div className="command-text">
                      <strong>{t.name}</strong>
                      <small>{t.description}</small>
                    </div>
                    <span className="cat-pill">{t.category}</span>
                    {isSelected && (
                      <span className="enter-badge">
                        Open <CornerDownLeft size={12} />
                      </span>
                    )}
                  </Link>
                )
              })
            ) : totalResults === 0 ? (
              <div className="no-results">
                <Sparkles size={24} />
                <p>No tools found matching &quot;{query}&quot;</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="command-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> to navigate
          </span>
          <span>
            <kbd>↵</kbd> to select
          </span>
          <span>
            <kbd>esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  )
}
