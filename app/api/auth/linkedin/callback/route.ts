import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  if (error) {
    console.error("LinkedIn OAuth error:", error);
    return NextResponse.redirect(`${baseUrl}/login?error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${baseUrl}/login?error=no_code`);
  }

  try {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    const redirectUri = `${baseUrl}/api/auth/linkedin/callback`;

    // Debug: Log what we're sending (remove in production)
    console.log("LinkedIn Token Exchange Debug:");
    console.log("- Client ID:", clientId ? `${clientId.substring(0, 5)}...` : "MISSING");
    console.log("- Client Secret:", clientSecret ? `${clientSecret.substring(0, 10)}...` : "MISSING");
    console.log("- Redirect URI:", redirectUri);

    if (!clientId || !clientSecret) {
      console.error("Missing LinkedIn credentials in environment variables");
      return NextResponse.redirect(`${baseUrl}/login?error=config_error`);
    }

    // Exchange code for access token
    // Build the body manually to ensure proper encoding
    const body = new URLSearchParams();
    body.append("grant_type", "authorization_code");
    body.append("code", code);
    body.append("redirect_uri", redirectUri);
    body.append("client_id", clientId);
    body.append("client_secret", clientSecret);

    console.log("Request body:", body.toString());
    
    const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body,
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text();
      console.error("Token exchange failed:", errorData);
      return NextResponse.redirect(`${baseUrl}/login?error=token_exchange_failed`);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Fetch user profile from LinkedIn
    const userInfoResponse = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userInfoResponse.ok) {
      const errorData = await userInfoResponse.text();
      console.error("User info fetch failed:", errorData);
      return NextResponse.redirect(`${baseUrl}/login?error=user_info_failed`);
    }

    const userInfo = await userInfoResponse.json();

    // Create or get Firebase user
    const uid = `linkedin_${userInfo.sub}`;
    
    try {
      // Try to get existing user
      await adminAuth.getUser(uid);
    } catch {
      // User doesn't exist, create new one
      await adminAuth.createUser({
        uid,
        email: userInfo.email,
        displayName: userInfo.name,
        photoURL: userInfo.picture,
        emailVerified: userInfo.email_verified || false,
      });
    }

    // Update user info (in case it changed)
    await adminAuth.updateUser(uid, {
      displayName: userInfo.name,
      photoURL: userInfo.picture,
    });

    // Create custom token
    const customToken = await adminAuth.createCustomToken(uid, {
      provider: "linkedin",
      linkedinId: userInfo.sub,
    });

    // Redirect to frontend with token
    return NextResponse.redirect(`${baseUrl}/auth/callback?token=${customToken}`);
  } catch (error) {
    console.error("LinkedIn auth error:", error);
    return NextResponse.redirect(`${baseUrl}/login?error=auth_failed`);
  }
}

