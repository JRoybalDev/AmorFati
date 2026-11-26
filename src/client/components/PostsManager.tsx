import React, { createContext, useContext, useState, useRef, useEffect, useOptimistic, startTransition } from 'react'
import { X } from 'lucide-react'
import { Reorder, AnimatePresence, motion } from 'motion/react'
import { PostsApi, type CreatePostRequest, type Post, type PostType, type UploadResult } from '@/client/lib/posts'
import { usePostsManager, type DashboardFilterType } from '@/client/hooks/use-posts-manager'
import { formatDate } from '@/client/lib/post-meta'
import RichTextEditor from './RichTextEditor'

// Create a context to share the state
type GalleryItem = { id: string; url: string; file?: File }

interface DashboardPost {
  id: string
  type: PostType
  title: string | null
  content: string | null
  images: string[]
  isPoetry: boolean | null
  showDetails: boolean | null
  createdAt: Date
  updatedAt: Date
  authorId: string
  filmTitle: string | null
  link: string | null
  rating: number | null
  year: string | null
  tags: string | null
}

type OptimisticAction =
  | { type: 'DELETE'; payload: string }
  | { type: 'CREATE'; payload: DashboardPost }
  | { type: 'UPDATE'; payload: DashboardPost }

type PostsContextType = ReturnType<typeof usePostsManager> & {
  galleryItems: GalleryItem[]
  setGalleryItems: React.Dispatch<React.SetStateAction<GalleryItem[]>>
  isFormVisible: boolean
  setIsFormVisible: React.Dispatch<React.SetStateAction<boolean>>
  optimisticPosts: DashboardPost[]
  addOptimisticPost: (action: OptimisticAction) => void
  authorId: string
}

const PostsContext = createContext<PostsContextType | null>(
  null,
)

export const usePosts = () => {
  const context = useContext(PostsContext)
  if (!context) {
    throw new Error('usePosts must be used within a PostsProvider')
  }
  return context
}

interface PostsProviderProps {
  children: React.ReactNode
  authorId: string
}

export function PostsProvider({ children, authorId }: PostsProviderProps) {
  const postsManager = usePostsManager(authorId)
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const [isFormVisible, setIsFormVisible] = useState(false)
  const { isEditing, formData, posts } = postsManager

  // Initialize optimistic state based on the posts from usePostsManager
  const [optimisticPosts, addOptimisticPost] = useOptimistic<DashboardPost[], OptimisticAction>(
    posts as DashboardPost[],
    (state, action) => {
      switch (action.type) {
        case 'DELETE':
          return state.filter((p: DashboardPost) => p.id !== action.payload)
        case 'CREATE':
          return [action.payload, ...state]
        case 'UPDATE':
          return state.map((p: DashboardPost) => p.id === action.payload.id ? { ...p, ...action.payload } : p)
        default:
          return state
      }
    }
  )

useEffect(() => {
  if (isEditing) {
    const imgs = formData.images && formData.images.length > 0 ? formData.images : []
    setGalleryItems(imgs.map((url: string, index: number) => ({ id: `${url}-${index}`, url })))
    setIsFormVisible(true)
  }
}, [isEditing, formData.images])

  // Clear gallery items only when the form is explicitly closed.
  // This prevents images from being cleared when typing in Title/Content fields.
  useEffect(() => {
    if (!isFormVisible) {
      setGalleryItems([])
    }
  }, [isFormVisible])

  // Scroll to the workspace when starting to edit a post
  useEffect(() => {
    if (isEditing) {
      setTimeout(() => {
        const workspace = document.getElementById('posts-workspace')
        if (workspace) {
          workspace.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }, 100)
    }
  }, [isEditing])

  const value = {
    ...postsManager,
    galleryItems,
    setGalleryItems,
    isFormVisible,
    setIsFormVisible,
    optimisticPosts,
    addOptimisticPost,
    authorId,
  }

  return (
    <PostsContext.Provider value={value}>
      {children}
    </PostsContext.Provider>
  )
}

// ---------- Shared form pieces ----------

const fieldLabel = 'type-meta text-muted'
const inputClass =
  'type-body w-full rounded-xl border border-ink/12 bg-parchment px-3.5 py-3 text-ink placeholder:text-muted/70 outline-none transition-colors focus:border-ember/60'

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className={fieldLabel}>
        {label}
        {hint && <span className="ml-1.5 normal-case tracking-normal font-normal italic opacity-70">{hint}</span>}
      </span>
      {children}
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-2.5">
      <span className={`flex h-6 w-10 items-center rounded-full p-[3px] transition-colors ${checked ? 'justify-end bg-ember' : 'justify-start bg-ink/15'}`}>
        <span className="size-[18px] rounded-full bg-card shadow-sm" />
      </span>
      <span className="type-nav text-ink">{label}</span>
    </button>
  )
}

