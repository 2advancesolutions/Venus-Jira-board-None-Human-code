import { useCallback, useEffect, useRef, useState } from 'react'
import './ImageUpload.css'

// ── Constants ──────────────────────────────────────────────────────────────
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
const MAX_FILE_SIZE  = 5 * 1024 * 1024   // 5 MB
const MAX_FILES      = 5

function formatBytes(bytes) {
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ── ImageUpload ────────────────────────────────────────────────────────────
/**
 * Props:
 *   onChange(files: File[]) — called whenever the attachment list changes
 */
function ImageUpload({ onChange }) {
  const fileInputRef          = useRef(null)
  const [entries, setEntries] = useState([])   // [{ file, previewUrl, error }]
  const [dragging, setDragging] = useState(false)
  const dragCounter             = useRef(0)    // tracks nested drag-enter/leave

  // Notify parent whenever entries change
  useEffect(() => {
    onChange?.(entries.filter((e) => !e.error).map((e) => e.file))
  }, [entries]) // eslint-disable-line react-hooks/exhaustive-deps

  // Revoke all object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      entries.forEach((e) => { if (e.previewUrl) URL.revokeObjectURL(e.previewUrl) })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Validation ─────────────────────────────────────────────────────────
  function validateFile(file, existingCount) {
    if (!ACCEPTED_TYPES.includes(file.type))
      return `"${file.name}" is not a supported image type.`
    if (file.size > MAX_FILE_SIZE)
      return `"${file.name}" exceeds the 5 MB limit (${formatBytes(file.size)}).`
    if (existingCount >= MAX_FILES)
      return `Maximum ${MAX_FILES} images allowed.`
    return null
  }

  // ── Process dropped / selected files ───────────────────────────────────
  const processFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList)
    setEntries((prev) => {
      const validCount = prev.filter((e) => !e.error).length
      let count = validCount

      const next = [...prev]
      for (const file of incoming) {
        const error = validateFile(file, count)
        const previewUrl = !error ? URL.createObjectURL(file) : null
        next.push({ id: `${file.name}-${file.size}-${Date.now()}`, file, previewUrl, error })
        if (!error) count++
      }
      return next
    })
  }, [])

  // ── Remove entry ────────────────────────────────────────────────────────
  const removeEntry = (id) => {
    setEntries((prev) => {
      const entry = prev.find((e) => e.id === id)
      if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl)
      return prev.filter((e) => e.id !== id)
    })
  }

  // ── Drag handlers ────────────────────────────────────────────────────────
  const handleDragEnter = (e) => {
    e.preventDefault()
    dragCounter.current++
    setDragging(true)
  }
  const handleDragLeave = (e) => {
    e.preventDefault()
    dragCounter.current--
    if (dragCounter.current === 0) setDragging(false)
  }
  const handleDragOver = (e) => { e.preventDefault() }
  const handleDrop = (e) => {
    e.preventDefault()
    dragCounter.current = 0
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  // ── File input change ────────────────────────────────────────────────────
  const handleInputChange = (e) => {
    processFiles(e.target.files)
    // Reset so the same file can be re-added after removal
    e.target.value = ''
  }

  const validCount = entries.filter((e) => !e.error).length
  const atLimit    = validCount >= MAX_FILES

  return (
    <div className="img-upload">
      {/* ── Drop zone ─────────────────────────────────────── */}
      <div
        className={`img-upload__zone ${dragging ? 'img-upload__zone--drag' : ''} ${atLimit ? 'img-upload__zone--disabled' : ''}`}
        onDragEnter={atLimit ? undefined : handleDragEnter}
        onDragLeave={atLimit ? undefined : handleDragLeave}
        onDragOver={atLimit  ? undefined : handleDragOver}
        onDrop={atLimit      ? undefined : handleDrop}
        onClick={() => !atLimit && fileInputRef.current?.click()}
        role="button"
        tabIndex={atLimit ? -1 : 0}
        aria-disabled={atLimit}
        aria-label="Upload images — click or drag and drop"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); !atLimit && fileInputRef.current?.click() } }}
      >
        <span className="img-upload__icon" aria-hidden="true">🖼</span>
        <p className="img-upload__prompt">
          {atLimit
            ? `Maximum ${MAX_FILES} images reached`
            : <><strong>Click to browse</strong> or drag &amp; drop images here</>}
        </p>
        <p className="img-upload__hint">
          PNG, JPG, GIF, WebP, SVG · Max 5 MB each · Up to {MAX_FILES} images
        </p>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        multiple
        className="img-upload__input"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleInputChange}
      />

      {/* ── Preview grid ──────────────────────────────────── */}
      {entries.length > 0 && (
        <ul className="img-upload__grid" aria-label="Attached images">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className={`img-upload__thumb ${entry.error ? 'img-upload__thumb--error' : ''}`}
            >
              {entry.previewUrl ? (
                <img
                  src={entry.previewUrl}
                  alt={entry.file.name}
                  className="img-upload__thumb-img"
                />
              ) : (
                /* Error state — show broken-image placeholder */
                <div className="img-upload__thumb-broken" aria-hidden="true">✖</div>
              )}

              {/* File info overlay */}
              <div className="img-upload__thumb-info">
                <span className="img-upload__thumb-name" title={entry.file.name}>
                  {entry.file.name}
                </span>
                <span className="img-upload__thumb-size">
                  {formatBytes(entry.file.size)}
                </span>
              </div>

              {/* Error message banner */}
              {entry.error && (
                <div className="img-upload__thumb-err" role="alert">
                  {entry.error}
                </div>
              )}

              {/* Remove button */}
              <button
                type="button"
                className="img-upload__thumb-remove"
                onClick={() => removeEntry(entry.id)}
                aria-label={`Remove ${entry.file.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Counter */}
      {entries.length > 0 && (
        <p className="img-upload__counter" aria-live="polite">
          {validCount} / {MAX_FILES} image{validCount !== 1 ? 's' : ''} attached
        </p>
      )}
    </div>
  )
}

export default ImageUpload
