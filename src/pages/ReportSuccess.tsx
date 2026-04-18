import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Heart } from "lucide-react"

import { Button } from "../components/ui/button"

export function ReportSuccess() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 12, stiffness: 100 }}
        className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6"
      >
        <Heart className="w-12 h-12 text-green-500 fill-green-500" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-3xl font-extrabold mb-4"
      >
        Thanks for contributing to a cleaner campus 💚
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-muted-foreground mb-8 max-w-sm"
      >
        Your report has been received by the maintenance team. We'll take care of it as soon as possible.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-sm"
      >
        <Button 
          onClick={() => navigate("/dashboard")}
          className="w-full h-14 text-lg rounded-2xl"
        >
          Back to Dashboard
        </Button>
      </motion.div>
    </div>
  )
}
