import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: user.id,
              full_name: user.user_metadata?.full_name || "",
              email: user.email,
              avatar_url: user.user_metadata?.avatar_url || "",
            },
            {
              onConflict: "id",
            },
          )
          .select()
          .single()

        // Don't throw on profile error - user might already exist
      }

      const url = new URL(next, request.url)
      return NextResponse.redirect(url)
    }
  }

  const url = new URL("/auth/error", request.url)
  return NextResponse.redirect(url)
}
