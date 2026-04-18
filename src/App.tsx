import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthPage } from "./pages/AuthPage"
import { Dashboard } from "./pages/Dashboard"
import { NearbyDustbins } from "./pages/NearbyDustbins"
import { NavigationMap } from "./pages/NavigationMap"
import { CompletionPage } from "./pages/CompletionPage"
import { ReportIssue } from "./pages/ReportIssue"
import { ReportSuccess } from "./pages/ReportSuccess"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/nearby/:type" element={<NearbyDustbins />} />
        <Route path="/map/:id" element={<NavigationMap />} />
        <Route path="/success" element={<CompletionPage />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/report-success" element={<ReportSuccess />} />
        
        {/* Default redirect to Auth */}
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
