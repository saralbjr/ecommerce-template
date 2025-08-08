import { STATIC_SKIN_TAGS } from "./staticTags";

// Types for skin analysis
export interface SkinCondition {
  name: string;
  confidence: number;
  severity: "mild" | "moderate" | "severe";
  description: string;
}

export interface SkinAnalysisResult {
  skinType: "oily" | "dry" | "combination" | "normal" | "sensitive";
  conditions: SkinCondition[];
  recommendations: string[];
  overallScore: number;
  analysisDate: Date;
}

export interface ProductRecommendation {
  productId: string;
  name: string;
  matchScore: number;
  reasoning: string[];
  ingredients: string[];
  category: string;
}

// Deep Learning Simulation for Skin Analysis
export class DeepLearningSkinAnalyzer {
  private model: any;
  private isInitialized = false;

  constructor() {
    this.initializeModel();
  }

  private async initializeModel() {
    // Simulate loading a pre-trained CNN model
    // In real implementation, you'd load TensorFlow.js or ONNX model
    this.model = {
      predict: (imageData: ImageData) => this.simulatePrediction(imageData),
      preprocess: (imageData: ImageData) => this.preprocessImage(imageData),
    };
    this.isInitialized = true;
  }

  private preprocessImage(imageData: ImageData): Float32Array {
    // Simulate image preprocessing
    // In real implementation: resize, normalize, convert to tensor
    const pixels = new Float32Array(imageData.data.length / 4);
    for (let i = 0; i < imageData.data.length; i += 4) {
      // Convert RGB to grayscale and normalize
      const gray =
        (imageData.data[i] * 0.299 +
          imageData.data[i + 1] * 0.587 +
          imageData.data[i + 2] * 0.114) /
        255;
      pixels[i / 4] = gray;
    }
    return pixels;
  }

  private simulatePrediction(imageData: ImageData): SkinCondition[] {
    // Simulate CNN predictions based on image characteristics
    const conditions: SkinCondition[] = [];

    // Analyze image characteristics
    const { texture, color, contrast } =
      this.analyzeImageCharacteristics(imageData);

    // Simulate condition detection based on image features
    if (texture.roughness > 0.7) {
      conditions.push({
        name: "Uneven Skin Tone",
        confidence: Math.min(0.9, texture.roughness),
        severity: texture.roughness > 0.8 ? "severe" : "moderate",
        description: "Detected irregular skin texture patterns",
      });
    }

    if (color.redness > 0.6) {
      conditions.push({
        name: "Redness",
        confidence: color.redness,
        severity: color.redness > 0.8 ? "severe" : "moderate",
        description: "Elevated red channel values detected",
      });
    }

    if (contrast.darkSpots > 0.5) {
      conditions.push({
        name: "Dark Spots",
        confidence: contrast.darkSpots,
        severity: contrast.darkSpots > 0.7 ? "severe" : "moderate",
        description: "High contrast areas indicating hyperpigmentation",
      });
    }

    return conditions;
  }

  private analyzeImageCharacteristics(imageData: ImageData) {
    let redness = 0,
      greenness = 0,
      blueness = 0;
    let roughness = 0;
    let darkSpots = 0;

    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i] / 255;
      const g = imageData.data[i + 1] / 255;
      const b = imageData.data[i + 2] / 255;

      redness += r;
      greenness += g;
      blueness += b;

      // Calculate local variance for texture analysis
      if (i > 0 && i < imageData.data.length - 4) {
        const currentLuminance = (r + g + b) / 3;
        const prevLuminance =
          (imageData.data[i - 4] +
            imageData.data[i - 3] +
            imageData.data[i - 2]) /
          (3 * 255);
        roughness += Math.abs(currentLuminance - prevLuminance);
      }

