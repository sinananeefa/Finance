"use client"

import { useState, useMemo } from "react";
import { Transaction } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Lightbulb } from "lucide-react";
import { explainSpendingInsights } from "@/ai/flows/insight-explanation-flow";

interface InsightsPanelProps {
  transactions: Transaction[];
}

export function InsightsPanel({ transactions }: InsightsPanelProps) {
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const stats = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categories: Record<string, number> = {};
    expenses.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const highest = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    
    // Simple monthly comparison
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const currentMonthSpending = expenses
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthSpending = expenses
      .filter(t => {
        const d = new Date(t.date);
        const lm = currentMonth === 0 ? 11 : currentMonth - 1;
        const ly = currentMonth === 0 ? currentYear - 1 : currentYear;
        return d.getMonth() === lm && d.getFullYear() === ly;
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const diff = currentMonthSpending - lastMonthSpending;
    const percent = lastMonthSpending === 0 ? 0 : Math.abs((diff / lastMonthSpending) * 100);
    const comparisonText = diff > 0 
      ? `Spending increased by ${percent.toFixed(1)}% compared to last month.`
      : `Spending decreased by ${percent.toFixed(1)}% compared to last month.`;

    return {
      highest: highest ? `${highest[0]} ($${highest[1].toFixed(2)})` : "None",
      comparison: comparisonText,
      totalCount: transactions.length,
      averageExpense: expenses.length > 0 ? (expenses.reduce((s, e) => s + e.amount, 0) / expenses.length).toFixed(2) : "0"
    };
  }, [transactions]);

  const handleGenerateAiInsight = async () => {
    setLoading(true);
    try {
      const result = await explainSpendingInsights({
        highestSpendingCategory: stats.highest,
        monthlyComparison: stats.comparison,
        otherObservations: `Total of ${stats.totalCount} transactions analyzed. Average expense is $${stats.averageExpense}.`
      });
      setAiExplanation(result.explanation);
    } catch (error) {
      console.error("Failed to generate AI insight", error);
      setAiExplanation("Sorry, I couldn't generate insights right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Highest Spending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold truncate">{stats.highest}</div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Monthly Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{stats.comparison}</div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Average Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">${stats.averageExpense}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-primary text-primary-foreground border-none shadow-md overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Sparkles className="h-24 w-24" />
        </div>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Financial Advisor
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 relative z-10">
          {aiExplanation ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
              <p className="text-primary-foreground/90 italic leading-relaxed">
                "{aiExplanation}"
              </p>
              <Button 
                variant="secondary" 
                size="sm" 
                className="bg-accent text-accent-foreground hover:bg-accent/90 border-none"
                onClick={() => setAiExplanation(null)}
              >
                Clear Insight
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-primary-foreground/80 max-w-lg">
                Get a personalized analysis of your spending habits and actionable financial tips powered by ZenFin AI.
              </p>
              <Button 
                variant="secondary" 
                className="bg-white text-primary hover:bg-white/90"
                onClick={handleGenerateAiInsight}
                disabled={loading}
              >
                {loading ? "Analyzing Patterns..." : "Generate AI Insight"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
