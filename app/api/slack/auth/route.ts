import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")

  if (!code) {
    // Redirect to Slack OAuth
    const slackAuthUrl = new URL("https://slack.com/oauth/v2/authorize")
    slackAuthUrl.searchParams.set("client_id", process.env.SLACK_CLIENT_ID || "")
    slackAuthUrl.searchParams.set(
      "redirect_uri",
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/slack/auth`,
    )
    slackAuthUrl.searchParams.set("scope", "chat:write,channels:read,groups:read")
    slackAuthUrl.searchParams.set("user_scope", "")

    return NextResponse.redirect(slackAuthUrl.toString())
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch("https://slack.com/api/oauth.v2.access", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.SLACK_CLIENT_ID || "",
        client_secret: process.env.SLACK_CLIENT_SECRET || "",
        code,
        redirect_uri: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/slack/auth`,
      }),
    })

    const tokens = await tokenResponse.json()

    if (!tokens.ok) {
      throw new Error("Failed to exchange code for tokens")
    }

    // In a real app, store tokens securely (database, encrypted cookies, etc.)
    // For demo purposes, we'll return success
    return NextResponse.redirect("/?slack_connected=true")
  } catch (error) {
    console.error("Slack auth error:", error)
    return NextResponse.redirect("/?slack_error=true")
  }
}
