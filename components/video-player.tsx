'use client'

import { useState, useEffect, useRef } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw, Loader2 } from 'lucide-react'
import { getMaterialSignedUrl } from '@/lib/supabase/storage'

interface VideoPlayerProps {
  videoProvider?: string | null
  videoId?: string | null
  title?: string
  thumbnailUrl?: string | null
  durationSeconds?: number
  initialPositionSeconds?: number
  onProgress?: (watchedSeconds: number, totalSeconds: number) => void
  onEnded?: () => void
  /** Qué sigue al terminar el video */
  onNext?: () => void
  nextLabel?: string
  className?: string
}

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : null
}

function extractVimeoId(input: string): string | null {
  const trimmed = input.trim()
  if (/^\d+$/.test(trimmed)) return trimmed
  const match = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return match ? match[1] : null
}

export default function VideoPlayer({
  videoProvider = 'custom',
  videoId,
  title,
  thumbnailUrl,
  durationSeconds = 1200,
  initialPositionSeconds = 0,
  onProgress,
  onEnded,
  onNext,
  nextLabel,
  className = '',
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [ended, setEnded] = useState(false)
  const [currentTime, setCurrentTime] = useState(initialPositionSeconds)
  const [realDuration, setRealDuration] = useState(durationSeconds || 1200)
  const [isMuted, setIsMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showControls, setShowControls] = useState(true)
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null)
  const [loadingUrl, setLoadingUrl] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const lastReportedRef = useRef<number>(0)
  const onProgressRef = useRef(onProgress)
  const onEndedRef = useRef(onEnded)

  useEffect(() => {
    onProgressRef.current = onProgress
  }, [onProgress])

  useEffect(() => {
    onEndedRef.current = onEnded
  }, [onEnded])

  // Resolver URL firmada solo cuando cambia de lección (videoId / videoProvider)
  useEffect(() => {
    let isMounted = true
    setCurrentTime(initialPositionSeconds || 0)
    setRealDuration(durationSeconds || 1200)
    setIsPlaying(false)
    lastReportedRef.current = 0

    async function resolveSource() {
      if (!videoId) {
        setResolvedVideoUrl(null)
        return
      }

      const raw = videoId.trim()
      const isDirectOrStorage =
        videoProvider === 'supabase' ||
        videoProvider === 'custom' ||
        videoProvider === 'mp4' ||
        raw.startsWith('http://') ||
        raw.startsWith('https://') ||
        raw.startsWith('/') ||
        raw.startsWith('data:') ||
        raw.startsWith('blob:') ||
        raw.startsWith('videos/') ||
        /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(raw)

      // Si es URL de YouTube aunque el provider diga custom
      if (raw.includes('youtube.com') || raw.includes('youtu.be')) {
        setResolvedVideoUrl(null)
        return
      }

      if (!isDirectOrStorage) {
        setResolvedVideoUrl(null)
        return
      }

      if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:') || raw.startsWith('blob:')) {
        if (isMounted) setResolvedVideoUrl(raw)
        return
      }

      setLoadingUrl(true)
      const { url } = await getMaterialSignedUrl(raw, 7200)
      if (isMounted) {
        setResolvedVideoUrl(url || raw)
        setLoadingUrl(false)
      }
    }

    resolveSource()
    return () => {
      isMounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, videoProvider])

  // Timer simulado solo cuando NO hay fuente de video real (modo mock)
  useEffect(() => {
    if (resolvedVideoUrl) return
    let interval: NodeJS.Timeout | null = null
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 1
          if (next >= realDuration) {
            setIsPlaying(false)
            onEndedRef.current?.()
            return realDuration
          }
          if (next % 15 === 0) {
            onProgressRef.current?.(next, realDuration)
          }
          return next
        })
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isPlaying, realDuration, resolvedVideoUrl])

  const formatTime = (secs: number) => {
    const valid = Math.max(0, Math.floor(secs || 0))
    const m = Math.floor(valid / 60)
    const s = Math.floor(valid % 60)
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const togglePlay = () => {
    if (videoRef.current && resolvedVideoUrl) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {})
        setIsPlaying(true)
      } else {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    } else {
      setIsPlaying(!isPlaying)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value)
    setCurrentTime(val)
    if (videoRef.current && resolvedVideoUrl) {
      videoRef.current.currentTime = val
    }
    onProgress?.(val, realDuration)
  }

  const handleRestart = () => {
    setCurrentTime(0)
    if (videoRef.current && resolvedVideoUrl) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
      setIsPlaying(true)
    }
  }

  const toggleMute = () => {
    const next = !isMuted
    setIsMuted(next)
    if (videoRef.current) {
      videoRef.current.muted = next
    }
  }

  const cyclePlaybackRate = () => {
    const rates = [1, 1.25, 1.5, 2]
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length]
    setPlaybackRate(nextRate)
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate
    }
  }

  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  // 1. Proveedor: YouTube (ID o URL completa)
  const ytId = videoId ? extractYouTubeId(videoId) : null
  if ((videoProvider === 'youtube' || (videoId && (videoId.includes('youtube.com') || videoId.includes('youtu.be')))) && ytId) {
    return (
      <div className={`relative bg-black aspect-video w-full overflow-hidden rounded-2xl border border-[#E5EDF5] shadow-lg ${className}`}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`}
          title={title || 'Clase'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    )
  }

  // 2. Proveedor: Vimeo
  const vimeoId = videoId ? extractVimeoId(videoId) : null
  if ((videoProvider === 'vimeo' || (videoId && videoId.includes('vimeo.com'))) && vimeoId) {
    return (
      <div className={`relative bg-black aspect-video w-full overflow-hidden rounded-2xl border border-[#E5EDF5] shadow-lg ${className}`}>
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?title=0&byline=0`}
          title={title || 'Clase'}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    )
  }

  // 3. Proveedor: Cloudflare Stream
  if ((videoProvider === 'cloudflare' || videoProvider === 'cloudflare_stream') && videoId && !resolvedVideoUrl) {
    return (
      <div className={`relative bg-black aspect-video w-full overflow-hidden rounded-2xl border border-[#E5EDF5] shadow-lg ${className}`}>
        <iframe
          src={`https://iframe.videodelivery.net/${videoId}?poster=${encodeURIComponent(
            thumbnailUrl || ''
          )}&defaultTextTrack=es`}
          title={title || 'Clase'}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    )
  }

  // 4. Reproductor HTML5 + Nativo Estilizado de Legado Docente (Supabase Storage / MP4 / WebM / Mock)
  const progressPercent = realDuration > 0 ? Math.min(100, (currentTime / realDuration) * 100) : 0

  const skip = (d: number) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = Math.max(0, Math.min(v.duration || realDuration, v.currentTime + d))
  }
  const controlsOn = started && (showControls || !isPlaying)
  const ctl = 'grid place-items-center w-10 h-10 rounded-lg text-white hover:bg-white/15 cursor-pointer'

  return (
    <div
      ref={containerRef}
      onMouseMove={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      onTouchStart={() => setShowControls(true)}
      className={`relative bg-[#0B1333] aspect-video w-full overflow-hidden select-none rounded-2xl ${className}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Elemento de video HTML5 real si hay URL resuelta */}
      {resolvedVideoUrl ? (
        <video
          ref={videoRef}
          src={resolvedVideoUrl}
          poster={thumbnailUrl || undefined}
          playsInline
          // Sin descarga: sin menú contextual, sin «Guardar video», sin imagen en imagen ni transmisión remota
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const vid = e.currentTarget
            if (vid.duration && isFinite(vid.duration) && vid.duration > 0) {
              setRealDuration(Math.round(vid.duration))
            }
            if (initialPositionSeconds > 0 && initialPositionSeconds < vid.duration) {
              vid.currentTime = initialPositionSeconds
            }
          }}
          onTimeUpdate={(e) => {
            const vid = e.currentTarget
            const curr = Math.floor(vid.currentTime)
            const total = Math.floor(vid.duration || realDuration)
            setCurrentTime(curr)
            if (Math.abs(curr - lastReportedRef.current) >= 15) {
              lastReportedRef.current = curr
              onProgressRef.current?.(curr, total)
            }
          }}
          onPlay={() => {
            setIsPlaying(true)
            setStarted(true)
            setEnded(false)
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false)
            setEnded(true)
            onProgressRef.current?.(realDuration, realDuration)
            onEndedRef.current?.()
          }}
          className="w-full h-full object-contain bg-black cursor-pointer"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        thumbnailUrl && <img src={thumbnailUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}

      {/* Antes de empezar y en pausa: un solo botón, sin tapar la imagen */}
      {(!isPlaying || loadingUrl) && !ended && (
        <button type="button" onClick={togglePlay} className="absolute inset-0 grid place-items-center cursor-pointer z-10" aria-label="Reproducir el video">
          <span className="grid place-items-center w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-[#0038DF] text-white shadow-[0_10px_40px_-8px_rgba(0,20,110,.7)] ring-4 sm:ring-[6px] ring-white/85 transition-transform hover:scale-105">
            {loadingUrl ? <Loader2 className="w-7 h-7 sm:w-10 sm:h-10 animate-spin" /> : <Play className="w-7 h-7 sm:w-10 sm:h-10 fill-white translate-x-0.5" />}
          </span>
        </button>
      )}

      {ended && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-[#0B1333]/75 p-4 text-center">
          <div>
            <p className="text-white text-lg sm:text-2xl font-extrabold">Video terminado</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={handleRestart} className="rounded-xl border-2 border-white/70 px-5 py-2.5 text-white font-bold cursor-pointer hover:bg-white/10">
                Ver otra vez
              </button>
              {onNext && (
                <button type="button" onClick={onNext} className="rounded-xl bg-[#E6C565] px-5 py-2.5 font-extrabold text-[#1A1A1A] cursor-pointer hover:bg-[#F0D37C]">
                  {nextLabel || 'Continuar'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div
        className={`absolute bottom-0 inset-x-0 px-3 sm:px-4 pt-10 pb-2 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300 z-20 ${
          controlsOn ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <input
          type="range"
          min={0}
          max={realDuration}
          value={currentTime}
          onChange={handleSeek}
          aria-label="Avance del video"
          style={{ background: `linear-gradient(90deg,#E6C565 ${progressPercent}%,rgba(255,255,255,.35) ${progressPercent}%)` }}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#E6C565]"
        />
        <div className="mt-1 flex items-center justify-between text-white">
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={togglePlay} className={ctl} aria-label={isPlaying ? 'Pausar' : 'Reproducir'}>
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </button>
            <button type="button" onClick={() => skip(-10)} className={ctl} aria-label="Retroceder 10 segundos" title="Retroceder 10 segundos">
              <RotateCcw className="w-5 h-5" />
            </button>
            <button type="button" onClick={toggleMute} className={ctl} aria-label={isMuted ? 'Activar el sonido' : 'Silenciar'}>
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <span className="ml-1 text-[14px] font-semibold tabular-nums">
              {formatTime(currentTime)} / {formatTime(realDuration)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={cyclePlaybackRate} className="h-10 px-3 rounded-lg text-[14px] font-bold hover:bg-white/15 cursor-pointer" title="Velocidad">
              {String(playbackRate).replace('.', ',')}×
            </button>
            <button type="button" onClick={toggleFullscreen} className={ctl} aria-label="Pantalla completa" title="Pantalla completa">
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
