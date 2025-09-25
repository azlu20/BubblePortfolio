import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Github, Linkedin } from "lucide-react"

const topics = [
  { id: 1, word: "React", desc: "I build fast UIs with React and hooks." },
  { id: 2, word: "Python", desc: "Strong experience with Python for data and web apps." },
  { id: 3, word: "AI", desc: "I create AI-powered apps and automations." },
  { id: 4, word: "Design", desc: "Passionate about UI/UX and clean design." },
  { id: 5, word: "Cloud", desc: "Deployed apps with AWS and Docker." },
]

function App() {
  const [activeTopic, setActiveTopic] = useState(null)
  const [bubbles, setBubbles] = useState([])
  const [paused, setPaused] = useState(false)
  const [poppingBubbleId, setPoppingBubbleId] = useState(null)
  const [pendingTopic, setPendingTopic] = useState(null)
  const [particles, setParticles] = useState([])
  const bubbleYRefs = useRef({}) // Track y position for each bubble

  // Spawn bubbles continuously (unless paused or overlay open)
  useEffect(() => {
    if (paused || activeTopic) return

    let isFirst = true
    const interval = setInterval(() => {
      setBubbles((prev) => {
        if (prev.length > 12) return prev
        const randomTopic = topics[Math.floor(Math.random() * topics.length)]
        const size = 80 + Math.random() * 100
        const initialY = window.innerHeight + size
        const buffer = 200
        const targetY = -(window.innerHeight + buffer)
        // First bubble: fast, rest: slow
        const duration = prev.length === 0 ? 2 : 13 + Math.random() * 6
        return [
          ...prev,
          {
            id: Date.now(),
            topic: randomTopic,
            size,
            left: Math.random() * (window.innerWidth - 120),
            duration,
            initialY,
            targetY,
          },
        ]
      })
    }, 1200)

    // Immediately spawn the first bubble
    setBubbles((prev) => {
      if (prev.length > 0) return prev
      const randomTopic = topics[Math.floor(Math.random() * topics.length)]
      const size = 80 + Math.random() * 100
      const initialY = window.innerHeight + size
      const buffer = 200
      const targetY = -(window.innerHeight + buffer)
      return [
        {
          id: Date.now(),
          topic: randomTopic,
          size,
          left: Math.random() * (window.innerWidth - 120),
          duration: 2,
          initialY,
          targetY,
        },
      ]
    })

    return () => clearInterval(interval)
  }, [paused, activeTopic])

  // Remove bubbles that float off-screen
  const handleAnimationComplete = (id, y) => {
    // Track y position for pause
    if (typeof y === 'number') {
      bubbleYRefs.current[id] = y
    }
    if (!paused && !activeTopic) {
      setBubbles((prev) => prev.filter((b) => b.id !== id))
    }
  }
const handleBubbleClick = (bubble, e) => {
  setPaused(true) // pause everything
  setActiveTopic(bubble.topic) // Open overlay immediately
  // Instantly remove the bubble from the array
  setBubbles((prev) => prev.filter((b) => b.id !== bubble.id))

  // Get actual DOM position at click, relative to container
  const containerRect = e.currentTarget.offsetParent.getBoundingClientRect()
  const rect = e.currentTarget.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2 - containerRect.left
  const centerY = rect.top + rect.height / 2 - containerRect.top

  // Splash particles in an upward arc (like a bubble pop)
  const numParticles = 10 + Math.floor(Math.random() * 3)
  const arcStart = -Math.PI / 1.2 // ~-75 degrees
  const arcEnd = Math.PI / 1.2    // ~+75 degrees
  const newParticles = Array.from({ length: numParticles }).map((_, i) => {
    // Evenly distribute angles in the arc, with some randomness
    const t = i / (numParticles - 1)
    const angle = arcStart + (arcEnd - arcStart) * t + (Math.random() - 0.5) * 0.2
    const speed = 70 + Math.random() * 40
    return {
      id: `${bubble.id}-p${i}`,
      x: centerX,
      y: centerY,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed * 0.7, // upward bias
  color: `rgba(200, 200, 220, ${0.25 + Math.random() * 0.18})`,
      size: 8 + Math.random() * 6,
    }
  })
  setParticles((prev) => [...prev, ...newParticles])
}

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 animate-gradient">
      {/* Center Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center space-y-4 pointer-events-none">
        <img
          src="https://via.placeholder.com/150"
          alt="Profile"
          className="w-32 h-32 rounded-full border-4 border-white shadow-lg pointer-events-auto"
        />
        <h1 className="text-4xl font-bold text-white">My Bubble Portfolio</h1>
        <p className="max-w-md text-white/80">
          Welcome! Click a bubble to learn more about my skills and experience.
        </p>
        <div className="flex space-x-6 mt-4 pointer-events-auto">
          <a href="https://github.com/" target="_blank" rel="noreferrer">
            <Github className="w-8 h-8 text-white hover:text-gray-200 transition" />
          </a>
          <a href="https://linkedin.com/" target="_blank" rel="noreferrer">
            <Linkedin className="w-8 h-8 text-white hover:text-gray-200 transition" />
          </a>
        </div>
      </div>

      {/* Floating Bubbles */}
      <AnimatePresence
        onExitComplete={() => {
          // Only open overlay if a bubble was popped
          if (poppingBubbleId && pendingTopic) {
            setPoppingBubbleId(null)
            setActiveTopic(pendingTopic)
            setPendingTopic(null)
          }
        }}
      >
        {bubbles.map((bubble) => {
          const freezeY = paused && bubbleYRefs.current[bubble.id] !== undefined
            ? bubbleYRefs.current[bubble.id]
            : undefined
          return (
            <motion.div
              key={bubble.id}
              className="absolute flex items-center justify-center font-bold text-sm text-white cursor-pointer rounded-full"
              style={{
                width: bubble.size,
                height: bubble.size,
                left: bubble.left,
                background:
                  "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(255,255,255,0.05))",
                border: "2px solid rgba(255,255,255,0.5)",
                boxShadow:
                  "inset -5px -5px 15px rgba(255,255,255,0.5), inset 5px 5px 15px rgba(0,0,0,0.1)",
                backdropFilter: "blur(6px)",
              }}
              initial={{ y: bubble.initialY, opacity: 1, scale: 1 }}
              animate={
                freezeY !== undefined
                  ? { y: freezeY }
                  : {
                      y: bubble.targetY,
                      x: [0, 15, -15, 10, -10, 0],
                    }
              }
              transition={{
                y: { duration: bubble.duration, ease: "linear" },
                x: {
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
                scale: { duration: 0.5 },
                opacity: { duration: 0.5 },
              }}
              onUpdate={(latest) => {
                if (!paused && typeof latest.y === 'number') {
                  bubbleYRefs.current[bubble.id] = latest.y
                }
              }}
              onAnimationComplete={(def, anim) => {
                if (anim === 'y') handleAnimationComplete(bubble.id, bubbleYRefs.current[bubble.id])
              }}
              onClick={(e) => {
                if (!paused) handleBubbleClick(bubble, e)
              }}
            >
              {bubble.topic.word}
            </motion.div>
          )
        })}
      {/* Water-like particles */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: p.color,
              filter: "blur(1px)",
              zIndex: 50,
            }}
            initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            animate={{
              opacity: [1, 0.8, 0],
              x: p.dx,
              y: p.dy + 60, // splash up/out, then fall
              scale: [1, 1.2, 0.7],
            }}
            transition={{ duration: 0.85 + Math.random() * 0.2, ease: "easeIn" }}
            exit={{ opacity: 0 }}
            onAnimationComplete={() => {
              setParticles((prev) => prev.filter((pt) => pt.id !== p.id))
            }}
          />
        ))}
      </AnimatePresence>
      </AnimatePresence>

      {/* Modal Overlay */}
      <AnimatePresence>
        {activeTopic && (
          <motion.div
            className="absolute inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-xl shadow-xl max-w-md w-full p-6 text-center relative"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <h2 className="text-2xl font-bold mb-4">{activeTopic.word}</h2>
              <p className="text-gray-700 mb-6">{activeTopic.desc}</p>
              <button
                className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition"
                onClick={() => {
                  setActiveTopic(null)
                  setPaused(false) // always resume bubbles
                }}
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
