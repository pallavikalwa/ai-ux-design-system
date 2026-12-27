import { useEffect, useRef, useState } from 'react'
import { Camera, Mic, Images } from 'lucide-react'

function stop(stream) {
  stream?.getTracks().forEach(track => track.stop())
}

export default function AssistantMedia({ mode, onTranscript, onImage, onClear }) {
  const [notice, setNotice] = useState('')
  const [galleryFallback, setGalleryFallback] = useState(false)
  const [voiceIssue, setVoiceIssue] = useState(false)
  const [listening, setListening] = useState(false)
  const [camera, setCamera] = useState(false)
  const [preview, setPreview] = useState(null)
  const video = useRef(null)
  const sheet = useRef(null)
  const upload = useRef(null)
  const speech = useRef(null)
  const stream = useRef(null)
  const generation = useRef(0)

  function release() {
    generation.current++
    const recognition = speech.current
    speech.current = null
    recognition?.abort()
    stop(stream.current)
    stream.current = null
  }

  useEffect(() => release, [])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url)
  }, [preview])

  function clear() {
    onClear()
    release()
    setCamera(false)
    setListening(false)
    setPreview(null)
    setGalleryFallback(false)
    setVoiceIssue(false)
    setNotice('')
    return generation.current
  }

  function voiceRecovery(message) {
    clear()
    setVoiceIssue(true)
    setNotice(message)
  }

  function listen() {
    clear()
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return setNotice('Speech is unsupported here. Type your request instead.')
    try {
      const recognizer = new Recognition()
      speech.current = recognizer
      recognizer.lang = 'en-IN'
      recognizer.onresult = event => {
        if (speech.current !== recognizer) return
        const text = event.results[0]?.[0]?.transcript?.trim()
        if (!text) return voiceRecovery('No speech detected. Try again or type.')
        clear()
        onTranscript(text)
        setNotice('Edit your transcript before sending.')
      }
      recognizer.onerror = event => {
        if (speech.current !== recognizer) return
        voiceRecovery(['not-allowed', 'service-not-allowed'].includes(event.error)
          ? 'Microphone denied. Allow microphone access in your browser’s site settings, then retry or type below.' :
          event.error === 'no-speech' ? 'No speech detected. Try again or type.' : 'Speech unavailable. Type instead.')
      }
      recognizer.onend = () => {
        if (speech.current !== recognizer) return
        speech.current = null
        voiceRecovery('No speech detected. Try again or type.')
      }
      recognizer.start()
      if (speech.current === recognizer) setListening(true)
    } catch {
      voiceRecovery('Microphone unavailable. Check your microphone and site permissions, or type below.')
    }
  }

  function offerGallery(message) {
    clear()
    setGalleryFallback(true)
    setNotice(message)
  }

  async function openCamera() {
    const id = clear()
    if (!navigator.mediaDevices?.getUserMedia) return offerGallery('Camera unsupported. Choose a photo or type.')
    setCamera(true)
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (id !== generation.current) return stop(media)
      stream.current = media
      video.current.srcObject = media
      await video.current.play()
    } catch {
      if (id !== generation.current) return
      offerGallery('Camera denied or unavailable. Choose a photo or type.')
    }
  }

  async function inspect(file, id, sampleImage = false) {
    if (id !== generation.current) return
    try {
      if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
        !file.size || file.size > 5000000) throw Error()
      const bitmap = await createImageBitmap(file)
      const { width, height } = bitmap
      bitmap.close()
      if (width > 2048 || height > 2048 || width * height > 1048576) throw Error()
      if (generation.current === id) setPreview({ file, sampleImage, url: URL.createObjectURL(file) })
    } catch {
      if (generation.current === id) setNotice('Use a valid JPEG, PNG or WebP up to 5 MB, 2048 px per side and 1 megapixel.')
    }
  }

  function capture() {
    const { videoWidth: w, videoHeight: h } = video.current
    if (!w || !h) return setNotice('Waiting for the camera…')
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1024 / Math.max(w, h))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    try {
      canvas.getContext('2d').drawImage(video.current, 0, 0, canvas.width, canvas.height)
      const id = clear()
      canvas.toBlob(blob => inspect(blob, id), 'image/jpeg', 0.85)
    } catch {
      offerGallery('Capture failed. Choose a photo instead.')
    }
  }

  async function sample() {
    const id = clear()
    try {
      const response = await fetch('/images/bread.png')
      if (!response.ok) throw Error()
      await inspect(await response.blob(), id, true)
    } catch {
      if (id === generation.current) setNotice('Sample unavailable. Try again.')
    }
  }

  return <div>
    <div className="ai-actions">
      {mode === 'sample' ? <button onClick={sample}>Preview bread sample</button> : <>
        <button onClick={listening ? clear : listen}><Mic size={18} />{listening ? 'Stop listening' : 'Speak'}</button>
        <button aria-haspopup={camera ? undefined : 'dialog'} onClick={camera ? clear : () => sheet.current.showModal()}>
          <Camera size={18} />{camera ? 'Close camera' : 'Camera'}
        </button>
        <dialog ref={sheet} className="ai-sheet" aria-labelledby="photo-heading">
          <h2 id="photo-heading">Add a photo</h2>
          <button onClick={() => { sheet.current.close(); openCamera() }}><Camera />Take a photo</button>
          <button onClick={() => { sheet.current.close(); upload.current.click() }}><Images />Choose from gallery</button>
          <button onClick={() => { sheet.current.close(); sample() }}><Images />Use sample image (bread)</button>
          <button onClick={() => sheet.current.close()}>Cancel</button>
        </dialog>
        <input hidden ref={upload} type="file" aria-label="Upload photo" accept="image/png,image/jpeg,image/webp"
          onChange={e => {
            const file = e.target.files[0]
            e.target.value = ''
            if (file) inspect(file, clear())
          }} />
      </>}
    </div>
    <p role="status">{listening ? 'Listening…' : notice}</p>
    {voiceIssue && <button onClick={listen}>Retry voice</button>}
    {galleryFallback && <button onClick={() => upload.current.click()}>Choose from gallery</button>}
    <video ref={video} hidden={!camera} muted playsInline className="max-h-64 w-full" />
    {camera && <button onClick={capture}>Capture photo</button>}
    {preview && <>
      {preview.sampleImage && <p>Sample image · Bread. Send to request identification.</p>}
      <img src={preview.url} alt="Photo to submit" className="mx-auto my-3 max-h-48 rounded-xl" />
      <p>Blurry? Retake in better light. Include only groceries.</p>
      <div className="ai-actions">
        <button className="btn-ai" onClick={() => onImage(preview.file, preview.sampleImage)}>Send photo</button>
        {mode === 'live' && <button onClick={openCamera}>Retake</button>}
        <button onClick={clear}>Discard</button>
      </div>
    </>}
  </div>
}
