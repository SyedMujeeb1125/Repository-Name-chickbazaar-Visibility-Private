import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  adminCookieName,
  adminCookieOptions,
  createSignedToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

function safeEqualString(left: string, right: string): boolean {
  const leftHash = crypto.createHash("sha256").update(left).digest();
  const rightHash = crypto.createHash("sha256").update(right).digest();
  return crypto.timingSafeEqual(leftHash, rightHash);
}

export async function POST(request: Request) {
  try {
    const clientKey =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const limit = await checkRateLimit({
      key: clientKey,
      action: "admin_login",
      maxRequests: 10,
      windowMinutes: 15,
    });

    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many login attempts. Please try again later.",
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();

    const email = String(
      formData.get("email") ?? ""
    )
      .trim()
      .toLowerCase();

    const password = String(
      formData.get("password") ?? ""
    );

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Email and password are required.",
        },
        {
          status: 400,
        }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error(
        "[ADMIN_LOGIN] ADMIN_EMAIL or ADMIN_PASSWORD environment variable is not configured."
      );
      return NextResponse.json(
        {
          success: false,
          message: "Admin authentication is not configured.",
        },
        { status: 503 }
      );
    }

    const emailMatches = safeEqualString(email, adminEmail);
    const passwordMatches = safeEqualString(password, adminPassword);

    if (!emailMatches || !passwordMatches) {
      console.error(
        "[ADMIN_LOGIN] Invalid login attempt",
        {
          email,
        }
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid admin credentials.",
        },
        {
          status: 401,
        }
      );
    }

    const cookieStore =
      await cookies();

    cookieStore.set(
      adminCookieName,
      createSignedToken(
        "admin",
        undefined,
        "admin"
      ),
      adminCookieOptions()
    );

    return NextResponse.json({
      success: true,
      message:
        "Admin logged in successfully.",
    });
  } catch (error) {
    console.error(
      "[ADMIN_LOGIN]",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Internal server error.",
      },
      {
        status: 500,
      }
    );
  }
}
