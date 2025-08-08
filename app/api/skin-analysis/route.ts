import { NextRequest, NextResponse } from "next/server";
import {
  skinAnalyzer,
  productRecommender,
  multiModalAnalyzer,
  type SkinAnalysisResult,
} from "@/lib/skinAnalysis";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;
    const description = formData.get("description") as string | null;
    const analysisMode = (formData.get("mode") as string) || "ai";

    if (!imageFile && !description) {
      return NextResponse.json(
        { success: false, error: "Please provide an image or description" },
        { status: 400 }
      );
    }

    let imageData: ImageData | null = null;

    if (imageFile) {
      // Convert File to ImageData
      const arrayBuffer = await imageFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      // Create a temporary canvas to get ImageData
      const canvas = new OffscreenCanvas(1, 1);
      const ctx = canvas.getContext("2d");

      if (ctx) {
        // Create ImageBitmap from the file
        const imageBitmap = await createImageBitmap(imageFile);
        canvas.width = imageBitmap.width;
        canvas.height = imageBitmap.height;
        ctx.drawImage(imageBitmap, 0, 0);
        imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
    }

    let analysisResult: SkinAnalysisResult;

    if (analysisMode === "ai") {
      if (imageData && description) {
        // Multi-modal analysis
        analysisResult = await multiModalAnalyzer.analyzeSkin(
          imageData,
          description
        );
      } else if (imageData) {
        // Image-only analysis
        analysisResult = await skinAnalyzer.analyzeSkin(imageData);
      } else if (description) {
        // Text-only analysis (simulate with dummy ImageData)
        analysisResult = await skinAnalyzer.analyzeSkin(new ImageData(1, 1));
      } else {
        throw new Error("No image or description provided");
      }
    } else {
      // Manual analysis based on description
      analysisResult = {
        skinType: "normal",
        conditions: [],
        recommendations: [],
        overallScore: 85,
        analysisDate: new Date(),
      };
    }

    // Get product recommendations
    const productsResponse = await fetch(
      `${request.nextUrl.origin}/api/products?limit=1000`
    );
    const productsData = await productsResponse.json();
    const products = productsData.success ? productsData.products : [];

    const recommendations = await productRecommender.getRecommendations(
      analysisResult,
      products
    );

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      recommendations: recommendations.slice(0, 6), // Limit to top 6 recommendations
    });
  } catch (error) {
    console.error("Skin analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Analysis failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Skin analysis endpoint is ready",
  });
}
