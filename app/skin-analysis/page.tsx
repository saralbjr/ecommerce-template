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
  const [showLoadingAnimation, setShowLoadingAnimation] = useState(false);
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

  // Calculate progress
  const answeredQuestions = Object.keys(answers).length;
  const progress = (answeredQuestions / quizQuestions.length) * 100;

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
    setShowLoadingAnimation(true);
    // Show loading animation for 2.5 seconds
    setTimeout(() => {
      setShowLoadingAnimation(false);
    setQuizStarted(true);
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setResults([]);
    setScored([]);
    }, 2500);
  };

  const handleAnswer = (option: string) => {
    const q = quizQuestions[currentQuestion];
    setAnswers((prev) => ({ ...prev, [q.id]: option }));

    // Auto-advance to next question or complete quiz
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // Quiz complete - show results
      const inferred = inferSkinConditions({ ...answers, [q.id]: option });
      setResults(inferred);
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handleGoToQuestion = (questionIndex: number) => {
    // Only allow navigation to answered questions or current question
    const isAnswered = answers[quizQuestions[questionIndex].id];
    const isCurrent = questionIndex === currentQuestion;
    const isAccessible = isAnswered || questionIndex <= currentQuestion;

    if (isAccessible) {
      setCurrentQuestion(questionIndex);
    }
  };

  const handleCompleteQuiz = () => {
    const inferred = inferSkinConditions(answers);
    setResults(inferred);
    setShowResults(true);
  };

  const handleRestart = () => {
    setQuizStarted(false);
    setShowLoadingAnimation(false);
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

        {showLoadingAnimation ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-8">
            {/* Animated Logo/Icon */}
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-r from-primary to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-600 rounded-full animate-bounce"></div>
                </div>
              </div>
              {/* Rotating rings */}
              <div className="absolute inset-0 w-24 h-24 border-4 border-primary/30 rounded-full animate-spin"></div>
              <div
                className="absolute inset-2 w-20 h-20 border-4 border-purple-500/30 rounded-full animate-spin"
                style={{
                  animationDirection: "reverse",
                  animationDuration: "2s",
                }}
              ></div>
            </div>

            {/* Loading Text */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text animate-pulse">
                Preparing Your Quiz
              </h2>
              <p className="text-muted-foreground">
                Setting up advanced Bayesian analysis...
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-64 bg-gray-200 rounded-full h-2 dark:bg-gray-700">
              <div
                className="bg-gradient-to-r from-primary to-purple-600 h-2 rounded-full animate-pulse"
                style={{ width: "100%" }}
              ></div>
            </div>

            {/* Animated Dots */}
            <div className="flex space-x-2">
              <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
              <div
                className="w-3 h-3 bg-purple-500 rounded-full animate-bounce"
                style={{ animationDelay: "0.1s" }}
              ></div>
              <div
                className="w-3 h-3 bg-primary rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
            </div>
          </div>
        ) : !quizStarted ? (
          <div className="flex flex-col items-center">
            <Button
              size="lg"
              className="text-lg px-8 py-4 bg-gradient-to-r from-primary to-purple-600 shadow-lg hover:from-purple-600 hover:to-primary transition-all duration-300 transform hover:scale-105"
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
          <div className="space-y-6">
            {/* Progress Section */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              {/* Progress Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {currentQuestion + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Question {currentQuestion + 1} of {quizQuestions.length}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {answeredQuestions} answered • {Math.round(progress)}%
                      complete
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                    {Math.round(progress)}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Progress
                  </div>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: quizQuestions.length }, (_, i) => {
                  const isAnswered = answers[quizQuestions[i].id];
                  const isCurrent = i === currentQuestion;
                  const isClickable = isAnswered || i <= currentQuestion;

                  return (
                    <button
                      key={i}
                      onClick={() => isClickable && handleGoToQuestion(i)}
                      disabled={!isClickable}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isAnswered
                          ? "bg-green-500 hover:bg-green-600 cursor-pointer"
                          : isCurrent
                          ? "bg-gradient-to-r from-primary to-purple-600"
                          : i < currentQuestion
                          ? "bg-gray-400 dark:bg-gray-600 cursor-pointer"
                          : "bg-gray-200 dark:bg-gray-700 cursor-not-allowed"
                      } ${isClickable ? "hover:scale-110" : ""}`}
                      title={
                        isAnswered
                          ? `Go to question ${i + 1} (answered)`
                          : i <= currentQuestion
                          ? `Go to question ${i + 1}`
                          : `Question ${i + 1} (not yet accessible)`
                      }
                    />
                  );
                })}
              </div>
            </div>

            {/* Question Card */}
            <Card className="max-w-xl mx-auto bg-white dark:bg-background shadow-2xl animate-in slide-in-from-bottom-4 duration-500">
            <CardHeader>
              <CardTitle className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                  {quizQuestions[currentQuestion].text}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                  {quizQuestions[currentQuestion].options.map(
                    (option, index) => (
                  <Button
                    key={option}
                    size="lg"
                        className={`rounded-full font-semibold shadow transition-all duration-300 transform hover:scale-105 ${
                          answers[quizQuestions[currentQuestion].id] === option
                            ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                            : "bg-gradient-to-r from-primary to-purple-600 text-white hover:from-purple-600 hover:to-primary"
                        }`}
                    onClick={() => handleAnswer(option)}
                        style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {option}
                  </Button>
                    )
                  )}
                </div>

                {/* Progress Indicator */}
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Question {currentQuestion + 1} of {quizQuestions.length}
                  </div>
              </div>
            </CardContent>
          </Card>
          </div>
        )}
      </div>
    </div>
  );
}
