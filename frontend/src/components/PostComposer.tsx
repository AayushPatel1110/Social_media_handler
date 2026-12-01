import React, { useState, useId, useRef } from 'react'
import type { AuthorProfile, LinkedInPost, PostFormat, PostInsight } from '@/types/linkedin'
import { api } from '@/lib/api'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Textarea } from './ui/textarea'
import { Input } from './ui/input'
import { Label } from './ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './ui/dialog'
import { LinkedInFeedPreview } from './LinkedInFeedPreview'
import {
  Sparkles,
  Send,
  Calendar,
  Upload,
  Plus,
  X,
} from 'lucide-react'

interface UploadedImageItem {
  id: string
  name: string
  dataUrl: string
}

interface PostComposerProps {
  author: AuthorProfile
  insights?: PostInsight[]
  onPublish: (post: Omit<LinkedInPost, 'id'>) => void
  onSchedule: (post: Omit<LinkedInPost, 'id'>, scheduleDate: string) => void
  initialContent?: string
}

export const PostComposer: React.FC<PostComposerProps> = ({
  author,
  onPublish,
  onSchedule,
  initialContent = '',
}) => {
  const [content, setContent] = useState(initialContent || '')
  const [images, setImages] = useState<UploadedImageItem[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [polishing, setPolishing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const effectiveFormat: PostFormat =
    images.length >= 2 ? 'carousel' : images.length === 1 ? 'image' : 'text_only'
  const mediaUrls = images.map((img) => img.dataUrl)

  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(9, 30, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [localToast, setLocalToast] = useState<string | null>(null)
  const scheduleInputId = useId()

  const notify = (msg: string) => {
    setLocalToast(msg)
    setTimeout(() => setLocalToast(null), 3000)
  }

  const handleFilesSelect = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return

    const remainingSlots = 20 - images.length
    if (remainingSlots <= 0) {
      notify('LinkedIn allows up to 20 images per post.')
      return
    }

    const files = Array.from(fileList).slice(0, remainingSlots)
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        notify(`Skipped "${file.name}" — only PNG, JPG, WebP, or GIF images are allowed.`)
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        notify(`Skipped "${file.name}" — each image must be smaller than 5 MB.`)
        continue
      }

      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const dataUrl = reader.result
          setImages((prev) =>
            prev.length >= 20
              ? prev
              : [
                  ...prev,
                  {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    name: file.name,
                    dataUrl,
                  },
                ]
          )
        }
      }
      reader.readAsDataURL(file)
    }

    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id))
  }

  const handlePolishWithAI = async () => {
    if (!content.trim()) {
      notify('Write a quick draft first, then polish it with AI.')
      return
    }
    setPolishing(true)
    try {
      const res = await api.polishDraft(content)
      if (res?.polished) {
        setContent(res.polished)
        notify('Post formatted and polished')
      }
    } catch {
      notify('Could not polish draft right now')
    } finally {
      setPolishing(false)
    }
  }

  const handlePublishNow = () => {
    if (!content.trim()) {
      notify('Write something before publishing.')
      return
    }
    const extractedTags = (content.match(/#\w+/g) || []).map((t) => t.toLowerCase())
    onPublish({
      content,
      format: effectiveFormat,
      mediaUrl: mediaUrls[0],
      mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
      tags: extractedTags,
      status: 'published',
      hookScore: 8.5,
      sentiment: 'educational',
    })
  }

  const handleConfirmSchedule = () => {
    if (!content.trim()) {
      notify('Write something before scheduling.')
      return
    }
    const extractedTags = (content.match(/#\w+/g) || []).map((t) => t.toLowerCase())
    const formattedDate = scheduledDate.replace('T', ' ')
    onSchedule(
      {
        content,
        format: effectiveFormat,
        mediaUrl: mediaUrls[0],
        mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
        tags: extractedTags,
        status: 'scheduled',
        scheduledFor: formattedDate,
        hookScore: 8.5,
        sentiment: 'thought_provoking',
      },
      formattedDate
    )
    setShowScheduleModal(false)
  }

  return (
    <div className="space-y-6">
      {localToast && (
        <div className="fixed bottom-16 right-5 z-50 bg-slate-900 text-white px-4 py-2 rounded-xl shadow-lg text-xs font-medium">
          {localToast}
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Write a Post</h1>
        <p className="text-xs text-muted-foreground">
          Write your update, drop one or more images, and publish or schedule.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editor */}
        <Card className="lg:col-span-7">
          <CardContent className="p-5 space-y-4">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What do you want to share on LinkedIn?"
              className="min-h-[250px] text-sm leading-relaxed border-0 bg-muted/30 focus-visible:ring-1 p-4"
            />

            {/* Direct Multi-Image Drop Box */}
            <div className="space-y-2.5">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => handleFilesSelect(e.target.files)}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  handleFilesSelect(e.dataTransfer.files)
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#0a66c2] bg-blue-50/50'
                    : 'border-border hover:border-[#0a66c2]/50 hover:bg-muted/20'
                }`}
              >
                <Upload className="w-4 h-4 text-[#0a66c2] mx-auto mb-1" />
                <p className="text-xs font-medium text-foreground">
                  {images.length > 0
                    ? `Drop more images here (${images.length}/20 attached)`
                    : 'Drop images here, or click to upload'}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Optional • Upload 1 image or 2–20 images • PNG, JPG, WebP, GIF
                </p>
              </div>

              {images.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="relative group w-16 h-16 rounded-lg overflow-hidden border border-border bg-muted"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 left-0.5 bg-slate-900/75 text-white text-[9px] font-bold px-1 rounded">
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-900/80 text-white flex items-center justify-center opacity-90 hover:bg-red-600 cursor-pointer"
                        aria-label={`Remove ${img.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {images.length < 20 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-16 h-16 rounded-lg border border-dashed border-border hover:border-[#0a66c2] flex flex-col items-center justify-center text-muted-foreground hover:text-[#0a66c2] transition-colors cursor-pointer"
                      aria-label="Add another image"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[10px] font-medium">Add</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePolishWithAI}
                  disabled={polishing}
                  className="text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#0a66c2]" />
                  {polishing ? 'Polishing...' : 'Polish with AI'}
                </Button>
                <span className="text-[11px] text-muted-foreground">
                  {content.length} chars
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowScheduleModal(true)}
                  className="text-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule
                </Button>
                <Button
                  type="button"
                  variant="linkedin"
                  size="sm"
                  onClick={handlePublishNow}
                  className="text-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Preview */}
        <div className="lg:col-span-5">
          <LinkedInFeedPreview
            author={author}
            content={content}
            format={effectiveFormat}
            mediaUrls={mediaUrls}
          />
        </div>
      </div>

      {/* Schedule Dialog */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Post</DialogTitle>
            <DialogDescription>
              Choose when you want this post to go live on LinkedIn.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor={scheduleInputId}>Date &amp; Time</Label>
            <Input
              id={scheduleInputId}
              type="datetime-local"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowScheduleModal(false)}>
              Cancel
            </Button>
            <Button variant="linkedin" size="sm" onClick={handleConfirmSchedule}>
              Schedule Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
