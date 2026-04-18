import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet"
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

import { Button } from "../components/ui/button"
import { MOCK_BINS, ABV_IIITM_COORDS } from "../lib/mockData"
import { doc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../components/AuthProvider"

// Fix leaflet default icons without require() or @types/node
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customUserIcon = new L.DivIcon({
  html: `<div class="w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>`,
  className: "user-icon",
  iconSize: [20, 20],
  iconAnchor: [10, 10]
})

const customBinIcon = new L.DivIcon({
  html: `<div class="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white shadow-lg"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg></div>`,
  className: "bin-icon",
  iconSize: [32, 32],
  iconAnchor: [16, 32]
})

// Helper component to center map logically
function MapRefocuser({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export function NavigationMap() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()
  
  const [binData, setBinData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    async function fetchBin() {
      if (!id) return;
      try {
        const binRef = doc(db, "dustbins", id);
        const binSnap = await getDoc(binRef);
        
        if (binSnap.exists()) {
          setBinData({ id: binSnap.id, ...binSnap.data() });
        } else {
          // Check fallback mock data!
          const mockBin = MOCK_BINS.find(b => b.id === id);
          if (mockBin) setBinData(mockBin);
        }
      } catch (err) {
         // Firehose missing fallback execution
         const mockBin = MOCK_BINS.find(b => b.id === id);
         if (mockBin) setBinData(mockBin);
      } finally {
        setLoading(false);
      }
    }
    fetchBin();
  }, [id]);

  const handleComplete = async () => {
    setCompleting(true);
    try {
      if (db && user) {
        await addDoc(collection(db, "dumps"), {
          userId: user.uid,
          dustbinId: id || "unknown",
          createdAt: serverTimestamp()
        })
      }
    } catch (e) {
      console.error("Failed to log dump stats", e)
    } finally {
      setCompleting(false);
      navigate("/success")
    }
  }

  if (loading) {
     return <div className="h-screen w-full flex items-center justify-center bg-background"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
  }

  // Set user loc to the center of campus. Alternatively, you could use navigator.geolocation
  const userLoc: [number, number] = ABV_IIITM_COORDS;
  // Use specific bin location if available, otherwise just offset default for demo
  const binLoc: [number, number] = binData?.latitude ? [binData.latitude, binData.longitude] : [userLoc[0] + 0.002, userLoc[1] + 0.002];

  // Map bound mid-point to center the map cleanly around both user and bin
  const midPoint: [number, number] = [
    (userLoc[0] + binLoc[0]) / 2,
    (userLoc[1] + binLoc[1]) / 2
  ]

  return (
    <div className="h-screen w-full relative bg-muted flex flex-col">
      {/* Back button over map */}
      <div className="absolute top-4 left-4 z-[1000]">
        <Button variant="secondary" size="icon" className="rounded-full shadow-lg h-12 w-12 bg-background/90 backdrop-blur-sm border-border" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 w-full relative z-0">
        <MapContainer center={midPoint} zoom={16} zoomControl={false} className="w-full h-full">
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">Carto</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          <MapRefocuser center={midPoint} />
          
          <Marker position={userLoc} icon={customUserIcon}>
            <Popup>You are here</Popup>
          </Marker>
          <Marker position={binLoc} icon={customBinIcon}>
            <Popup>{binData?.name || "Destination Bin"}</Popup>
          </Marker>
          <Polyline 
            positions={[userLoc, binLoc]} 
            color="#3b82f6" 
            weight={5} 
            opacity={0.8}
            dashArray="10"
          />
        </MapContainer>
      </div>

      {/* Floating Bottom Card - Uber Style */}
      <motion.div
        initial={{ y: 200 }}
        animate={{ y: 0 }}
        className="absolute bottom-0 left-0 right-0 z-[1000] p-4 pb-8 bg-background rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border-t border-border"
      >
        <div className="w-12 h-1.5 bg-muted-foreground/20 rounded-full mx-auto mb-6" />
        
        <div className="flex justify-between items-center mb-6 px-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">{binData?.distance || 150}m</h1>
            <p className="text-muted-foreground font-medium">approx. {Math.max(1, Math.floor((binData?.distance || 150) / 80))} mins walking</p>
          </div>
          <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl font-bold">
            {binData?.fillLevel || 30}% Full
          </div>
        </div>

        <Button 
          disabled={completing}
          className="w-full h-14 text-lg rounded-2xl shadow-lg shadow-primary/20"
          onClick={handleComplete}
        >
          {completing ? <Loader2 className="w-6 h-6 mr-2 animate-spin" /> : <CheckCircle2 className="w-6 h-6 mr-2" />}
          {completing ? "Logging..." : "Mark as Completed"}
        </Button>
      </motion.div>
    </div>
  )
}
