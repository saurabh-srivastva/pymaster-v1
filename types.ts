
export enum Category {
  STRINGS = "Strings",
  LISTS = "Lists",
  DICTS_SETS = "Dictionaries & Sets",
  FUNCTIONS = "Functions & Scope",
  LOGIC_MATH = "Logic & Mathematics",
  FILE_IO = "File I/O & Exceptions",
  REGEX = "Regular Expressions",
  DATETIME = "Date & Time",
  UTILITIES = "Utilities & Formatting",
  DATA_STRUCTURES = "Advanced Data Structures",
  ALGORITHMS = "Basic Algorithms",
  RECURSION = "Recursion & Performance"
}

export interface Challenge {
  id: string;
  title: string;
  category: Category;
  description: string;
  initialCode?: string;
  hint?: string;
}

export interface UserStats {
  solvedIds: string[];
  lastActive: string;
  totalTimeSeconds: number;
}
