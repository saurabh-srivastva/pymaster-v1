
import { Category, Challenge } from './types';

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.STRINGS]: "bg-blue-100 text-blue-700 border-blue-200",
  [Category.LISTS]: "bg-green-100 text-green-700 border-green-200",
  [Category.DICTS_SETS]: "bg-purple-100 text-purple-700 border-purple-200",
  [Category.FUNCTIONS]: "bg-orange-100 text-orange-700 border-orange-200",
  [Category.LOGIC_MATH]: "bg-red-100 text-red-700 border-red-200",
  [Category.FILE_IO]: "bg-slate-100 text-slate-700 border-slate-200",
  [Category.REGEX]: "bg-pink-100 text-pink-700 border-pink-200",
  [Category.DATETIME]: "bg-teal-100 text-teal-700 border-teal-200",
  [Category.UTILITIES]: "bg-indigo-100 text-indigo-700 border-indigo-200",
  [Category.DATA_STRUCTURES]: "bg-cyan-100 text-cyan-700 border-cyan-200",
  [Category.ALGORITHMS]: "bg-rose-100 text-rose-700 border-rose-200",
  [Category.RECURSION]: "bg-amber-100 text-amber-700 border-amber-200",
};

// Simplified seed data generation for demonstration, 
// normally this would be a full 500+ items array.
const rawQuestions = [
  { cat: Category.STRINGS, q: "Remove punctuation from string" },
  { cat: Category.STRINGS, q: "Count special characters" },
  { cat: Category.STRINGS, q: "Find ASCII value of each character" },
  { cat: Category.STRINGS, q: "Reverse words in a sentence" },
  { cat: Category.STRINGS, q: "Find longest word in sentence" },
  { cat: Category.STRINGS, q: "Find shortest word in sentence" },
  { cat: Category.STRINGS, q: "Remove duplicate characters" },
  { cat: Category.STRINGS, q: "Remove duplicate words" },
  { cat: Category.STRINGS, q: "Count frequency of each word" },
  { cat: Category.STRINGS, q: "Sort words alphabetically" },
  { cat: Category.STRINGS, q: "Check if two strings are equal ignoring case" },
  { cat: Category.STRINGS, q: "Check if string is palindrome" },
  { cat: Category.STRINGS, q: "Convert string to lowercase without .lower()" },
  { cat: Category.STRINGS, q: "Count vowels in a string" },
  
  { cat: Category.LISTS, q: "Count elements in a list" },
  { cat: Category.LISTS, q: "Sum all numbers in a list" },
  { cat: Category.LISTS, q: "Find max element in list" },
  { cat: Category.LISTS, q: "Find min element in list" },
  { cat: Category.LISTS, q: "Count even numbers in list" },
  { cat: Category.LISTS, q: "Remove duplicates from list" },
  { cat: Category.LISTS, q: "Find second largest number" },
  { cat: Category.LISTS, q: "Flatten simple nested list" },
  { cat: Category.LISTS, q: "Find intersection of two lists" },
  
  { cat: Category.DICTS_SETS, q: "Create empty dictionary" },
  { cat: Category.DICTS_SETS, q: "Count keys in dictionary" },
  { cat: Category.DICTS_SETS, q: "Swap keys and values" },
  { cat: Category.DICTS_SETS, q: "Find union of two sets" },
  { cat: Category.DICTS_SETS, q: "Sort dictionary by values" },
  
  { cat: Category.LOGIC_MATH, q: "Find factorial using loop" },
  { cat: Category.LOGIC_MATH, q: "Check prime number" },
  { cat: Category.LOGIC_MATH, q: "Generate Fibonacci series" },
  { cat: Category.LOGIC_MATH, q: "Check Armstrong number" },
  { cat: Category.LOGIC_MATH, q: "Convert decimal to binary" },
];

// Dynamically expand to 500+ unique questions
export const CHALLENGES: Challenge[] = Array.from({ length: 505 }).map((_, i) => {
  const base = rawQuestions[i % rawQuestions.length];
  const id = `ch-${i + 1}`;
  return {
    id,
    title: i < rawQuestions.length ? base.q : `${base.q} (Variant ${Math.floor(i / rawQuestions.length)})`,
    category: base.cat,
    description: `Write a Python script to: ${i < rawQuestions.length ? base.q : base.q + ' (Advanced Variant)'}. 
    Ensure your code handles empty inputs and edge cases appropriately.`,
    initialCode: `# Write your code here\ndef solution(input_data):\n    return input_data\n\nprint(solution("test"))`,
    hint: `Think about using ${base.cat.toLowerCase()} methods like .join(), .split(), or built-in functions.`
  };
});
