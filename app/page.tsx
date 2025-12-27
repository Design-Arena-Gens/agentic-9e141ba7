'use client'

import { useState } from 'react'
import styles from './page.module.css'

interface Video {
  id: string
  prompt: string
  status: 'generating' | 'completed' | 'failed'
  url?: string
  timestamp: string
}

export default function Home() {
  const [apiKey, setApiKey] = useState('')
  const [prompt, setPrompt] = useState('')
  const [schedule, setSchedule] = useState('manual')
  const [videos, setVideos] = useState<Video[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [autoMode, setAutoMode] = useState(false)

  const generateVideo = async (customPrompt?: string) => {
    const videoPrompt = customPrompt || prompt
    if (!videoPrompt.trim()) return

    const videoId = Date.now().toString()
    const newVideo: Video = {
      id: videoId,
      prompt: videoPrompt,
      status: 'generating',
      timestamp: new Date().toLocaleString()
    }

    setVideos(prev => [newVideo, ...prev])
    setIsGenerating(true)

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: videoPrompt, apiKey })
      })

      const data = await response.json()

      setVideos(prev =>
        prev.map(v =>
          v.id === videoId
            ? { ...v, status: data.success ? 'completed' : 'failed', url: data.url }
            : v
        )
      )
    } catch (error) {
      setVideos(prev =>
        prev.map(v =>
          v.id === videoId
            ? { ...v, status: 'failed' }
            : v
        )
      )
    }

    setIsGenerating(false)
    if (!customPrompt) setPrompt('')
  }

  const handleAutoGenerate = () => {
    setAutoMode(!autoMode)
    if (!autoMode) {
      const prompts = [
        'A cinematic drone shot flying over a futuristic city at sunset',
        'Close-up of ocean waves crashing on a beach in slow motion',
        'Time-lapse of a blooming flower garden with butterflies',
        'An astronaut floating in space with Earth in the background',
        'A cozy coffee shop scene with rain on the window'
      ]

      let index = 0
      const interval = setInterval(() => {
        if (index < prompts.length) {
          generateVideo(prompts[index])
          index++
        } else {
          clearInterval(interval)
          setAutoMode(false)
        }
      }, 3000)

      return () => clearInterval(interval)
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>🎬 Sora Channel Automation</h1>
        <p className={styles.subtitle}>Automate video generation for your channel</p>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Configuration</h2>
          <div className={styles.inputGroup}>
            <label>OpenAI API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className={styles.input}
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Schedule Mode</label>
            <select
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className={styles.select}
            >
              <option value="manual">Manual</option>
              <option value="hourly">Every Hour</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Generate Video</h2>
          <div className={styles.inputGroup}>
            <label>Video Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to generate..."
              className={styles.textarea}
              rows={4}
            />
          </div>

          <div className={styles.buttonGroup}>
            <button
              onClick={() => generateVideo()}
              disabled={isGenerating || !prompt.trim()}
              className={styles.button}
            >
              {isGenerating ? 'Generating...' : 'Generate Video'}
            </button>
            <button
              onClick={handleAutoGenerate}
              className={`${styles.button} ${styles.buttonSecondary}`}
            >
              {autoMode ? 'Stop Auto Mode' : 'Auto Generate (Demo)'}
            </button>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Generated Videos ({videos.length})</h2>
          <div className={styles.videoList}>
            {videos.length === 0 ? (
              <p className={styles.emptyState}>No videos generated yet. Create your first video above!</p>
            ) : (
              videos.map(video => (
                <div key={video.id} className={styles.videoItem}>
                  <div className={styles.videoHeader}>
                    <span className={`${styles.status} ${styles[video.status]}`}>
                      {video.status === 'generating' && '⏳ Generating...'}
                      {video.status === 'completed' && '✅ Completed'}
                      {video.status === 'failed' && '❌ Failed'}
                    </span>
                    <span className={styles.timestamp}>{video.timestamp}</span>
                  </div>
                  <p className={styles.videoPrompt}>{video.prompt}</p>
                  {video.url && (
                    <a href={video.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      View Video →
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>🤖</div>
            <h3>Automated Generation</h3>
            <p>Schedule video generation on autopilot</p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>📊</div>
            <h3>Track Progress</h3>
            <p>Monitor all your video generations</p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>⚡</div>
            <h3>Fast & Efficient</h3>
            <p>Powered by OpenAI Sora API</p>
          </div>
        </div>
      </div>
    </main>
  )
}
