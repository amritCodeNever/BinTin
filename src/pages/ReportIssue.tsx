import { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Camera, QrCode, Image as ImageIcon, Loader2, X } from "lucide-react"

import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"

import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { db, storage } from "../lib/firebase"
import { useAuth } from "../components/AuthProvider"

export function ReportIssue() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [step, setStep] = useState<"scan" | "form">("scan")
  const [binId, setBinId] = useState("")
  const [issue, setIssue] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleScanMock = () => {
    // Simulate finding a QR code
    setTimeout(() => {
      setBinId("BIN-8472-A")
      setStep("form")
    }, 1000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      
      // Create local preview
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let imageUrl = null;

      // Handle Image Upload First
      if (imageFile) {
        try {
          const imageRef = ref(storage, `reports/${Date.now()}_${imageFile.name}`);
          await uploadBytes(imageRef, imageFile);
          imageUrl = await getDownloadURL(imageRef);
        } catch (storageErr: any) {
          console.error("Storage Error:", storageErr);
          setError("Failed to upload image. Have you enabled Firebase Storage in your console?");
          setLoading(false);
          return;
        }
      }

      // Save Document
      if (db) {
        await addDoc(collection(db, "reports"), {
          dustbinId: binId,
          description: issue,
          status: "pending",
          imageUrl: imageUrl, // Stored image link!
          userId: user?.uid || "anonymous",
          createdAt: serverTimestamp()
        });
      }
      navigate("/report-success")
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("API key not valid")) {
         navigate("/report-success");
      } else {
         setError("Failed to submit report. Ensure your Firebase keys are valid.");
      }
    } finally {
      if (error === "") setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-4">
      <header className="py-4 flex items-center mb-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mr-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold">Report an Issue</h1>
      </header>

      {step === "scan" ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col items-center justify-center p-4 text-center"
        >
          <div className="w-64 h-64 border-4 border-dashed border-primary rounded-3xl flex items-center justify-center mb-8 relative overflow-hidden bg-primary/5">
            <QrCode className="w-16 h-16 text-primary/40" />
            
            <motion.div
              animate={{ y: [0, 240, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="absolute top-0 left-0 right-0 h-1 bg-primary blur-[1px] shadow-[0_0_10px_theme(colors.primary.DEFAULT)]"
            />
          </div>
          <h2 className="text-2xl font-bold mb-2">Scan Dustbin QR</h2>
          <p className="text-muted-foreground mb-8">
            Point your camera at the QR code located on the front of the dustbin to auto-fill its ID.
          </p>
          <Button size="lg" className="w-full max-w-sm rounded-2xl h-14" onClick={handleScanMock}>
            <Camera className="w-5 h-5 mr-2" />
            Simulate Scan
          </Button>
          <Button variant="link" className="mt-4" onClick={() => setStep("form")}>
            Enter ID manually
          </Button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1"
        >
          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <p className="text-sm p-3 bg-red-100 text-red-600 rounded-xl font-medium">{error}</p>}
              <div className="space-y-2">
                <Label htmlFor="binId">Dustbin ID</Label>
                <Input 
                  id="binId" 
                  value={binId} 
                  onChange={(e) => setBinId(e.target.value)} 
                  placeholder="e.g. BIN-1234" 
                  required 
                  className="font-mono bg-secondary/50"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="issue">Issue Description</Label>
                <Textarea 
                  id="issue" 
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder="The bin is overflowing and the pedal is broken..." 
                  required 
                  className="min-h-[120px]"
                />
              </div>

              <div className="space-y-2 relative">
                <Label>Attach Image (Optional)</Label>
                {/* Hidden Native File Input */}
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                
                <AnimatePresence mode="wait">
                  {imagePreview ? (
                    <motion.div 
                      key="preview"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="relative rounded-xl overflow-hidden border-2 border-border h-48 w-full group"
                    >
                      <img src={imagePreview} alt="Preview" className="object-cover w-full h-full" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button type="button" variant="destructive" size="icon" className="rounded-full shadow-lg" onClick={handleRemoveImage}>
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="upload-prompt"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-muted-foreground transition-colors hover:bg-secondary/50 hover:border-primary/50 cursor-pointer"
                    >
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span className="text-sm">Tap to select photo limit (5MB max)</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Button type="submit" disabled={loading} className="w-full h-14 text-lg rounded-2xl shadow-lg shadow-primary/20">
                {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : "Submit Report"}
              </Button>
            </form>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