      // Detect dark spots
      if ((r + g + b) / 3 < 0.3) {
        darkSpots += 1;
      }
    }

    const pixelCount = imageData.data.length / 4;
    return {
      texture: { roughness: roughness / pixelCount },
      color: {
        redness: redness / pixelCount,
        greenness: greenness / pixelCount,
        blueness: blueness / pixelCount,
      },
      contrast: { darkSpots: darkSpots / pixelCount },
    };
  }

  async analyzeSkin(imageData: ImageData): Promise<SkinAnalysisResult> {
    if (!this.isInitialized) {
      await this.initializeModel();
    }

    const conditions = this.model.predict(imageData);
    const skinType = this.determineSkinType(conditions);
    const recommendations = this.generateRecommendations(conditions, skinType);
    const overallScore = this.calculateOverallScore(conditions);

    return {
      skinType,
      conditions,
      recommendations,
      overallScore,
      analysisDate: new Date(),
    };
  }

  private determineSkinType(
    conditions: SkinCondition[]
  ): "oily" | "dry" | "combination" | "normal" | "sensitive" {
    const conditionNames = conditions.map((c) => c.name.toLowerCase());

    if (
      conditionNames.includes("redness") &&
      conditionNames.includes("itchy skin")
    ) {
      return "sensitive";
    }
    if (
      conditionNames.includes("blackheads") ||
      conditionNames.includes("whiteheads")
    ) {
      return "oily";
    }
    if (conditionNames.includes("dehydrated skin")) {
      return "dry";
    }
    if (conditions.length > 2) {
      return "combination";
    }
    return "normal";
  }

  private generateRecommendations(
    conditions: SkinCondition[],
    skinType: string
  ): string[] {
    const recommendations: string[] = [];

    conditions.forEach((condition) => {
      switch (condition.name) {
        case "Acne":
          recommendations.push("Use non-comedogenic products");
          recommendations.push("Consider salicylic acid or benzoyl peroxide");
          break;
        case "Dark Spots":
          recommendations.push("Use products with vitamin C or niacinamide");
          recommendations.push("Consider chemical exfoliants");
          break;
        case "Wrinkles":
          recommendations.push("Use retinol-based products");
          recommendations.push("Consider peptides and hyaluronic acid");
          break;
        case "Redness":
          recommendations.push("Use gentle, fragrance-free products");
          recommendations.push("Consider products with centella or aloe");
          break;
      }
    });

    // Add skin type specific recommendations
    switch (skinType) {
      case "oily":
        recommendations.push("Use oil-free moisturizers");
        break;
      case "dry":
        recommendations.push("Use rich, hydrating products");
        break;
      case "sensitive":
        recommendations.push("Patch test all new products");
        break;
    }

    return recommendations;
  }

  private calculateOverallScore(conditions: SkinCondition[]): number {
    if (conditions.length === 0) return 100;

    const totalSeverity = conditions.reduce((sum, condition) => {
      const severityScore =
        condition.severity === "severe"
          ? 3
          : condition.severity === "moderate"
          ? 2
          : 1;
      return sum + severityScore * condition.confidence;
    }, 0);

    return Math.max(0, 100 - totalSeverity * 15);
  }
}

// Graph Neural Network Simulation for Product Recommendation
export class GNNProductRecommender {
  private productGraph: Map<string, any> = new Map();
  private ingredientGraph: Map<string, any> = new Map();

  constructor() {
    this.buildKnowledgeGraph();
  }

  private buildKnowledgeGraph() {
    // Simulate building a knowledge graph
    // In real implementation, this would be a proper graph database
    this.productGraph.set("product1", {
      ingredients: ["salicylic_acid", "niacinamide"],
      conditions: ["acne", "blackheads"],
      skinTypes: ["oily", "combination"],
    });

    this.ingredientGraph.set("salicylic_acid", {
      benefits: ["exfoliation", "acne_treatment"],
      contraindications: ["sensitive_skin"],
      strength: 0.8,
    });
  }

  async getRecommendations(
    analysisResult: SkinAnalysisResult,
    availableProducts: any[]
  ): Promise<ProductRecommendation[]> {
    const recommendations: ProductRecommendation[] = [];

    // Simulate GNN-based recommendation
    for (const product of availableProducts) {
      const matchScore = this.calculateGNNMatchScore(product, analysisResult);

      if (matchScore > 0.3) {
        recommendations.push({
          productId: product._id,
          name: product.name,
          matchScore,
          reasoning: this.generateReasoning(product, analysisResult),
          ingredients: product.ingredients || [],
          category: product.category,
        });
      }
    }

    return recommendations.sort((a, b) => b.matchScore - a.matchScore);
  }

  private calculateGNNMatchScore(
    product: any,
    analysis: SkinAnalysisResult
  ): number {
    let score = 0;

    // Check ingredient-condition matches
    if (product.ingredients) {
      for (const condition of analysis.conditions) {
        const ingredientMatches = this.getIngredientMatches(condition.name);
        const matchCount = product.ingredients.filter((ing: string) =>
          ingredientMatches.includes(ing)
        ).length;
        score +=
          (matchCount / product.ingredients.length) * condition.confidence;
      }
    }

    // Check skin type compatibility
    if (product.skinTypes && product.skinTypes.includes(analysis.skinType)) {
      score += 0.3;
    }

    return Math.min(1, score);
  }

  private getIngredientMatches(condition: string): string[] {
    const ingredientMap: { [key: string]: string[] } = {
      Acne: ["salicylic_acid", "benzoyl_peroxide", "niacinamide"],
      "Dark Spots": ["vitamin_c", "niacinamide", "alpha_arbutin"],
      Wrinkles: ["retinol", "peptides", "hyaluronic_acid"],
      Redness: ["centella", "aloe", "green_tea"],
    };

    return ingredientMap[condition] || [];
  }

