import { NextRequest } from "next/server";
import * as jose from "jose";
import { UserRole } from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export const getTokenFromAuthHeader = (request: NextRequest): string | null => {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.split(" ")[1];
};

export const getTokenFromCookies = (request: NextRequest): string | null => {
  return request.cookies.get("token")?.value || null;
};

export const verifyToken = async (
  token: string
): Promise<JwtPayload | null> => {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);

    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as UserRole,
    };
  } catch (error) {
    console.log("[JWT] Token verification failed:", error);
    return null;
  }
};

export async function authenticateUser(
  request: NextRequest
): Promise<JwtPayload | null> {
  // Try to get token from Authorization header first
  const token = getTokenFromAuthHeader(request);
  if (token) {
    const verified = await verifyToken(token);
    return verified;
  }

  // If no token in header, try to get from cookies
  const cookieToken = getTokenFromCookies(request);
  if (cookieToken) {
    const verified = await verifyToken(cookieToken);
    return verified;
  }
  return null;
}
