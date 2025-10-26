"use client";

import { useState } from "react";
import link from "next/link";

const DEFAULT_TOTAL_SPEND = 80000; // Default $80,000 per month

const categories = [
  { id: "travel", label: "Travel", intensity: 0.25 },
  { id: "food", label: "Food & Beverage", intensity: 0.5 },
  { id: "cloud", label: "Cloud/IT", intensity: 0.05 },
  { id: "facilities", label: "Facilities", intensity: 0.2 },
];

interface CategoryData {
  percentage: number;
  spend: number;
  emissions: number;
}

type Step = "spend" | "breakdown" | "review" | "summary";

export default function ExperimentFlow() {
  const [currentStep, setCurrentStep] = useState<Step>("spend");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // 1) Make spend input a *string* to avoid the ugly "0" while typing/clearing
  const [spendInput, setSpendInput] = useState<string>(
    String(DEFAULT_TOTAL_SPEND)
  );
  const parsedSpend =
    spendInput.trim() === ""
      ? 0
      : Math.max(0, Number(spendInput.replace(/,/g, "")));
  const [categoryPercentages, setCategoryPercentages] = useState<
    Record<string, number>
  >({
    travel: 35,
    food: 25,
    cloud: 25,
    facilities: 15,
  });
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState<number>(0);

  const getProgressPercentage = (): number => {
    switch (currentStep) {
      case "spend":
        return 25;
      case "breakdown":
        return 25 + (currentCategoryIndex + 1) * 15;
      case "review":
        return 85;
      case "summary":
        return 100;
      default:
        return 0;
    }
  };

  const calculateCategoryData = (): Record<string, CategoryData> => {
    const data: Record<string, CategoryData> = {};
    categories.forEach((category) => {
      const percentage = categoryPercentages[category.id];
      const spend = (percentage / 100) * parsedSpend;
      const emissions = spend * category.intensity;
      data[category.id] = { percentage, spend, emissions };
    });
    return data;
  };

  const categoryData = calculateCategoryData();
  const totalEmissions = Object.values(categoryData).reduce(
    (sum, d) => sum + d.emissions,
    0
  );
  const totalPercentage = Object.values(categoryPercentages).reduce(
    (sum, v) => sum + v,
    0
  );
  const remainingPercentage = 100 - totalPercentage;

  const formatNumber = (num: number): string =>
    Math.round(num).toLocaleString();

  // ------- Handlers -------
  const handleSpendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep("breakdown");
    setCurrentCategoryIndex(0);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentCategoryIndex < categories.length - 1) {
      setCurrentCategoryIndex(currentCategoryIndex + 1);
    } else {
      setCurrentStep("review");
    }
  };

  const handleEdit = (step: Step, categoryId?: string) => {
    if (step === "spend") {
      setCurrentStep("spend");
    } else if (step === "breakdown" && categoryId) {
      const idx = categories.findIndex((c) => c.id === categoryId);
      setCurrentCategoryIndex(idx >= 0 ? idx : 0);
      setCurrentStep("breakdown");
    }
  };

  const handleFinalSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setCurrentStep("summary");
    }, 2700); // 2.7 seconds
  };

  const currentCategory = categories[currentCategoryIndex];

  return (
    <section
      id="experiment"
      className="py-16 sm:py-20 bg-emerald-50 dark:bg-gray-800"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Try Experiment Mode
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Follow our guided flow to estimate your carbon footprint from
            spending.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
              <span>Progress</span>
              <span>{getProgressPercentage()}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </div>

          {/* Step 1: Total Spend */}
          {currentStep === "spend" && (
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                What&apos;s your total monthly business spend?
              </h3>
              <form onSubmit={handleSpendSubmit} className="max-w-md mx-auto">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-lg">
                    $
                  </span>
                  <input
                    type="text" // string input prevents auto "0" while clearing
                    value={spendInput}
                    onChange={(e) => {
                      // allow digits, commas, optional decimals; strip other chars
                      const raw = e.target.value.replace(/[^\d.,]/g, "");
                      setSpendInput(raw);
                    }}
                    onBlur={() => {
                      // prettify with commas on blur
                      if (spendInput.trim() !== "") {
                        const n = Number(spendInput.replace(/,/g, ""));
                        if (!Number.isNaN(n)) setSpendInput(n.toLocaleString());
                      }
                    }}
                    className="w-full pl-8 pr-4 py-4 text-lg border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-gray-800 dark:text-white"
                    placeholder="80,000"
                    inputMode="numeric"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  Continue
                </button>
              </form>
            </div>
          )}

          {/* Step 2: Category Breakdown */}
          {currentStep === "breakdown" && (
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                What percentage goes to {currentCategory.label}?
              </h3>

              {/* 2) Live total/remaining indicator */}
              <div className="text-sm mb-4">
                <span
                  className={`font-medium ${
                    totalPercentage === 100
                      ? "text-emerald-600 dark:text-emerald-400"
                      : totalPercentage > 100
                      ? "text-red-600 dark:text-red-400"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  Current total: {totalPercentage.toFixed(0)}%{" "}
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  (Remaining: {Math.max(0, remainingPercentage).toFixed(0)}%)
                </span>
              </div>

              <form
                onSubmit={handleCategorySubmit}
                className="max-w-md mx-auto"
              >
                {/* Number input */}
                <div className="relative mb-4">
                  <input
                    type="number"
                    value={categoryPercentages[currentCategory.id]}
                    onChange={(e) =>
                      setCategoryPercentages((prev) => ({
                        ...prev,
                        [currentCategory.id]: Math.max(
                          0,
                          Math.min(100, Number(e.target.value))
                        ),
                      }))
                    }
                    className="w-full px-4 py-4 text-lg border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-gray-800 dark:text-white text-center"
                    placeholder="25"
                    min={0}
                    max={100}
                    step={1}
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-lg">
                    %
                  </span>
                </div>

                {/* 3) Slider synced with the input */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={categoryPercentages[currentCategory.id]}
                  onChange={(e) =>
                    setCategoryPercentages((prev) => ({
                      ...prev,
                      [currentCategory.id]: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-emerald-600"
                  aria-label={`${currentCategory.label} percentage`}
                />

                <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                  Step {currentCategoryIndex + 1} of {categories.length}
                </div>
                <button
                  type="submit"
                  className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  {currentCategoryIndex < categories.length - 1
                    ? "Next Category"
                    : "Review"}
                </button>
              </form>
            </div>
          )}

          {/* Step 3: Review */}
          {currentStep === "review" && (
            <div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
                Review Your Inputs
              </h3>

              <div className="space-y-6">
                {/* Total Spend */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        Total Monthly Spend
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400">
                        ${formatNumber(parsedSpend)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleEdit("spend")}
                      className="text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Edit
                    </button>
                  </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Category Breakdown
                  </h4>
                  <div className="space-y-3">
                    {categories.map((category) => (
                      <div
                        key={category.id}
                        className="flex justify-between items-center"
                      >
                        <span className="text-gray-600 dark:text-gray-400">
                          {category.label}
                        </span>
                        <div className="flex items-center gap-4">
                          <span className="text-gray-900 dark:text-white font-medium">
                            {categoryPercentages[category.id]}%
                          </span>
                          <button
                            onClick={() => handleEdit("breakdown", category.id)}
                            className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <div className="flex justify-between items-center font-semibold">
                      <span className="text-gray-900 dark:text-white">
                        Total
                      </span>
                      <span
                        className={`${
                          totalPercentage === 100
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {totalPercentage.toFixed(1)}%
                      </span>
                    </div>
                    {totalPercentage !== 100 && (
                      <p className="text-red-600 dark:text-red-400 text-sm mt-2">
                        Percentages must sum to 100%. Current total:{" "}
                        {totalPercentage.toFixed(1)}%
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 text-center">
                <button
                  onClick={handleFinalSubmit}
                  disabled={totalPercentage !== 100}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  Calculate Emissions
                </button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <svg
                className="animate-spin h-10 w-10 text-emerald-600 mb-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
              <p className="text-gray-700 dark:text-gray-300">
                Calculating emissions...
              </p>
            </div>
          )}

          {/* Step 4: Summary */}
          {currentStep === "summary" && !isLoading && (
            <div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
                Your Carbon Footprint
              </h3>

              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-8 mb-8 text-center">
                <div className="text-sm text-emerald-700 dark:text-emerald-300 mb-2">
                  Total CO₂e Emissions
                </div>
                <div className="text-5xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                  {formatNumber(totalEmissions)} kg
                </div>
                <div className="text-sm text-emerald-700 dark:text-emerald-300">
                  per month
                </div>
              </div>

              <div className="overflow-x-auto mb-8">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-600">
                      <th className="text-left py-3 font-medium text-gray-700 dark:text-gray-300">
                        Category
                      </th>
                      <th className="text-right py-3 font-medium text-gray-700 dark:text-gray-300">
                        $ Spend
                      </th>
                      <th className="text-right py-3 font-medium text-gray-700 dark:text-gray-300">
                        %
                      </th>
                      <th className="text-right py-3 font-medium text-gray-700 dark:text-gray-300">
                        CO₂e (kg)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => {
                      const d = categoryData[category.id];
                      return (
                        <tr
                          key={category.id}
                          className="border-b border-gray-100 dark:border-gray-700"
                        >
                          <td className="py-3 text-gray-600 dark:text-gray-300">
                            {category.label}
                          </td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-300">
                            ${formatNumber(d.spend)}
                          </td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-300">
                            {d.percentage.toFixed(1)}%
                          </td>
                          <td className="py-3 text-right text-gray-600 dark:text-gray-300">
                            {formatNumber(d.emissions)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/reduce"
                  className="text-emerald-600 hover:text-emerald-700 px-8 py-4 rounded-xl text-lg font-semibold border-2 border-emerald-300 dark:border-emerald-600 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 text-center"
                >
                  Learn how to reduce emissions
                </a>
                <a
                  href="/try"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 text-center"
                >
                  Try it out
                </a>
              </div>
            </div>
          )}

          {/* Demo notice */}
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-start">
              <svg
                className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Preview mode:</strong> This is a demonstration with
                sample data. Connect your real spending data to see accurate
                emissions estimates.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
