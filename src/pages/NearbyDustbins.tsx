import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, MapPin, Navigation, SlidersHorizontal, Loader2 } from "lucide-react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "../lib/firebase"
import { MOCK_BINS } from "../lib/mockData"

import { Button } from "../components/ui/button"
import { Progress } from "../components/ui/progress"

export function NearbyDustbins() {
  const navigate = useNavigate()
  const { type } = useParams()
  const [filter, setFilter] = useState<"nearest" | "least-full">("nearest")
  const [bins, setBins] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchBins() {
      try {
        const q = query(collection(db, "dustbins"), where("type", "==", type || "general"));
        const querySnapshot = await getDocs(q);
        const fetchedBins = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        if (fetchedBins.length === 0) {
           // Fallback if empty, normally wouldn't do this in production
           setBins(MOCK_BINS.filter(b => b.type === (type || 'general')));
        } else {
           setBins(fetchedBins);
        }
      } catch (err: any) {
        console.error("Firestore error, falling back to mock:", err);
        // Fallback gracefully if API keys are missing
        setBins(MOCK_BINS.filter(b => b.type === (type || 'general') || b.type === 'general'));
      } finally {
        setLoading(false);
      }
    }
    fetchBins();
  }, [type]);

  const sortedBins = [...bins].sort((a, b) => {
    if (filter === "nearest") return a.distance - b.distance
    return a.fillLevel - b.fillLevel
  })

  // Theme colors based on param
  const typeStr = type || "general"
  const isOrganic = typeStr.includes("organic")
  const colorClass = isOrganic ? "bg-green-500" : typeStr.includes("recyclable") ? "bg-blue-500" : "bg-primary"

  const getFillColor = (level: number) => {
    if (level < 50) return "bg-green-500"
    if (level < 80) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold capitalize">{type} Bins</h1>
        </div>
        <Button variant="outline" size="icon" className="rounded-full">
          <SlidersHorizontal className="w-4 h-4" />
        </Button>
      </header>

      {/* Tabs */}
      <div className="p-4 flex gap-2">
        <Button
          variant={filter === "nearest" ? "default" : "secondary"}
          onClick={() => setFilter("nearest")}
          className="flex-1 rounded-xl"
        >
          Nearest
        </Button>
        <Button
          variant={filter === "least-full" ? "default" : "secondary"}
          onClick={() => setFilter("least-full")}
          className="flex-1 rounded-xl"
        >
          Least Full
        </Button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 pb-20 space-y-4">
        {loading ? (
          <div className="h-64 flex items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-primary opacity-50" />
          </div>
        ) : sortedBins.map((bin, i) => (
          <motion.div
            key={bin.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-2xl p-5 shadow-sm active:scale-95 transition-transform"
            onClick={() => navigate(`/map/${bin.id}`)}
            role="button"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start">
                <div className={`mt-1 w-8 h-8 rounded-full ${colorClass} flex items-center justify-center text-white mr-3 shrink-0`}>
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg leading-tight mb-1">{bin.name}</h3>
                  <p className="text-sm text-muted-foreground">{bin.distance}m away</p>
                </div>
              </div>
              <Button size="icon" variant="secondary" className="rounded-full shrink-0">
                <Navigation className="w-4 h-4 text-primary" />
              </Button>
            </div>
            
            <div>
              <div className="flex justify-between text-xs font-medium mb-2">
                <span>Fill Status</span>
                <span>{bin.fillLevel}%</span>
              </div>
              <Progress value={bin.fillLevel} indicatorClassName={getFillColor(bin.fillLevel)} />
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Decorative Map Gradient Bottom */}
      <div className="fixed bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  )
}
