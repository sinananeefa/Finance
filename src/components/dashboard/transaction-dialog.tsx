"use client"

import { useState, useEffect } from "react";
import { Transaction, TransactionType } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { categorizeTransaction } from "@/ai/flows/transaction-categorization-flow";

interface TransactionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  editData?: Transaction | null;
}

export function TransactionDialog({
  isOpen,
  onClose,
  onSave,
  editData,
}: TransactionDialogProps) {
  const [formData, setFormData] = useState<Omit<Transaction, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    description: "",
    amount: 0,
    category: "",
    type: "expense",
  });
  const [isCategorizing, setIsCategorizing] = useState(false);

  useEffect(() => {
    if (editData) {
      setFormData({
        date: editData.date,
        description: editData.description,
        amount: editData.amount,
        category: editData.category,
        type: editData.type,
      });
    } else {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        description: "",
        amount: 0,
        category: "",
        type: "expense",
      });
    }
  }, [editData, isOpen]);

  const handleAiSuggest = async () => {
    if (!formData.description) return;
    setIsCategorizing(true);
    try {
      const result = await categorizeTransaction({ description: formData.description });
      setFormData(prev => ({ ...prev, category: result.categorySuggestion }));
    } catch (error) {
      console.error("AI Suggestion failed", error);
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{editData ? "Edit Transaction" : "New Transaction"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">Type</Label>
            <div className="col-span-3">
              <Select 
                value={formData.type} 
                onValueChange={(v: TransactionType) => setFormData(prev => ({ ...prev, type: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Desc</Label>
            <div className="col-span-3 space-y-2">
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Amazon, Salary, etc."
                required
              />
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                className="w-full text-xs"
                onClick={handleAiSuggest}
                disabled={!formData.description || isCategorizing}
              >
                {isCategorizing ? "Categorizing..." : "✨ AI Suggest Category"}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Category</Label>
            <Input
              id="category"
              className="col-span-3"
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              placeholder="Groceries, Rent, etc."
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Amount</Label>
            <Input
              id="amount"
              type="number"
              className="col-span-3"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
              step="0.01"
              min="0"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">Date</Label>
            <Input
              id="date"
              type="date"
              className="col-span-3"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
