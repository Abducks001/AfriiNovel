import { NextResponse } from "next/server";
import { z } from "zod";

const novelSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  published: z.boolean().optional(),
});

export async function POST(request: Request) {
  const data = await request.json();
  const result = novelSchema.safeParse(data);

  if (!result.success) {
    return NextResponse.json({ error: "Invalid novel payload." }, { status: 400 });
  }

  return NextResponse.json({ message: "Novel received.", novel: result.data });
}
