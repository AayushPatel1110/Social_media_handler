import * as React from "react"
import { cn } from "@/lib/utils"

interface AvatarContextValue {
  hasImage: boolean
  setHasImage: React.Dispatch<React.SetStateAction<boolean>>
}

const AvatarContext = React.createContext<AvatarContextValue | null>(null)

const Avatar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const [hasImage, setHasImage] = React.useState(true)
    const value = React.useMemo(() => ({ hasImage, setHasImage }), [hasImage])

    return (
      <AvatarContext.Provider value={value}>
        <div
          ref={ref}
          className={cn(
            "relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-muted",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </AvatarContext.Provider>
    )
  }
)
Avatar.displayName = "Avatar"

const AvatarImage = React.forwardRef<HTMLImageElement, React.ImgHTMLAttributes<HTMLImageElement>>(
  ({ className, src, alt = "", onError, onLoad, ...props }, ref) => {
    const ctx = React.useContext(AvatarContext)
    const setHasImage = ctx?.setHasImage
    const [failed, setFailed] = React.useState(false)

    React.useEffect(() => {
      const valid = Boolean(src && src.trim().length > 0)
      setFailed(!valid)
      setHasImage?.(valid)
    }, [src, setHasImage])

    if (!src || failed) return null

    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={(e) => {
          setFailed(false)
          setHasImage?.(true)
          onLoad?.(e)
        }}
        onError={(e) => {
          setFailed(true)
          setHasImage?.(false)
          onError?.(e)
        }}
        className={cn("aspect-square h-full w-full object-cover", className)}
        {...props}
      />
    )
  }
)
AvatarImage.displayName = "AvatarImage"

const AvatarFallback = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => {
    const ctx = React.useContext(AvatarContext)
    if (ctx?.hasImage) return null

    return (
      <span
        ref={ref}
        className={cn(
          "flex h-full w-full items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground",
          className
        )}
        {...props}
      />
    )
  }
)
AvatarFallback.displayName = "AvatarFallback"

export { Avatar, AvatarImage, AvatarFallback }
