import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Search, AlertTriangle, ShieldCheck, Info } from "lucide-react"

import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../components/AuthProvider"

import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"

const dustbinTypes = [
  { id: "green", name: "Organic", color: "bg-green-500", desc: "Food scraps, leaves, biodegradable waste.", routeParam: "organic" },
  { id: "blue", name: "Recyclable", color: "bg-blue-500", desc: "Paper, plastic, glass, metal.", routeParam: "recyclable" },
  { id: "red", name: "Hazardous", color: "bg-red-500", desc: "Batteries, chemicals, e-waste.", routeParam: "hazardous" },
  { id: "yellow", name: "Medical", color: "bg-yellow-500", desc: "Masks, syringes, bio-medical items.", routeParam: "medical" },
  { id: "grey", name: "General", color: "bg-gray-500", desc: "Non-recyclable wrappers, mixed waste.", routeParam: "general" },
]

export function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selectedType, setSelectedType] = useState(dustbinTypes[0])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [stats, setStats] = useState({ dumps: 0, reports: 0 })

  useEffect(() => {
    async function fetchStats() {
      if (!user || user.uid === "anonymous") return;
      try {
        const reportsQ = query(collection(db, "reports"), where("userId", "==", user.uid));
        const dumpsQ = query(collection(db, "dumps"), where("userId", "==", user.uid));
        
        const [reportsSnap, dumpsSnap] = await Promise.all([
           getDocs(reportsQ).catch(() => ({ size: 0 })), 
           getDocs(dumpsQ).catch(() => ({ size: 0 }))
        ])
        
        setStats({
          reports: reportsSnap.size,
          dumps: dumpsSnap.size
        })
      } catch (err) {
        console.error("Stats fetching error", err)
      }
    }
    fetchStats();
  }, [user]);

  const handleFind = () => {
    navigate(`/nearby/${selectedType.routeParam}`)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden pb-10">
      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 w-full max-w-md z-10"
      >
        <div className="inline-flex items-center justify-center p-3 bg-secondary rounded-full mb-6 text-primary">
          <ShieldCheck className="w-8 h-8 mr-2" />
          <h1 className="text-2xl font-bold">BinTin</h1>
        </div>
        <h2 className="text-4xl font-extrabold tracking-tight mb-4 text-foreground">
          Ready to save the world, Captain 🌍?
        </h2>
      </motion.div>

      {/* STATS SECTION */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-4 mb-8 w-full max-w-md z-10"
      >
        <div className="flex-1 p-5 rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
          <h3 className="text-sm font-medium opacity-90 mb-1">Garbage Dumped</h3>
          <p className="text-4xl font-black">{stats.dumps}</p>
        </div>
        <div className="flex-1 p-5 rounded-3xl bg-secondary text-secondary-foreground border border-border shadow-sm">
          <h3 className="text-sm font-medium opacity-80 mb-1">Reports Made</h3>
          <p className="text-4xl font-black">{stats.reports}</p>
        </div>
      </motion.div>

      <Card className="w-full max-w-md p-6 z-10 relative shadow-xl shadow-black/5">
        <label className="text-sm font-semibold mb-2 block">Waste Category</label>
        
        <div className="relative mb-8">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full flex items-center justify-between bg-secondary/50 border border-border p-4 rounded-xl text-left transition-colors hover:bg-secondary/70 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <div className="flex items-center">
              <span className={`w-4 h-4 rounded-full mr-3 ${selectedType.color}`} />
              <span className="font-semibold text-lg">{selectedType.name} Waste</span>
            </div>
            <Info className="w-5 h-5 text-muted-foreground" />
          </button>
          
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-20"
              >
                {dustbinTypes.map(type => (
                  <button
                    key={type.id}
                    onClick={() => { setSelectedType(type); setDropdownOpen(false); }}
                    className="w-full flex flex-col p-4 text-left hover:bg-accent transition-colors border-b last:border-0 border-border/50"
                  >
                    <div className="flex items-center mb-1">
                      <span className={`w-3 h-3 rounded-full mr-3 ${type.color}`} />
                      <span className="font-medium">{type.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground ml-6">{type.desc}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <Button onClick={handleFind} className="w-full h-14 text-lg rounded-2xl shadow-lg shadow-primary/20">
            <Search className="w-5 h-5 mr-2" />
            Find Dustbin
          </Button>
          
          <Button
            variant="outline"
            onClick={() => navigate("/report")}
            className="w-full h-14 text-lg rounded-2xl"
          >
            <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
            Report Issue
          </Button>
        </div>
      </Card>
    </div>
  )
}
