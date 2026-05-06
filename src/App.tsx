import { useState, useRef, useEffect } from 'react'
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'
import { motion, AnimatePresence } from 'framer-motion'
import { FileVideo, FileAudio, Upload, Download, Loader2, X, Music, CheckCircle2 } from 'lucide-react'

function App() {
  const [loaded, setLoaded] = useState(false)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<'idle' | 'loading' | 'converting' | 'done' | 'error'>('idle')
  const [mp3Url, setMp3Url] = useState<string | null>(null)
  const ffmpegRef = useRef(new FFmpeg())
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    try {
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm'
      const ffmpeg = ffmpegRef.current
      ffmpeg.on('log', ({ message }) => {
        console.log(message)
      })
      ffmpeg.on('progress', ({ progress }) => {
        setProgress(Math.round(progress * 100))
      })
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      })
      setLoaded(true)
    } catch (err) {
      console.error('Failed to load ffmpeg', err)
      setStatus('error')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setVideoFile(file)
      setMp3Url(null)
      setProgress(0)
      setStatus('idle')
    }
  }

  const convert = async () => {
    if (!videoFile) return

    setStatus('converting')
    const ffmpeg = ffmpegRef.current
    const inputName = 'input.mp4'
    const outputName = 'output.mp3'

    await ffmpeg.writeFile(inputName, await fetchFile(videoFile))
    
    // 轉換命令：提取音訊並轉為 mp3
    await ffmpeg.exec(['-i', inputName, '-vn', '-ab', '192k', '-ar', '44100', '-y', outputName])

    const data = await ffmpeg.readFile(outputName)
    const url = URL.createObjectURL(new Blob([(data as Uint8Array).buffer], { type: 'audio/mp3' }))
    
    setMp3Url(url)
    setStatus('done')
  }

  const reset = () => {
    setVideoFile(null)
    setMp3Url(null)
    setProgress(0)
    setStatus('idle')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="app-container">
      <div className="bg-glow-1"></div>
      <div className="bg-glow-2"></div>

      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>MP4 ➜ MP3</h1>
        <p className="subtitle">極速、私密、高品質。完全在您的瀏覽器中完成轉換，無需上傳任何資料。</p>
      </motion.header>

      <motion.main
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="converter-card"
      >
        {!loaded ? (
          <div className="loading-state" style={{ textAlign: 'center', padding: '2rem' }}>
            <Loader2 className="icon-glow animate-spin" size={48} style={{ margin: '0 auto 1rem' }} />
            <p>正在初始化強力轉換引擎...</p>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              {!videoFile ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="drop-zone"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="icon-glow" size={48} />
                  <div>
                    <p style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>點擊或拖放 MP4 檔案</p>
                    <p style={{ color: '#64748b' }}>支援所有標準 MP4 格式</p>
                  </div>
                  <input 
                    type="file" 
                    accept="video/mp4" 
                    hidden 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="file-info">
                    <FileVideo className="icon-glow" size={24} />
                    <span className="file-name">{videoFile.name}</span>
                    <button onClick={reset} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                      <X size={20} />
                    </button>
                  </div>

                  {status === 'converting' && (
                    <div style={{ margin: '2rem 0' }}>
                      <div className="progress-container">
                        <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span className="status-text">正在提取音訊靈魂...</span>
                        <span className="status-text">{progress}%</span>
                      </div>
                    </div>
                  )}

                  {status === 'done' && mp3Url && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ textAlign: 'center', margin: '2rem 0', padding: '1.5rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '16px', border: '1px solid rgba(34, 197, 94, 0.2)' }}
                    >
                      <CheckCircle2 size={40} color="#22c55e" style={{ margin: '0 auto 1rem' }} />
                      <p style={{ fontWeight: 600, marginBottom: '1rem' }}>轉換完成！</p>
                      <a href={mp3Url} download={`${videoFile.name.replace('.mp4', '')}.mp3`} className="btn">
                        <Download size={20} /> 立即下載 MP3
                      </a>
                    </motion.div>
                  )}

                  {status === 'idle' && (
                    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                      <button className="btn" onClick={convert}>
                        <Music size={20} /> 開始轉換
                      </button>
                    </div>
                  )}

                  {status === 'error' && (
                    <p style={{ color: '#ef4444', textAlign: 'center' }}>發生錯誤，請重新整理頁面再試。</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.main>

      <footer style={{ marginTop: '3rem', color: '#475569', fontSize: '0.9rem', textAlign: 'center' }}>
        <p>© 2026 邊緣運算轉換器 • 無伺服器傳輸 • 100% 隱私安全</p>
      </footer>
    </div>
  )
}

export default App
