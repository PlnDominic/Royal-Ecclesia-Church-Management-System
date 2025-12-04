export default function ScanLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="w-full text-center py-4">
        <span className="text-lg font-semibold tracking-wide">Kadosh Royal Ecclesia</span>
      </div>
      {children}
    </div>
  )
}

export const dynamic = "force-dynamic"
export const revalidate = 0
