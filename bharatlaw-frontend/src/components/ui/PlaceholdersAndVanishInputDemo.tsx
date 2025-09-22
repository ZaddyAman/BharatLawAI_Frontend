"use client";

import { PlaceholdersAndVanishInput } from "./placeholders-and-vanish-input";

export function PlaceholdersAndVanishInputDemo() {
  const placeholders = [
    "Ask about Indian Constitution amendments...",
    "What are the rights under Article 21?",
    "Explain Section 498A IPC...",
    "How to file a PIL in Supreme Court?",
    "What is the procedure for divorce under Hindu Marriage Act?",
    "Explain the doctrine of basic structure...",
    "What are the grounds for criminal appeal?",
    "How does the RTI Act work?",
    "Explain the concept of judicial review...",
    "What is the limitation period for civil suits?",
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  };
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("submitted");
  };
  return (
    <div className="h-[40rem] flex flex-col justify-center items-center px-4">
      <h2 className="mb-10 sm:mb-20 text-xl text-center sm:text-5xl dark:text-white text-black font-bold">
        Ask BharatLaw AI
      </h2>
      <PlaceholdersAndVanishInput
        placeholders={placeholders}
        onChange={handleChange}
        onSubmit={onSubmit}
      />
    </div>
  );
}