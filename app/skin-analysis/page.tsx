"use client";

import { useState, useEffect } from "react";
import { quizQuestions } from "@/types/bayes";
import { inferSkinConditions } from "@/utils/bayesEngine";
import { scoreProducts, type ConditionScore } from "@/utils/recommendation";
import { ProductCard } from "@/components/products/product-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  stock: number;
  tags?: string[];
}

export default function ProductFinderPage() {
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [questionId: string]: string }>({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<
    { condition: string; probability: number }[]
  >([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [scored, setScored] = useState<
    {
      product: Product;
      score: number;
      matchedTags: string[];
      contributingConditions: ConditionScore[];
    }[]
  >([]);

  useEffect(() => {
    if (showResults) {
      setLoadingProducts(true);
      fetch("/api/products?limit=1000")
        .then((res) => res.json())
        .then((data) => {
          const fetched = data.products || [];
          setProducts(fetched);
          // Score immediately after fetch using Bayesian results
          const conditionScores: ConditionScore[] = results.map((r) => ({
            condition: r.condition,
            probability: r.probability,
          }));
          const scoredRecs = scoreProducts<Product>(fetched, conditionScores, {
            minScore: 0.05,
          });
          setScored(scoredRecs);
        })
        .finally(() => setLoadingProducts(false));
    }
  }, [showResults, results]);

  const handleStart = () => {
    setQuizStarted(true);
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults([]);
    setScored([]);
  };

  const handleAnswer = (option: string) => {
    const q = quizQuestions[currentQuestion];
    setAnswers((prev) => ({ ...prev, [q.id]: option }));
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // Quiz complete
      const inferred = inferSkinConditions({ ...answers, [q.id]: option });
      setResults(inferred);
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    setQuizStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults([]);
    setScored([]);
  };

  return (
    <div className="min-h-screen w-full bg-white dark:bg-background">
      <div
        className={
          showResults
            ? "w-full max-w-7xl mx-auto px-4 py-12"
            : "w-full max-w-2xl mx-auto py-12"
        }
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text drop-shadow-lg">
            Skin Analysis Quiz
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Answer a few questions to get personalized product recommendations
            using advanced probabilistic reasoning.
          </p>
        </div>
        {!quizStarted ? (
          <div className="flex flex-col items-center">
            <Button
              size="lg"
              className="text-lg px-8 py-4 bg-gradient-to-r from-primary to-purple-600 shadow-lg hover:from-purple-600 hover:to-primary"
              onClick={handleStart}
            >
              Start Quiz
            </Button>
          </div>
        ) : showResults ? (
          <section className="mt-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                Your Skin Analysis
              </h2>
              <Button
                variant="secondary"
                className="px-6 py-2 rounded-full font-semibold shadow hover:bg-gradient-to-r hover:from-primary hover:to-purple-600 hover:text-white"
                onClick={handleRestart}
              >
                Restart Quiz
              </Button>
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              {results.map((res) => (
                <Badge
                  key={res.condition}
                  className="px-4 py-2 text-base font-semibold bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow"
                >
                  {res.condition}: {Math.round(res.probability * 100)}%
                </Badge>
              ))}
            </div>

            <h3 className="text-xl font-semibold mb-4 bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
              Recommended Products
            </h3>
            {loadingProducts ? (
              <p className="text-center text-muted-foreground">
                Loading products...
              </p>
            ) : scored.length === 0 ? (
              <p className="text-center text-muted-foreground">
                No matching products found for your skin concerns.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
                {scored.slice(0, 12).map((rec) => (
                  <div
                    key={rec.product._id}
                    className="flex flex-col space-y-4"
                  >
                    <div className="flex-shrink-0">
                      <ProductCard product={rec.product} />
                    </div>
                    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 border-blue-200 dark:border-blue-800 flex-shrink-0">
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-sm text-blue-700 dark:text-blue-300">
                              Why this product?
                            </h4>
                            <Badge className="bg-gradient-to-r from-green-500 to-blue-500 text-white text-xs">
                              {Math.round(rec.score * 100)}% Match
                            </Badge>
                          </div>
                          {rec.contributingConditions.length > 0 && (
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              <span className="font-medium">
                                Conditions matched:
                              </span>{" "}
                              {rec.contributingConditions
                                .map((c) => c.condition)
                                .join(", ")}
                            </div>
                          )}
                          {rec.matchedTags.length > 0 && (
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Matched tags:</span>{" "}
                              {rec.matchedTags.join(", ")}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <Card className="max-w-xl mx-auto bg-white dark:bg-background shadow-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                Question {currentQuestion + 1} of {quizQuestions.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-lg text-center font-medium">
                {quizQuestions[currentQuestion].text}
              </p>
              <div className="flex flex-col gap-4">
                {quizQuestions[currentQuestion].options.map((option) => (
                  <Button
                    key={option}
                    size="lg"
                    className="rounded-full font-semibold bg-gradient-to-r from-primary to-purple-600 text-white shadow hover:from-purple-600 hover:to-primary transition-all"
                    onClick={() => handleAnswer(option)}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
