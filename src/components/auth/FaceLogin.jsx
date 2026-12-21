import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { FiCamera } from 'react-icons/fi'
import { fetchFaceCandidates, loginWithFace } from '@/features/auth/authSlice'
import { detectDescriptor, findMatch, loadFaceApi, startCamera, stopCamera } from '@/utils/face'

const SCAN_INTERVAL_MS = 600
const CONFIRMATIONS = 2 // the same worker must be matched this many times in a row

// Camera login: the face is matched in the browser against the cashiers whose
// face is registered; on a match the worker is logged in and the day's arrival is recorded.
export default function FaceLogin({ onSuccess, onError }) {
  const dispatch = useDispatch()
  const videoRef = useRef(null)
  const [started, setStarted] = useState(false)
  const [hint, setHint] = useState('Kamera va yuz modeli yuklanmoqda...')
  const [failed, setFailed] = useState(false)

  // The camera only turns on after the worker presses the button.
  useEffect(() => {
    if (!started) return undefined
    let active = true
    let stream = null
    let timer = null

    async function run() {
      try {
        const [candidates] = await Promise.all([fetchFaceCandidates(), loadFaceApi()])
        if (!active) return

        if (candidates.length === 0) {
          setFailed(true)
          setHint("Hech kimning yuzi ro'yxatga olinmagan. Owner yuzingizni ro'yxatga olsin yoki parol bilan kiring.")
          return
        }

        stream = await startCamera(videoRef.current)
        if (!active) {
          stopCamera(stream)
          return
        }
        setHint('Kameraga qarang...')

        let lastId = null
        let streak = 0
        let misses = 0

        const scan = async () => {
          if (!active) return
          try {
            const result = await detectDescriptor(videoRef.current)
            if (!active) return

            if (result.error === 'many') {
              setHint("Kadrda bir nechta yuz bor. Faqat o'zingiz qoling.")
              lastId = null
              streak = 0
            } else if (result.error === 'none') {
              setHint('Kameraga qarang...')
              lastId = null
              streak = 0
            } else {
              const match = findMatch(result.descriptor, candidates)
              if (match) {
                streak = match.worker.id === lastId ? streak + 1 : 1
                lastId = match.worker.id
                setHint(`${match.worker.fullName.split(' ')[0]}, tekshirilmoqda...`)

                if (streak >= CONFIRMATIONS) {
                  const done = await dispatch(loginWithFace(match.worker.id))
                  if (!active) return
                  if (loginWithFace.fulfilled.match(done)) {
                    onSuccess(done.payload)
                    return
                  }
                  onError(done.payload || 'Kirishda xatolik yuz berdi')
                  lastId = null
                  streak = 0
                }
              } else {
                lastId = null
                streak = 0
                misses += 1
                setHint(
                  misses > 4
                    ? "Yuz tanilmadi. Yuzingiz ro'yxatga olinmagan bo'lishi mumkin: parol bilan kiring yoki Owner'ga ayting."
                    : 'Tekshirilmoqda...',
                )
              }
            }
          } catch {
            // a single failed frame is not fatal
          }
          timer = setTimeout(scan, SCAN_INTERVAL_MS)
        }

        scan()
      } catch (reason) {
        if (!active) return
        setFailed(true)
        setHint(
          reason?.name === 'NotAllowedError'
            ? 'Kameraga ruxsat berilmadi. Manzil satridagi kamera belgisidan ruxsat bering.'
            : reason?.name === 'NotFoundError'
              ? 'Kamera topilmadi. Parol bilan kiring.'
              : reason?.message || "Kamerani yoki yuz modelini yuklab bo'lmadi (internet kerak).",
        )
      }
    }

    run()
    return () => {
      active = false
      clearTimeout(timer)
      stopCamera(stream)
    }
  }, [started, dispatch, onSuccess, onError])

  if (!started) {
    return (
      <div className="mt-8 space-y-4">
        <div className="grid aspect-[4/3] place-items-center rounded-box bg-neutral text-neutral-content/50">
          <FiCamera className="size-10" />
        </div>
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="btn btn-accent btn-lg w-full gap-2"
        >
          <FiCamera className="size-4" />
          Kamerani yoqish
        </button>
      </div>
    )
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-box bg-neutral">
        <video ref={videoRef} muted playsInline className="size-full -scale-x-100 object-cover" />
        {failed && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-neutral-content/60">
            <FiCamera className="size-10" />
          </div>
        )}
      </div>
      <p
        role="status"
        className={`rounded-field px-3 py-2.5 text-center text-xs font-semibold ${
          failed ? 'border border-error/20 bg-error/10 text-error' : 'bg-base-200 text-base-content/60'
        }`}
      >
        {hint}
      </p>
      <button
        type="button"
        onClick={() => {
          setStarted(false)
          setFailed(false)
          setHint('Kamera va yuz modeli yuklanmoqda...')
        }}
        className="btn btn-ghost btn-sm w-full"
      >
        Kamerani o'chirish
      </button>
    </div>
  )
}
