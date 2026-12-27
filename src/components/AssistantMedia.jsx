import { useEffect, useRef, useState } from 'react'
import { Camera, Mic, Images } from 'lucide-react'
import { MicrophoneRecovery, useSpeech } from './VoiceSearch'

function stop(stream) {
  stream?.getTracks().forEach(track => track.stop())
}

export default function AssistantMedia({ mode, onTranscript, onImage, onClear, onDescribe }) {
  const [notice, setNotice] = useState('')
  const [galleryFallback, setGalleryFallback] = useState(false)
  const speech = useSpeech(onTranscript)
  const [camera, setCamera] = useState(false)
  const [preview, setPreview] = useState(null)
  const video = useRef(null)
  const sheet = useRef(null)
  const upload = useRef(null)
  const stream = useRef(null)
  const generation = useRef(0)

  function release() {
    generation.current++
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
    speech.cancel()
    setPreview(null)
    setGalleryFallback(false)
    setNotice('')
    return generation.current
  }

  function listen() {
    if (!preview) clear()
    speech.start()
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
        {speech.listening && <button onClick={speech.stop}><Mic size={18} />Stop listening</button>}
        {!speech.busy && !speech.denied && <button onClick={listen}><Mic size={18} />Speak</button>}
        {speech.busy && <button onClick={speech.cancel}>Cancel voice</button>}
        <button aria-haspopup={camera ? undefined : 'dialog'} onClick={camera ? clear : () => sheet.current.showModal()}>
          <Camera size={18} />{camera ? 'Close camera' : mode === 'catalogue' ? 'Sample photo demo' : 'Camera'}
        </button>
        <dialog ref={sheet} className="ai-sheet" aria-labelledby="photo-heading">
          <h2 id="photo-heading">Add a photo</h2>
          <button onClick={() => { sheet.current.close(); openCamera() }}><Camera />Take a photo</button>
          <button onClick={() => { sheet.current.close(); upload.current.click() }}><Images />Choose from gallery</button>
          <button onClick={() => { sheet.current.close(); sample() }}><Images />Use sample image (bread){mode === 'catalogue' && ' · Simulated preview'}</button>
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
    {speech.denied
      ? <MicrophoneRecovery message={speech.status} onRetry={listen}
          onType={() => { speech.cancel(); onDescribe() }} />
      : <p role="status">{speech.status || notice}</p>}
    {speech.issue && <button onClick={listen}>Retry voice</button>}
    {galleryFallback && <button onClick={() => upload.current.click()}>Choose from gallery</button>}
    <video ref={video} hidden={!camera} muted playsInline className="max-h-64 w-full" />
    {camera && <button onClick={capture}>Capture photo</button>}
    {preview && <>
      {preview.sampleImage && <p>{mode === 'catalogue' ? 'Simulated sample preview · Bread' : 'Sample image · Bread. Send to request identification.'}</p>}
      <img src={preview.url} alt={mode === 'catalogue' ? 'Local photo preview' : 'Photo to submit'} className="mx-auto my-3 max-h-48 rounded-xl" />
      <p>{mode === 'catalogue' ? 'Preview only. Enter the product name and quantity below.' : 'Blurry? Retake in better light. Include only groceries.'}</p>
      <div className="ai-actions">
        {mode === 'catalogue' ? <button className="btn-ai" onClick={onDescribe}>Describe this item instead</button>
          : <button className="btn-ai" onClick={() => onImage(preview.file, preview.sampleImage)}>Send photo</button>}
        {mode !== 'sample' && <button onClick={openCamera}>Retake</button>}
        <button onClick={clear}>Discard</button>
      </div>
    </>}
  </div>
}
