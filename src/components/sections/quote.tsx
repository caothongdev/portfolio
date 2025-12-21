"use client";

import { useEffect, useState } from "react";
import { Quote as QuoteIcon, RefreshCw } from "lucide-react";

interface QuoteData {
  text: string;
  author: string;
}

const QUOTES: QuoteData[] = [
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    text: "Code is like humor. When you have to explain it, it's bad.",
    author: "Cory House",
  },
  {
    text: "First, solve the problem. Then, write the code.",
    author: "John Johnson",
  },
  {
    text: "Make it work, make it right, make it fast.",
    author: "Kent Beck",
  },
  {
    text: "The best error message is the one that never shows up.",
    author: "Thomas Fuchs",
  },
  {
    text: "Simplicity is the soul of efficiency.",
    author: "Austin Freeman",
  },
  {
    text: "Before software can be reusable it first has to be usable.",
    author: "Ralph Johnson",
  },
  {
    text: "The function of good software is to make the complex appear to be simple.",
    author: "Grady Booch",
  },
  {
    text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    author: "Martin Fowler",
  },
  {
    text: "Experience is the name everyone gives to their mistakes.",
    author: "Oscar Wilde",
  },
  {
    text: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
  },
  {
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
  },
  {
    text: "It's not a bug – it's an undocumented feature.",
    author: "Anonymous",
  },
  {
    text: "Talk is cheap. Show me the code.",
    author: "Linus Torvalds",
  },
  {
    text: "Programs must be written for people to read, and only incidentally for machines to execute.",
    author: "Harold Abelson",
  },
  {
    text: "The most disastrous thing that you can ever learn is your first programming language.",
    author: "Alan Kay",
  },
  {
    text: "Don't worry if it doesn't work right. If everything did, you'd be out of a job.",
    author: "Mosher's Law",
  },
  {
    text: "Perfection is achieved not when there is nothing more to add, but rather when there is nothing more to take away.",
    author: "Antoine de Saint-Exupéry",
  },
  {
    text: "The only limit to our realization of tomorrow will be our doubts of today.",
    author: "Franklin D. Roosevelt",
  },
  {
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
  },
];

export function Quote() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setCurrentIndex(Math.floor(Math.random() * QUOTES.length));
  }, []);

  const getNewQuote = () => {
    setIsAnimating(true);
    setTimeout(() => {
      let newIndex;
      do {
        newIndex = Math.floor(Math.random() * QUOTES.length);
      } while (newIndex === currentIndex && QUOTES.length > 1);
      setCurrentIndex(newIndex);
      setIsAnimating(false);
    }, 300);
  };

  const quote = QUOTES[currentIndex];

  return (
    <section className="py-8">
      <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
        {/* Decorative elements */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative flex items-start gap-3 sm:gap-4">
          <div className="flex-shrink-0 mt-1">
            <QuoteIcon className="w-6 h-6 sm:w-7 sm:h-7 text-primary/50" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
              <p className="text-base sm:text-lg font-medium text-foreground/90 leading-relaxed mb-3">
                {quote.text}
              </p>
              
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                  — {quote.author}
                </p>
                
                <button
                  onClick={getNewQuote}
                  disabled={isAnimating}
                  className="cursor-target flex-shrink-0 p-2 rounded-lg hover:bg-primary/10 transition-all disabled:opacity-50 group/btn"
                  aria-label="Get new quote"
                  title="Get new quote"
                >
                  <RefreshCw 
                    className={`w-4 h-4 text-primary/70 transition-all ${
                      isAnimating ? "animate-spin" : "group-hover/btn:rotate-180 duration-500"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
