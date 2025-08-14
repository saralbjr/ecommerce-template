"use client";

import { useState, useEffect, useRef } from "react";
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

  // Live FX refs/state
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [trail, setTrail] = useState<
    Array<{ id: number; x: number; y: number }>
  >([]);
  const [confetti, setConfetti] = useState<
    Array<{
      id: number;
      x: number;
      y: number;
      dx: number;
      dy: number;
      rot: number;
      color: string;
    }>
  >([]);
  const [mouse, setMouse] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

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

  // FX: magnetic + trail
  const handleCtaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ctaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const btn = el.querySelector(".magnet") as HTMLElement | null;
    if (btn) {
      const mx = (x / rect.width - 0.5) * 16;
      const my = (y / rect.height - 0.5) * 12;
      btn.style.transform = `translate(${mx}px, ${my}px)`;
    }

    const id = Date.now() + Math.random();
    setTrail((prev) => {
      const next = [...prev, { id, x, y }];
      return next.slice(-24);
    });
    setTimeout(() => {
      setTrail((prev) => prev.filter((p) => p.id !== id));
    }, 600);
  };

  const handleCtaMouseLeave = () => {
    const btn = ctaRef.current?.querySelector(".magnet") as HTMLElement | null;
    if (btn) btn.style.transform = "translate(0px, 0px)";
  };

  const spawnConfetti = () => {
    const el = ctaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const colors = ["#22d3ee", "#a78bfa", "#f472b6", "#f59e0b", "#34d399"];

    const batch: Array<{
      id: number;
      x: number;
      y: number;
      dx: number;
      dy: number;
      rot: number;
      color: string;
    }> = [];
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.6;
      const power = 80 + Math.random() * 60;
      const dx = Math.cos(angle) * power;
      const dy = Math.sin(angle) * power + 60; // a bit downwards
      const rot = Math.random() * 360;
      const color = colors[i % colors.length];
      batch.push({ id: Date.now() + i, x: cx, y: cy, dx, dy, rot, color });
    }
    setConfetti((prev) => [...prev, ...batch]);
    setTimeout(() => {
      const cutoff = Date.now() - 50; // remove this burst after ~1.1s
      setConfetti((prev) => prev.filter((c) => c.id > cutoff));
    }, 1200);
  };

  const handleStartWithFX = () => {
    spawnConfetti();
    handleStart();
  };

  // Background mouse tracking (normalized -0.5..0.5)
  const handleMouseMovePage = (e: React.MouseEvent<HTMLDivElement>) => {
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const nx = e.clientX / vw - 0.5;
    const ny = e.clientY / vh - 0.5;
    setMouse({ x: nx, y: ny });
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
    <div
      className="min-h-screen w-full bg-white dark:bg-background overflow-hidden"
      onMouseMove={handleMouseMovePage}
    >
      {/* Interactive Animated Background */}
      <div className="interactive-bg" aria-hidden>
        <div className="bg-gradient-layer"></div>
        <span
          className="bgBlob b1"
          style={{
            left: "8%",
            top: "18%",
            transform: `translate(${mouse.x * 30}px, ${mouse.y * 20}px)`,
          }}
        />
        <span
          className="bgBlob b2"
          style={{
            right: "10%",
            top: "30%",
            transform: `translate(${mouse.x * -40}px, ${mouse.y * 15}px)`,
          }}
        />
        <span
          className="bgBlob b3"
          style={{
            left: "20%",
            bottom: "8%",
            transform: `translate(${mouse.x * 25}px, ${mouse.y * -30}px)`,
          }}
        />
        <span
          className="bgBlob b4"
          style={{
            right: "16%",
            bottom: "12%",
            transform: `translate(${mouse.x * -35}px, ${mouse.y * -25}px)`,
          }}
        />
        <div className="noise-overlay"></div>
      </div>

      <div
        className={
          showResults
            ? "relative z-10 w-full max-w-7xl mx-auto px-4 py-12"
            : "relative z-10 w-full max-w-2xl mx-auto py-12"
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
            <div
              ref={ctaRef}
              className="relative w-fit"
              onMouseMove={handleCtaMouseMove}
              onMouseLeave={handleCtaMouseLeave}
            >
              {/* Orbiting rings */}
              <div className="pointer-events-none absolute -inset-6 rounded-full orbitRing orbit1"></div>
              <div className="pointer-events-none absolute -inset-10 rounded-full orbitRing orbit2"></div>

              {/* Ambient glow */}
              <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-primary to-purple-600 opacity-50 blur-2xl glow"></div>

              {/* Sparkles */}
              <span className="sparkle s1"></span>
              <span className="sparkle s2"></span>
              <span className="sparkle s3"></span>

              {/* Trail particles */}
              <div className="pointer-events-none absolute inset-0">
                {trail.map((p) => (
                  <span
                    key={p.id}
                    className="trailDot"
                    style={{ left: p.x, top: p.y }}
                  />
                ))}
              </div>

              {/* Confetti burst */}
              <div className="pointer-events-none absolute inset-0 overflow-visible">
                {confetti.map((c) => (
                  <span
                    key={c.id}
                    className="confetti"
                    style={{
                      left: c.x,
                      top: c.y,
                      ["--tx" as any]: `${c.dx}px`,
                      ["--ty" as any]: `${c.dy}px`,
                      ["--rot" as any]: `${c.rot}deg`,
                      backgroundColor: c.color,
                    }}
                  />
                ))}
              </div>

              <Button
                size="lg"
                className="magnet group relative text-lg px-12 py-6 rounded-full bg-gradient-to-r from-primary to-purple-600 text-white shadow-2xl transition-all duration-500 hover:scale-110 hover:rotate-1 focus:outline-none focus:ring-4 focus:ring-purple-500/40 cta-gradient cta-breathe"
                onClick={handleStartWithFX}
              >
                <span className="relative z-10 font-semibold tracking-wide">
                  Start Quiz
                </span>
                <span className="relative z-10 ml-2 inline-block arrow">→</span>
                {/* Sheen sweep */}
                <span className="pointer-events-none absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="absolute -inset-1 rounded-full sheen"></span>
                </span>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground pulse-text">
              Discover your personalized routine
            </p>
          </div>
        ) : showResults ? (
          <section className="mt-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                Your Skin Analysis
              </h2>
              <Button
                variant="secondary"
                className="px-6 py-2 rounded-full font-semibold shadow hover:bg-gradient-to-r hover:from-pink-500 hover:to-rose-600 hover:text-white hover:scale-105 transition-all duration-300"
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

      {/* Page styles (CTA + Background) */}
      <style jsx>{`
        /* CTA & effects */
        .cta-gradient {
          background-size: 200% 200%;
          animation: gradientShift 4s ease infinite;
        }
        .cta-breathe {
          animation: breathe 3.6s ease-in-out infinite;
        }
        @keyframes breathe {
          0%,
          100% {
            transform: translateZ(0) scale(1);
          }
          50% {
            transform: translateZ(0) scale(1.03);
          }
        }
        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        .glow {
          animation: glowPulse 2.6s ease-in-out infinite;
        }
        @keyframes glowPulse {
          0%,
          100% {
            opacity: 0.45;
            filter: blur(28px);
          }
          50% {
            opacity: 0.7;
            filter: blur(34px);
          }
        }
        .orbitRing {
          border: 2px solid rgba(147, 51, 234, 0.25);
          animation: spin 14s linear infinite;
        }
        .orbit1 {
        }
        .orbit2 {
          border-color: rgba(59, 130, 246, 0.25);
          animation-duration: 20s;
          animation-direction: reverse;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .sparkle {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: radial-gradient(
            circle at 30% 30%,
            rgba(255, 255, 255, 0.9),
            rgba(255, 255, 255, 0.1)
          );
          box-shadow: 0 0 16px rgba(255, 255, 255, 0.6);
          animation: float 3s ease-in-out infinite;
        }
        .s1 {
          top: -12px;
          left: 20%;
          animation-delay: 0.1s;
        }
        .s2 {
          right: -14px;
          top: 40%;
          animation-delay: 0.7s;
        }
        .s3 {
          bottom: -10px;
          left: 30%;
          animation-delay: 1.2s;
        }
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) scale(1);
            opacity: 0.9;
          }
          50% {
            transform: translateY(-8px) scale(1.15);
            opacity: 1;
          }
        }
        .sheen {
          background: linear-gradient(
            120deg,
            transparent 0%,
            rgba(255, 255, 255, 0.35) 50%,
            transparent 100%
          );
          transform: translateX(-140%);
          filter: blur(1px);
          animation: sheenMove 2.2s ease-in-out infinite;
        }
        @keyframes sheenMove {
          0% {
            transform: translateX(-140%);
          }
          60% {
            transform: translateX(140%);
          }
          100% {
            transform: translateX(140%);
          }
        }
        .arrow {
          transition: transform 0.3s ease;
          animation: arrowNudge 1.6s ease-in-out infinite;
        }
        @keyframes arrowNudge {
          0%,
          100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(6px);
          }
        }
        .pulse-text {
          animation: textPulse 2.4s ease-in-out infinite;
        }
        @keyframes textPulse {
          0%,
          100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }
        .trailDot {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background: radial-gradient(
            circle,
            rgba(255, 255, 255, 0.9),
            rgba(255, 255, 255, 0.1)
          );
          box-shadow: 0 0 12px rgba(255, 255, 255, 0.6);
          transform: translate(-50%, -50%);
          animation: trail 600ms ease-out forwards;
        }
        @keyframes trail {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -80%) scale(0.3);
          }
        }
        .confetti {
          position: absolute;
          width: 8px;
          height: 12px;
          border-radius: 2px;
          opacity: 0;
          transform: translate(-50%, -50%) rotate(0deg);
          animation: confettiPop 120ms ease-out forwards,
            confettiFall 1100ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes confettiPop {
          to {
            opacity: 1;
          }
        }
        @keyframes confettiFall {
          to {
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty)))
              rotate(var(--rot));
            opacity: 0;
          }
        }

        /* Background */
        .interactive-bg {
          position: fixed;
          inset: 0;
          overflow: hidden;
          z-index: 0;
          pointer-events: none;
        }
        .bg-gradient-layer {
          position: absolute;
          inset: -20%;
          background: radial-gradient(
              1200px 800px at 20% 10%,
              rgba(59, 130, 246, 0.12),
              transparent 60%
            ),
            radial-gradient(
              1000px 700px at 80% 20%,
              rgba(147, 51, 234, 0.1),
              transparent 60%
            ),
            radial-gradient(
              1200px 900px at 30% 90%,
              rgba(16, 185, 129, 0.1),
              transparent 65%
            );
          filter: saturate(120%);
          animation: bgDrift 30s ease-in-out infinite alternate;
        }
        @keyframes bgDrift {
          0% {
            transform: translate3d(-1%, -1%, 0) scale(1.02);
          }
          100% {
            transform: translate3d(1%, 1%, 0) scale(1.04);
          }
        }
        .bgBlob {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(40px);
          opacity: 0.35;
          mix-blend-mode: screen;
          animation: blobPulse 12s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .b1 {
          background: radial-gradient(
            circle at 30% 30%,
            rgba(59, 130, 246, 0.45),
            rgba(59, 130, 246, 0.05)
          );
        }
        .b2 {
          background: radial-gradient(
            circle at 30% 30%,
            rgba(147, 51, 234, 0.45),
            rgba(147, 51, 234, 0.05)
          );
        }
        .b3 {
          background: radial-gradient(
            circle at 30% 30%,
            rgba(16, 185, 129, 0.45),
            rgba(16, 185, 129, 0.05)
          );
        }
        .b4 {
          background: radial-gradient(
            circle at 30% 30%,
            rgba(244, 114, 182, 0.45),
            rgba(244, 114, 182, 0.05)
          );
        }
        @keyframes blobPulse {
          0%,
          100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.45;
          }
        }
        .noise-overlay {
          position: absolute;
          inset: 0;
          opacity: 0.06;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'%3E%3C/feColorMatrix%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
