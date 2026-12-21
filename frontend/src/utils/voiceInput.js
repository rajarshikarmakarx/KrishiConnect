import { api } from '../api'

const LOCALE_MAP = {
  bn: 'bn-IN',
  hi: 'hi-IN',
  en: 'en-IN',
  as: 'bn-IN',
  gu: 'gu-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  or: 'or-IN',
}

// Once browser Web Speech API fails with a network/service error (e.g. Linux Chromium),
// remember for this session so subsequent clicks start MediaRecorder immediately.
let preferWhisperFallback = false

function pickSupportedAudioMime() {
  if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' }
  const candidates = [
    { mimeType: 'audio/webm;codecs=opus', ext: 'webm' },
    { mimeType: 'audio/webm', ext: 'webm' },
    { mimeType: 'audio/ogg;codecs=opus', ext: 'ogg' },
    { mimeType: 'audio/mp4', ext: 'mp4' },
  ]
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c
  }
  return { mimeType: '', ext: 'webm' }
}

function getLocalizedMicError(code, lang) {
  if (code === 'not-allowed') {
    if (lang === 'bn') return 'মাইক্রোফোন অ্যাক্সেস ব্লক করা আছে। ব্রাউজারে পারমিশন অন করুন।'
    if (lang === 'hi') return 'माइक्रोफ़ोन अनुमति अस्वीकृत है। ब्राउज़र में अनुमति दें।'
    return 'Microphone access denied. Please allow microphone permissions in browser.'
  }
  if (code === 'no-speech') {
    if (lang === 'bn') return 'কোনো কথা শোনা যায়নি। মাইক চেপে স্পষ্ট করে বলুন।'
    if (lang === 'hi') return 'कोई आवाज नहीं सुनी गई। माइक दबाकर बोलें।'
    return 'No speech detected. Please tap mic and speak clearly.'
  }
  if (code === 'unsupported') {
    if (lang === 'bn') return 'আপনার ব্রাউজারে মাইক্রোফোন রেকর্ডিং সাপোর্ট নেই।'
    if (lang === 'hi') return 'आपके ब्राउज़र में माइक्रोफ़ोन रिकॉर्डिंग उपलब्ध नहीं है।'
    return 'Microphone recording is not supported in this browser.'
  }
  return null
}

/**
 * Start voice capture using browser SpeechRecognition with automatic fallback
 * to MediaRecorder + backend Groq Whisper (/ai/transcribe).
 *
 * Returns a controller `{ stop(), abort() }`.
 */
