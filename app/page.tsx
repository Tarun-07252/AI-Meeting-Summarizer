import { MeetingUpload } from "@/components/meeting-upload"
import { MeetingsDashboard } from "@/components/meetings-dashboard"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Meeting Summarizer</h1>
          <p className="text-lg text-gray-600">
            Upload or record meetings to get AI-powered summaries and action items
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <MeetingUpload />
          </div>
          <div className="lg:col-span-2">
            <MeetingsDashboard />
          </div>
        </div>
      </div>
    </div>
  )
}
