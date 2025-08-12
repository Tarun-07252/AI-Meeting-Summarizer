import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")

  if (!code) {
    // Redirect to Google OAuth
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
    googleAuthUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID || "")
    googleAuthUrl.searchParams.set(
      "redirect_uri",
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/calendar/auth`,
    )
    googleAuthUrl.searchParams.set("response_type", "code")
    googleAuthUrl.searchParams.set("scope", "https://www.googleapis.com/auth/calendar")
    googleAuthUrl.searchParams.set("access_type", "offline")

    return NextResponse.redirect(googleAuthUrl.toString())
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        code,
        grant_type: "authorization_code",
        redirect_uri: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/calendar/auth`,
      }),
    })

    const tokens = await tokenResponse.json()

    if (!tokenResponse.ok) {
      throw new Error("Failed to exchange code for tokens")
    }

    // In a real app, store tokens securely (database, encrypted cookies, etc.)
    // For demo purposes, we'll return success
    return NextResponse.redirect("/?calendar_connected=true")
  } catch (error) {
    console.error("Calendar auth error:", error)
    return NextResponse.redirect("/?calendar_error=true")
  }
}