export function startVoiceCapture({
  lang = 'en',
  onStart,
  onListeningChange,
  onProcessingChange,
  onTranscript,
  onError,
  maxDurationMs = 15000,
}) {
  let aborted = false
  let activeRecorder = null
  let activeStream = null
  let activeRecognition = null
  let silenceTimer = null
  let maxTimer = null
  let audioCtx = null

  const cleanupAudioGraph = () => {
    if (silenceTimer) {
      clearInterval(silenceTimer)
      silenceTimer = null
    }
    if (maxTimer) {
      clearTimeout(maxTimer)
      maxTimer = null
    }
    if (audioCtx) {
      try { audioCtx.close() } catch {}
      audioCtx = null
    }
    if (activeStream) {
      activeStream.getTracks().forEach((t) => t.stop())
      activeStream = null
    }
  }

  const startMediaRecorder = async () => {
    if (aborted) return
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onListeningChange?.(false)
      onError?.('unsupported', getLocalizedMicError('unsupported', lang))
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (aborted) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      activeStream = stream

      const { mimeType, ext } = pickSupportedAudioMime()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)
      activeRecorder = recorder

      const chunks = []
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data)
      }

      recorder.onstart = () => {
        onStart?.()
        onListeningChange?.(true)
      }

      recorder.onstop = async () => {
        cleanupAudioGraph()
        onListeningChange?.(false)
        if (aborted) return

        const blobType = mimeType || recorder.mimeType || 'audio/webm'
        const blob = new Blob(chunks, { type: blobType })
        if (blob.size < 400) {
          onError?.('no-speech', getLocalizedMicError('no-speech', lang))
          return
        }

        onProcessingChange?.(true)
        try {
          const res = await api.transcribeAudio(blob, lang, `voice.${ext}`)
          const text = (res?.transcript || '').trim()
          if (!text) {
            onError?.('no-speech', getLocalizedMicError('no-speech', lang))
          } else {
            onTranscript?.(text)
          }
        } catch (err) {
          onError?.('transcription-failed', err.message || 'Could not transcribe audio. Please try again.')
        } finally {
          onProcessingChange?.(false)
        }
      }

      recorder.start(250)

      // Auto-stop after silence (~1.6s) once speech is detected, plus hard maxDurationMs cap
      const startedAt = Date.now()
      let speechDetected = false
      let lastLoudAt = Date.now()
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (AudioCtx) {
          audioCtx = new AudioCtx()
          const source = audioCtx.createMediaStreamSource(stream)
          const analyser = audioCtx.createAnalyser()
          analyser.fftSize = 1024
          source.connect(analyser)
          const dataArray = new Uint8Array(analyser.fftSize)

          silenceTimer = setInterval(() => {
            if (recorder.state !== 'recording') return
            analyser.getByteTimeDomainData(dataArray)
            let sumSq = 0
            for (let i = 0; i < dataArray.length; i++) {
              const norm = (dataArray[i] - 128) / 128
              sumSq += norm * norm
            }
            const rms = Math.sqrt(sumSq / dataArray.length)
            if (rms > 0.025) {
              speechDetected = true
              lastLoudAt = Date.now()
            }
            const elapsed = Date.now() - startedAt
            if (speechDetected && elapsed > 1200 && Date.now() - lastLoudAt > 1600) {
              try { recorder.stop() } catch {}
            }
          }, 150)
        }
      } catch {
        // Silence detection is optional; user can still tap Stop or hit maxDurationMs
      }

      maxTimer = setTimeout(() => {
        if (recorder.state === 'recording') {
          try { recorder.stop() } catch {}
        }
      }, maxDurationMs)
    } catch (err) {
      cleanupAudioGraph()
      onListeningChange?.(false)
      const isDenied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError'
      if (isDenied) {
        onError?.('not-allowed', getLocalizedMicError('not-allowed', lang))
      } else {
        onError?.('mic-error', err?.message || 'Could not start microphone')
      }
    }
  }

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition)

  if (SpeechRecognition && !preferWhisperFallback) {
    try {
      const recognition = new SpeechRecognition()
      activeRecognition = recognition
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognition.lang = LOCALE_MAP[lang] || 'en-IN'

      let handledFallback = false

      recognition.onstart = () => {
        onStart?.()
        onListeningChange?.(true)
      }

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim()
        onListeningChange?.(false)
        if (transcript) {
          onTranscript?.(transcript)
        } else {
          onError?.('no-speech', getLocalizedMicError('no-speech', lang))
        }
      }

      recognition.onerror = (event) => {
        activeRecognition = null
        if (aborted) return
        if (event.error === 'network' || event.error === 'service-not-allowed' || event.error === 'language-not-supported') {
          handledFallback = true
          preferWhisperFallback = true
          startMediaRecorder()
          return
        }
        onListeningChange?.(false)
        if (event.error === 'not-allowed') {
          onError?.('not-allowed', getLocalizedMicError('not-allowed', lang))
        } else if (event.error === 'no-speech') {
          onError?.('no-speech', getLocalizedMicError('no-speech', lang))
        } else {
          onError?.(event.error, `Mic error: ${event.error}`)
        }
      }

      recognition.onend = () => {
        activeRecognition = null
        if (!handledFallback) {
          onListeningChange?.(false)
        }
      }

      recognition.start()
    } catch {
      preferWhisperFallback = true
      startMediaRecorder()
    }
  } else {
    startMediaRecorder()
  }

  return {
    stop: () => {
      if (activeRecognition) {
        try { activeRecognition.stop() } catch {}
        activeRecognition = null
      }
      if (activeRecorder && activeRecorder.state === 'recording') {
        try { activeRecorder.stop() } catch {}
      }
    },
    abort: () => {
      aborted = true
      if (activeRecognition) {
        try { activeRecognition.abort() } catch {}
        activeRecognition = null
      }
      if (activeRecorder && activeRecorder.state === 'recording') {
        try { activeRecorder.stop() } catch {}
      }
      cleanupAudioGraph()
      onListeningChange?.(false)
      onProcessingChange?.(false)
    },
  }
}
