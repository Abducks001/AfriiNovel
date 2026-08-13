import { NextResponse } from "next/server";
import { z } from "zod";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  const body = await request.json();
  const result = signInSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const { email } = result.data;

  return NextResponse.json({ message: `Sign-in request received for ${email}.` });
}
