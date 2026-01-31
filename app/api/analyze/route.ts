import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    // 1. Parse the incoming form data
    const formData = await req.formData();
    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // 2. Convert file to base64 for Gemini
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString("base64");

    // 3. Initialize Gemini Model (Flash is faster/cheaper)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 4. The Magic Prompt
    const prompt = `
      You are a world-class commercial photographer and social media strategist.
      Analyze this product image deeply.
      
      1. VISUALS: Analyze lighting, angle, and product type.
      2. BACKGROUND PROMPT: Write a prompt for an AI Image Generator to create a stunning background.
      3. SOCIAL MEDIA:
         - Caption: Write a short, engaging Instagram caption with emojis.
         - Hashtags: List 5-7 relevant, high-reach hashtags.

      Return JSON only:
      {
        "productName": "string",
        "backgroundPrompt": "string",
        "headline": "string",
        "caption": "string",
        "hashtags": ["#tag1", "#tag2"]
      }
    `;

    // 5. Generate Content
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: file.type,
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();

    // 6. Clean and Parse JSON
    // Sometimes Gemini wraps JSON in markdown blocks (```json ... ```), so we strip them.
    const cleanText = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleanText);

    return NextResponse.json(data);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to analyze image" }, 
      { status: 500 }
    );
  }
}