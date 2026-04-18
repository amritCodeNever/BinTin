import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { PartyPopper } from "lucide-react"

export function CompletionPage() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/dashboard")
    }, 4000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-4 text-primary-foreground relative overflow-hidden">
      {/* Celebration bursts */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ duration: 0.5, type: "spring" }}
        className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6"
      >
        <PartyPopper className="w-12 h-12 text-white" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-4xl font-extrabold text-center mb-4"
      >
        🎉 Great job, Captain!
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-xl text-center text-primary-foreground/80 max-w-sm"
      >
        You helped keep the environment clean. Mother Earth thanks you.
      </motion.p>

      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ delay: 0.5, duration: 3.5, ease: "linear" }}
        className="absolute bottom-0 left-0 h-2 bg-white/30"
      />
    </div>
  )
}
