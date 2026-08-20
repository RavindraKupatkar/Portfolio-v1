import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'hero-video-paused'

/**
 * Controls the hero background video WITHOUT touching its JSX.
 *
 * The video element is protected — it must stay byte-for-byte identical. So
 * instead of putting a ref on it, this hook takes a ref to its WRAPPER (which
 * is in scope) and reaches the node with querySelector.
 *
 * Why this exists at all: WCAG 2.2.2 "Pause, Stop, Hide" requires a mechanism
 * to stop motion that plays for more than five seconds. `aria-hidden="true"`
 * does not exempt it — 2.2.2 is not an assistive-technology-only criterion.
 * And `<video autoplay muted>` autoplays even under prefers-reduced-motion in
 * every browser, so CSS cannot solve this; it has to be JS.
 *
 * It also pauses the video when off-screen, which stops the full-screen
 * `mix-blend-overlay` noise layer above it from recompositing on every frame —
 * an expensive operation on mid-range mobile GPUs.
 */
export function useHeroVideo(shellRef: React.RefObject<HTMLElement | null>) {
  const [paused, setPaused] = useState(false)
  /** Set when we pause for a reason the user did not choose (off-screen, hidden tab). */
  const autoPausedRef = useRef(false)
  const userPausedRef = useRef(false)

  const getVideo = useCallback(
    () => shellRef.current?.querySelector('video') ?? null,
    [shellRef]
  )

  const toggle = useCallback(() => {
    const video = getVideo()
    if (!video) return
    if (video.paused) {
      userPausedRef.current = false
      void video.play().catch(() => {})
      setPaused(false)
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        /* storage unavailable — the control still works for this session */
      }
    } else {
      userPausedRef.current = true
      video.pause()
      setPaused(true)
      try {
        localStorage.setItem(STORAGE_KEY, '1')
      } catch {
        /* ignore */
      }
    }
  }, [getVideo])

  useEffect(() => {
    const video = getVideo()
    if (!video) return

    const pauseFor = (auto: boolean) => {
      video.pause()
      autoPausedRef.current = auto
      setPaused(true)
    }

    /**
     * Autoplay can start AFTER this effect runs, so pausing once at mount is
     * not enough — the browser would simply start playing a moment later. This
     * catches the play event and re-pauses if playback is not currently
     * allowed, which is what actually makes prefers-reduced-motion stick.
     */
    const onPlay = () => {
      if (userPausedRef.current || autoPausedRef.current) {
        video.pause()
        setPaused(true)
      }
    }
    video.addEventListener('play', onPlay)

    const resumeIfAllowed = () => {
      if (userPausedRef.current) return
      if (!autoPausedRef.current) return
      autoPausedRef.current = false
      void video.play().catch(() => {})
      setPaused(false)
    }

    // --- Respect a stored choice -------------------------------------------
    let storedPaused = false
    try {
      storedPaused = localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      /* ignore */
    }
    if (storedPaused) {
      userPausedRef.current = true
      pauseFor(false)
    }

    // --- prefers-reduced-motion --------------------------------------------
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const applyMotionPref = () => {
      if (motionQuery.matches) {
        userPausedRef.current = true
        pauseFor(false)
      }
    }
    applyMotionPref()
    motionQuery.addEventListener('change', applyMotionPref)

    // --- Save-Data ----------------------------------------------------------
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection
    if (connection?.saveData) {
      userPausedRef.current = true
      pauseFor(false)
    }

    // --- Off-screen ---------------------------------------------------------
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) resumeIfAllowed()
        else pauseFor(true)
      },
      { threshold: 0.01 }
    )
    if (shellRef.current) io.observe(shellRef.current)

    // --- Hidden tab ---------------------------------------------------------
    const onVisibility = () => {
      if (document.hidden) pauseFor(true)
      else resumeIfAllowed()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      video.removeEventListener('play', onPlay)
      motionQuery.removeEventListener('change', applyMotionPref)
      document.removeEventListener('visibilitychange', onVisibility)
      io.disconnect()
    }
  }, [getVideo, shellRef])

  return { paused, toggle }
}