  private generateReasoning(
    product: any,
    analysis: SkinAnalysisResult
  ): string[] {
    const reasoning: string[] = [];

    analysis.conditions.forEach((condition) => {
      const matches = this.getIngredientMatches(condition.name);
      const productIngredients = product.ingredients || [];
      const matchingIngredients = productIngredients.filter((ing: string) =>
        matches.includes(ing)
      );

      if (matchingIngredients.length > 0) {
        reasoning.push(
          `Contains ${matchingIngredients.join(", ")} for ${condition.name}`
        );
      }
    });

    if (product.skinTypes && product.skinTypes.includes(analysis.skinType)) {
      reasoning.push(`Suitable for ${analysis.skinType} skin`);
    }

    return reasoning;
  }
}

// Multi-Modal Fusion Algorithm
export class MultiModalSkinAnalyzer {
  private imageAnalyzer: DeepLearningSkinAnalyzer;
  private textAnalyzer: TextBasedAnalyzer;
  private fusionLayer: FusionLayer;

  constructor() {
    this.imageAnalyzer = new DeepLearningSkinAnalyzer();
    this.textAnalyzer = new TextBasedAnalyzer();
    this.fusionLayer = new FusionLayer();
  }

  async analyzeSkin(
    imageData: ImageData,
    userDescription: string
  ): Promise<SkinAnalysisResult> {
    // Parallel analysis
    const [imageResult, textResult] = await Promise.all([
      this.imageAnalyzer.analyzeSkin(imageData),
      this.textAnalyzer.analyzeFromText(userDescription),
    ]);

    // Fusion of results
    return this.fusionLayer.fuseResults(imageResult, textResult);
  }
}

class TextBasedAnalyzer {
  async analyzeFromText(description: string): Promise<SkinAnalysisResult> {
    const conditions: SkinCondition[] = [];
    const lowerDesc = description.toLowerCase();

    // Simple keyword-based analysis (in real implementation, use NLP)
    if (lowerDesc.includes("acne") || lowerDesc.includes("pimple")) {
      conditions.push({
        name: "Acne",
        confidence: 0.8,
        severity: "moderate",
        description: "Detected from text description",
      });
    }

    if (lowerDesc.includes("dark") || lowerDesc.includes("spot")) {
      conditions.push({
        name: "Dark Spots",
        confidence: 0.7,
        severity: "mild",
        description: "Detected from text description",
      });
    }

    return {
      skinType: "normal",
      conditions,
      recommendations: [],
      overallScore: 85,
      analysisDate: new Date(),
    };
  }
}

class FusionLayer {
  fuseResults(
    imageResult: SkinAnalysisResult,
    textResult: SkinAnalysisResult
  ): SkinAnalysisResult {
    // Combine conditions from both modalities
    const allConditions = [...imageResult.conditions, ...textResult.conditions];

    // Merge duplicate conditions by averaging confidence
    const mergedConditions = this.mergeConditions(allConditions);

    // Determine final skin type (prioritize image analysis)
    const finalSkinType =
      imageResult.skinType !== "normal"
        ? imageResult.skinType
        : textResult.skinType;

    // Combine recommendations
    const allRecommendations = [
      ...imageResult.recommendations,
      ...textResult.recommendations,
    ];

    return {
      skinType: finalSkinType,
      conditions: mergedConditions,
      recommendations: [...new Set(allRecommendations)],
      overallScore: (imageResult.overallScore + textResult.overallScore) / 2,
      analysisDate: new Date(),
    };
  }

  private mergeConditions(conditions: SkinCondition[]): SkinCondition[] {
    const conditionMap = new Map<string, SkinCondition>();

    conditions.forEach((condition) => {
      if (conditionMap.has(condition.name)) {
        const existing = conditionMap.get(condition.name)!;
        existing.confidence = (existing.confidence + condition.confidence) / 2;
        existing.severity = this.getHigherSeverity(
          existing.severity,
          condition.severity
        );
      } else {
        conditionMap.set(condition.name, { ...condition });
      }
    });

    return Array.from(conditionMap.values());
  }

  private getHigherSeverity(severity1: string, severity2: string): string {
    const severityOrder = ["mild", "moderate", "severe"];
    const index1 = severityOrder.indexOf(severity1);
    const index2 = severityOrder.indexOf(severity2);
    return severityOrder[Math.max(index1, index2)];
  }
}

// Export main analyzer class
export const skinAnalyzer = new DeepLearningSkinAnalyzer();
export const productRecommender = new GNNProductRecommender();
export const multiModalAnalyzer = new MultiModalSkinAnalyzer();