const TYPE_LABELS: Record<PostType, string> = { TEXT: 'Text', IMAGE: 'Image', FILM: 'Film' }

function buildOptimistic(formData: Partial<CreatePostRequest>, authorId: string, id?: string): DashboardPost {
  return {
    ...formData,
    title: formData.title ?? null,
    content: formData.content ?? null,
    isPoetry: formData.isPoetry ?? null,
    showDetails: formData.showDetails ?? null,
    filmTitle: formData.filmTitle ?? null,
    link: formData.link ?? null,
    rating: formData.rating ?? null,
    year: formData.year ? String(formData.year) : null,
    tags: formData.tags ?? null,
    images: formData.images ?? [],
    id: id ?? 'temp-' + Date.now(),
    createdAt: id ? new Date(formData.createdAt ?? new Date()) : new Date(),
    updatedAt: new Date(),
    authorId,
  } as DashboardPost
}

// ---------- Compose panel ----------

export function ComposePanel() {
  const {
    loading,
    error,
    tmdbQuery,
    setTmdbQuery,
    tmdbResults,
    isSearching,
    searchContainerRef,
    movieTitle,
    isEditing,
    formData,
    handleInputChange,
    handleSubmit,
    selectMovie,
    cancelEdit,
    setError,
    galleryItems,
    setGalleryItems,
    setIsFormVisible,
    addOptimisticPost,
    authorId,
  } = usePosts()

  const [uploading, setUploading] = useState(false)
  const shouldSubmit = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Tag pills: type a comma or Enter to add, Backspace on an empty input removes the last
  const [tagInput, setTagInput] = useState('')
  const tagsArray = (formData.tags || '').split(',').map((t) => t.trim()).filter(Boolean)
  const setTags = (tags: string[]) =>
    handleInputChange({ target: { name: 'tags', value: tags.join(', ') } } as unknown as React.ChangeEvent<HTMLInputElement>)
  const addTag = (tag: string) => {
    const cleaned = tag.trim().replace(/,/g, '')
    if (cleaned && !tagsArray.includes(cleaned)) setTags([...tagsArray, cleaned])
    setTagInput('')
  }
  const removeTag = (tag: string) => setTags(tagsArray.filter((t) => t !== tag))
  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ',' || e.key === 'Enter') {
      e.preventDefault()
      addTag(tagInput)
    } else if (e.key === 'Backspace' && !tagInput && tagsArray.length > 0) {
      removeTag(tagsArray[tagsArray.length - 1])
    }
  }

  const applyOptimistic = () =>
    startTransition(() => {
      if (formData.id) addOptimisticPost({ type: 'UPDATE', payload: buildOptimistic(formData, authorId, formData.id) })
      else addOptimisticPost({ type: 'CREATE', payload: buildOptimistic(formData, authorId) })
    })

  // Image posts submit after uploads finish and the final image list lands in formData
  useEffect(() => {
    if (shouldSubmit.current) {
      shouldSubmit.current = false
      handleSubmit({ preventDefault: () => {} } as React.FormEvent).then((success: boolean) => {
        if (success) {
          applyOptimistic()
          setIsFormVisible(false)
        }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.images, formData.id, handleSubmit, setIsFormVisible])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return
    setError('')
    const files = Array.from(e.target.files)

    if (galleryItems.length + files.length > 10) {
      setError(`Limit exceeded: You can only have a maximum of 10 images (Current: ${galleryItems.length}).`)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    for (const file of files) {
      if (file.size > 50 * 1024 * 1024) {
        setError(`File ${file.name} is larger than the 50MB limit.`)
        return
      }
    }
    const newItems = files.map((file) => ({ id: URL.createObjectURL(file), url: URL.createObjectURL(file), file }))
    setGalleryItems((prev) => [...prev, ...newItems])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRemoveItem = (id: string) => setGalleryItems((prev) => prev.filter((item) => item.id !== id))

  const handleCancel = () => {
    cancelEdit()
    setIsFormVisible(false)
  }

  const onFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.type !== 'IMAGE') {
      const success = await handleSubmit(e)
      if (success) {
        applyOptimistic()
        setIsFormVisible(false)
      }
      return
    }

    if (galleryItems.length === 0) return setError('Please add at least one image.')
    if (galleryItems.length > 10) return setError('Maximum of 10 images allowed.')

    setUploading(true)
    try {
      let postId = formData.id
      if (!postId) {
        if (isEditing) {
          postId = typeof isEditing === 'string' ? isEditing : crypto.randomUUID()
        } else {
          postId = crypto.randomUUID()
          handleInputChange({ target: { name: 'id', value: postId } } as unknown as React.ChangeEvent<HTMLInputElement>)
        }
      }

      // Keep new uploads in the same Cloudinary folder as the post's existing images
      let uploadPath = `Posts/Images/${postId}`
      const existingItem = galleryItems.find((item) => !item.file && item.url)
      if (existingItem) {
        const parentDir = existingItem.url.substring(0, existingItem.url.lastIndexOf('/'))
        const postsIndex = parentDir.indexOf('Posts/Images')
        if (postsIndex !== -1) uploadPath = parentDir.substring(postsIndex)
      }

      const filesToUpload: File[] = galleryItems
        .filter((item) => !!item.file)
        .map((item) => new File([item.file!], item.file!.name.replace(/[^a-zA-Z0-9.-]/g, '_'), { type: item.file!.type }))

      let uploadedResults: UploadResult[] = []
      if (filesToUpload.length > 0) uploadedResults = await PostsApi.upload(filesToUpload, uploadPath)

      // Rebuild the image list in the gallery's current order
      const urlMap = new Map(uploadedResults.map((r) => [r.originalName, r.url]))
      const finalImages: string[] = []
      for (const item of galleryItems) {
        if (item.file) {
          const uploadedUrl = urlMap.get(item.file.name.replace(/[^a-zA-Z0-9.-]/g, '_'))
          if (uploadedUrl) finalImages.push(uploadedUrl)
          else console.error(`Could not find uploaded URL for file: ${item.file.name}`)
        } else {
          finalImages.push(item.url)
        }
      }

      handleInputChange({ target: { name: 'images', value: finalImages } })
      shouldSubmit.current = true
    } catch (err) {
      console.error('Error uploading image:', err)
      setError('Failed to upload images')
    } finally {
      setUploading(false)
    }
  }

  const busy = loading || uploading

  return (
    <form id="posts-workspace" onSubmit={onFormSubmit} className="flex scroll-mt-6 flex-col gap-5 rounded-[20px] bg-card p-5 shadow-card md:gap-[22px] md:p-7">
      <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <h2 className="type-post-title text-ink">{isEditing ? 'Edit post' : 'New post'}</h2>
        <div role="radiogroup" aria-label="Post type" className="flex gap-0.5 rounded-full bg-ink/6 p-1">
          {(['TEXT', 'IMAGE', 'FILM'] as PostType[]).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={formData.type === t}
              onClick={() => handleInputChange({ target: { name: 'type', value: t } })}
              className={`type-chip rounded-full px-4 py-2 transition-colors ${formData.type === t ? 'bg-ember text-cream' : 'text-ink hover:bg-ink/5'}`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="type-body rounded-xl border border-red-700/25 bg-red-700/7 px-3.5 py-3 text-red-800">
          {error}
        </p>
      )}

      <Field label="Title">
        <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="Give it a title" className={inputClass} />
      </Field>

      {formData.type === 'FILM' && (
        <Field label="Film" hint="search The Movie Database">
          <div className="relative" ref={searchContainerRef}>
            <input type="text" value={tmdbQuery} onChange={(e) => setTmdbQuery(e.target.value)} placeholder="Search films…" className={inputClass} />
            {isSearching && <span className="type-meta absolute top-1/2 right-4 -translate-y-1/2 text-muted">Searching…</span>}
            {tmdbResults.length > 0 && (
              <ul className="absolute z-10 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-ink/10 bg-card shadow-card">
                {tmdbResults.map((movie) => (
                  <li key={movie.id}>
                    <button type="button" onClick={() => selectMovie(movie)} className="flex w-full items-center gap-3 border-b border-ink/6 p-3 text-left transition-colors hover:bg-parchment">
                      {movie.poster_path && (
                        <img src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} alt="" className="h-10 w-7 rounded object-cover" />
                      )}
                      <span className="flex flex-col">
                        <span className="type-nav text-ink">{movie.title || movie.name}</span>
                        <span className="type-meta text-muted">{(movie.release_date || movie.first_air_date)?.split('-')[0]}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {(movieTitle || formData.filmTitle) && (
            <p className="type-nav rounded-xl bg-ember/10 px-3.5 py-2.5 text-rust">
              Selected: {movieTitle || formData.filmTitle}
              {formData.year ? ` (${formData.year})` : ''}
            </p>
          )}
        </Field>
      )}

      <Field label="Content">
        <RichTextEditor
          value={formData.content}
          onChange={(html) => handleInputChange({ target: { name: 'content', value: html } } as unknown as React.ChangeEvent<HTMLTextAreaElement>)}
        />
      </Field>

      <Field label="Tags" hint="comma or Enter to add">
        <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-xl border border-ink/12 bg-parchment px-3 py-2 transition-colors focus-within:border-ember/60">
          <AnimatePresence mode="popLayout">
            {tagsArray.map((tag) => (
              <motion.span
                key={tag}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="type-chip flex items-center gap-1.5 rounded-full bg-ember/10 py-1.5 pr-1.5 pl-2.5 text-rust"
              >
                #{tag}
                <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`} className="rounded-full p-0.5 hover:bg-ember/15">
                  <X size={12} strokeWidth={3} />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder={tagsArray.length === 0 ? 'e.g. roses, wishful thinking' : ''}
            className="type-body min-w-30 flex-1 bg-transparent text-ink outline-none placeholder:text-muted/70"
          />
        </div>
      </Field>

      {formData.type === 'IMAGE' && (
        <Field label="Images" hint={`${galleryItems.length} / 10 · drag to reorder`}>
          <input type="file" id="imageUpload" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} className="hidden" ref={fileInputRef} />
          <label
            htmlFor="imageUpload"
            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-[1.5px] border-dashed border-ember/45 bg-ember/4 px-5 py-7 text-center transition-colors hover:bg-ember/8 ${
              uploading || galleryItems.length >= 10 ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            <span className="type-nav text-rust">{galleryItems.length >= 10 ? 'Limit reached' : 'Click to add images'}</span>
            <span className="type-meta text-muted">Uploaded to Cloudinary · max 50MB each</span>
          </label>
          {galleryItems.length > 0 && (
            <Reorder.Group axis="y" values={galleryItems} onReorder={setGalleryItems} className="flex flex-col gap-2">
              {galleryItems.map((item, i) => (
                <Reorder.Item key={item.id} value={item} className="flex cursor-grab items-center gap-3 rounded-xl border border-ink/10 bg-card p-2 active:cursor-grabbing">
                  <span className="type-meta w-6 text-center tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <img src={item.url} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                  <span className="type-body min-w-0 flex-1 truncate text-ink">{item.file ? item.file.name : 'Existing image'}</span>
                  <button type="button" onClick={() => handleRemoveItem(item.id)} aria-label="Remove image" className="rounded-lg p-2 text-muted transition-colors hover:bg-red-700/8 hover:text-red-700">
                    <X size={16} />
                  </button>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          )}
        </Field>
      )}

      {(formData.type === 'TEXT' || formData.type === 'IMAGE') && (
        <div className="flex flex-wrap gap-7">
          {formData.type === 'TEXT' && (
            <Toggle label="Poetry" checked={formData.isPoetry ?? false} onChange={(v) => handleInputChange({ target: { name: 'isPoetry', value: v } })} />
          )}
          {formData.type === 'IMAGE' && (
            <Toggle label="Show details" checked={formData.showDetails ?? true} onChange={(v) => handleInputChange({ target: { name: 'showDetails', value: v } })} />
          )}
        </div>
      )}

      <div className="flex gap-3 border-t border-ink/8 pt-5 md:justify-end">
        <button type="button" onClick={handleCancel} className="type-nav flex-1 rounded-full border border-ink/14 px-5 py-3 text-ink transition-colors hover:bg-ink/5 md:flex-none">
          {isEditing ? 'Cancel edit' : 'Clear'}
        </button>
        <button type="submit" disabled={busy} className="type-nav flex-1 rounded-full bg-ember px-6 py-3 text-cream transition-colors hover:bg-rust disabled:opacity-50 md:flex-none">
          {busy ? (uploading ? 'Uploading…' : 'Saving…') : isEditing ? 'Update post' : 'Publish post'}
        </button>
      </div>
    </form>
  )
}

// ---------- Posts panel ----------

const FILTERS: { key: DashboardFilterType; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'TEXT', label: 'Text' },
  { key: 'POETRY', label: 'Poetry' },
  { key: 'IMAGE', label: 'Image' },
  { key: 'FILM', label: 'Film' },
]

const typeLabel = (post: DashboardPost) =>
  post.type === 'IMAGE' ? 'Gallery' : post.type === 'FILM' ? 'Film' : post.isPoetry ? 'Poetry' : 'Musing'

export function PostsPanel() {
  const {
    optimisticPosts,
    totalPosts,
    loading,
    isEditing,
    handleEdit,
    handleDelete,
    filterType,
    setFilterType,
    currentPage,
    setCurrentPage,
    totalPages,
    searchQuery,
    setSearchQuery,
    addOptimisticPost,
  } = usePosts()
  const [deletePost, setDeletePost] = useState<DashboardPost | null>(null)

  const confirmDelete = async () => {
    if (!deletePost) return
    const id = deletePost.id
    setDeletePost(null)
    startTransition(() => addOptimisticPost({ type: 'DELETE', payload: id }))
    await handleDelete(id)
  }

  return (
    <section aria-label="Posts" className="flex flex-col gap-4 rounded-[20px] bg-card p-5 shadow-card md:p-6">
      <div className="flex items-center gap-2.5">
        <h2 className="type-post-title text-ink">Posts</h2>
        <span className="type-chip rounded-full bg-ember/12 px-2.5 py-1 tabular-nums text-rust">{totalPosts}</span>
      </div>
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search by title or tag"
        aria-label="Search posts"
        className="type-body w-full rounded-full border border-ink/12 bg-parchment px-4 py-2.5 text-ink outline-none placeholder:text-muted/70 focus:border-ember/60"
      />
      <div role="group" aria-label="Filter posts" className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filterType === f.key}
            onClick={() => setFilterType(f.key)}
            className={`type-chip rounded-full px-3 py-1.5 transition-colors ${filterType === f.key ? 'bg-ink text-cream' : 'border border-ink/12 text-ink hover:border-ember/40'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && optimisticPosts.length === 0 ? (
        <p className="type-meta py-10 text-center text-muted">Loading posts…</p>
      ) : optimisticPosts.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-pirataOne text-2xl text-ink/25">Nothing found.</p>
          <p className="type-body text-muted">Try another search or filter.</p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {optimisticPosts.map((post, i) => {
            const editing = isEditing === post.id
            return (
              <li
                key={post.id}
                className={`flex items-center gap-3 px-1 py-3.5 ${i < optimisticPosts.length - 1 ? 'border-b border-ink/8' : ''} ${
                  editing ? '-mx-2 rounded-xl bg-ember/8 px-3' : ''
                }`}
              >
                {post.images?.[0] && <img src={post.images[0]} alt="" className="size-10 shrink-0 rounded-lg object-cover" />}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="type-meta text-muted">
                    {typeLabel(post)} · {formatDate(post.createdAt, 'long')}
                  </span>
                  <span className="type-nav truncate text-ink">{post.title || post.filmTitle || 'Untitled'}</span>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button type="button" onClick={() => handleEdit(post as Post)} className="type-chip rounded-lg bg-ink/5 px-2.5 py-1.5 text-ink transition-colors hover:bg-ink/10">
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeletePost(post)} className="type-chip rounded-lg bg-red-700/8 px-2.5 py-1.5 text-red-700 transition-colors hover:bg-red-700/15">
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-ink/8 pt-4">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="type-chip rounded-full border border-ink/12 px-3.5 py-2 text-ink disabled:opacity-35"
          >
            Previous
          </button>
          <span className="type-meta tabular-nums text-muted">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="type-chip rounded-full border border-ink/12 px-3.5 py-2 text-ink disabled:opacity-35"
          >
            Next
          </button>
        </div>
      )}

      <AnimatePresence>
        {deletePost && (
          <motion.div
            key="delete-dialog"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
            onClick={() => setDeletePost(null)}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md flex-col gap-4 rounded-[20px] bg-parchment p-6 shadow-card"
            >
              <p className="type-meta text-red-700">Delete post</p>
              <h3 id="delete-title" className="type-section text-ink">
                Erase “{deletePost.title || deletePost.filmTitle || 'Untitled'}”?
              </h3>
              <p className="type-body text-muted">This permanently removes the post{deletePost.images?.length ? ' and its images' : ''}. It can’t be undone.</p>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setDeletePost(null)} className="type-nav rounded-full border border-ink/14 px-5 py-2.5 text-ink hover:bg-ink/5">
                  Keep it
                </button>
                <button type="button" onClick={confirmDelete} className="type-nav rounded-full bg-red-700 px-5 py-2.5 text-cream hover:bg-red-800">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
