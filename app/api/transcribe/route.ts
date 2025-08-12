import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File
    const meetingTitle = formData.get("title") as string
    const meetingDescription = formData.get("description") as string

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    // Convert File to Buffer for OpenAI API
    const arrayBuffer = await audioFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Create a File-like object for OpenAI
    const file = new File([buffer], audioFile.name, {
      type: audioFile.type,
    })

    // Transcribe using OpenAI Whisper
    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: (() => {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("model", "whisper-1")
        formData.append("response_format", "json")
        return formData
      })(),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error("OpenAI API error:", error)
      return NextResponse.json({ error: "Transcription failed" }, { status: 500 })
    }

    const transcriptionResult = await response.json()

    // Store meeting data (in a real app, this would go to a database)
    const meetingData = {
      id: Date.now().toString(),
      title: meetingTitle,
      description: meetingDescription,
      fileName: audioFile.name,
      fileSize: audioFile.size,
      transcript: transcriptionResult.text,
      createdAt: new Date().toISOString(),
      status: "transcribed",
    }

    return NextResponse.json({
      success: true,
      meeting: meetingData,
      transcript: transcriptionResult.text,
    })
  } catch (error) {
    console.error("Transcription error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
