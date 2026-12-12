'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export function BannerVideo({ className }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (query.matches) {
        video.pause()
        return
      }
      void video.play().catch(() => {})
    }

    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  return (
    <video
      ref={videoRef}
      className={cn('h-full w-full object-cover', className)}
      poster="/brand/banner-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src="/brand/banner.mp4" type="video/mp4" />
    </video>
  )
}
