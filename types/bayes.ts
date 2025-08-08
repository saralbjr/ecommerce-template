export type QuizAnswer = string;
export type SkinCondition = string;

export interface Question {
  id: string;
  text: string;
  options: string[];
  mapping: { [option: string]: { [condition: string]: number } }; // P(condition | answer)
}

export const quizQuestions: Question[] = [
  {
    id: "q1",
    text: "How does your skin feel a few hours after washing?",
    options: ["Oily", "Normal", "Dry", "Tight"],
    mapping: {
      Oily: { "Oily skin": 0.8 },
      Normal: { "Normal skin": 0.8 },
      Dry: { "Dry skin": 0.8 },
      Tight: { "Dry skin": 0.6, "Sensitive skin": 0.4 },
    },
  },
  {
    id: "q2",
    text: "How often do you get pimples?",
    options: ["Never", "Rarely", "Sometimes", "Often"],
    mapping: {
      Never: { Acne: 0.2 },
      Rarely: { Acne: 0.4 },
      Sometimes: { Acne: 0.7 },
      Often: { Acne: 0.9 },
    },
  },
  {
    id: "q3",
    text: "Do you notice shiny areas on your face by midday?",
    options: ["Yes", "No"],
    mapping: {
      Yes: { "Oily skin": 0.7 },
      No: { "Normal skin": 0.7 },
    },
  },
  {
    id: "q4",
    text: "Do you have visible pores?",
    options: ["Yes", "No"],
    mapping: {
      Yes: { "Enlarged pores": 0.8, "Oily skin": 0.5 },
      No: { "Normal skin": 0.5 },
    },
  },
  {
    id: "q5",
    text: "Does your skin feel itchy or sensitive?",
    options: ["Yes", "No"],
    mapping: {
      Yes: { "Sensitive skin": 0.8 },
      No: { "Normal skin": 0.5 },
    },
  },
  {
    id: "q6",
    text: "Do you have dark spots or uneven tone?",
    options: ["Yes", "No"],
    mapping: {
      Yes: { Hyperpigmentation: 0.8 },
      No: {},
    },
  },
  {
    id: "q7",
    text: "Do you see fine lines or wrinkles?",
    options: ["Yes", "No"],
    mapping: {
      Yes: { Wrinkles: 0.8 },
      No: {},
    },
  },
  {
    id: "q8",
    text: "How often does your skin feel tight or flaky?",
    options: ["Never", "Sometimes", "Often"],
    mapping: {
      Never: {},
      Sometimes: { "Dry skin": 0.5 },
      Often: { "Dry skin": 0.8 },
    },
  },
  {
    id: "q9",
    text: "How does your skin react to new products?",
    options: [
      "No reaction",
      "Slight redness",
      "Breakouts",
      "Severe irritation",
    ],
    mapping: {
      "No reaction": { "Normal skin": 0.7 },
      "Slight redness": { "Sensitive skin": 0.6 },
      Breakouts: { "Sensitive skin": 0.5, Acne: 0.4 },
      "Severe irritation": { "Sensitive skin": 0.9 },
    },
  },
  {
    id: "q10",
    text: "What's your main skin concern?",
    options: ["Acne", "Aging", "Dark spots", "Oiliness", "Dryness", "None"],
    mapping: {
      Acne: { Acne: 0.8 },
      Aging: { Wrinkles: 0.8 },
      "Dark spots": { Hyperpigmentation: 0.8 },
      Oiliness: { "Oily skin": 0.8 },
      Dryness: { "Dry skin": 0.8 },
      None: { "Normal skin": 0.6 },
    },
  },
];
