import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-gray-900">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-white" />
        <p className="text-white text-lg">Loading...</p>
      </div>
    </div>
  )
}


