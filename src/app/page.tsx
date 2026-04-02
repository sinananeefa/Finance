"use client"

import { useState } from "react";
import { useFinanceData } from "@/hooks/use-finance-data";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { ChartsSection } from "@/components/dashboard/charts-section";
import { TransactionTable } from "@/components/dashboard/transaction-table";
import { InsightsPanel } from "@/components/dashboard/insights-panel";
import { TransactionDialog } from "@/components/dashboard/transaction-dialog";
import { Transaction } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  LayoutDashboard, 
  ListOrdered, 
  Lightbulb, 
  UserCircle, 
  ShieldCheck, 
  ShieldAlert,
  Menu,
  X
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function ZenFinDashboard() {
  const {
    transactions,
    filteredTransactions,
    summary,
    role,
    setRole,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,
    addTransaction,
    editTransaction,
    deleteTransaction,
  } = useFinanceData();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const handleAdd = () => {
    setEditingTransaction(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setIsDialogOpen(true);
  };

  const handleSave = (data: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      editTransaction(editingTransaction.id, data);
    } else {
      addTransaction(data);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-primary">ZenFin</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-card rounded-full border shadow-sm">
              {role === 'Admin' ? (
                <ShieldCheck className="h-4 w-4 text-accent" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-muted-foreground" />
              )}
              <Label htmlFor="role-switch" className="text-xs font-semibold cursor-pointer select-none">
                {role} Mode
              </Label>
              <Switch
                id="role-switch"
                checked={role === 'Admin'}
                onCheckedChange={(checked) => setRole(checked ? 'Admin' : 'Viewer')}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                <UserCircle className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-foreground">Financial Overview</h2>
              <p className="text-muted-foreground mt-1">Monitor your wealth and spending patterns at a glance.</p>
            </div>
            <TabsList className="bg-muted p-1 rounded-xl w-full sm:w-auto">
              <TabsTrigger value="overview" className="flex-1 sm:flex-none gap-2 rounded-lg">
                <LayoutDashboard className="h-4 w-4" /> Overview
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex-1 sm:flex-none gap-2 rounded-lg">
                <ListOrdered className="h-4 w-4" /> Transactions
              </TabsTrigger>
              <TabsTrigger value="insights" className="flex-1 sm:flex-none gap-2 rounded-lg">
                <Lightbulb className="h-4 w-4" /> Insights
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-8">
            <SummaryCards summary={summary} />
            <ChartsSection transactions={transactions} />
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-none shadow-sm p-6 bg-card flex flex-col justify-center items-center text-center space-y-4">
                <div className="p-3 bg-accent/10 rounded-full">
                  <Lightbulb className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Ready for insights?</h3>
                  <p className="text-sm text-muted-foreground">Jump over to the insights tab to see how you can optimize your finances.</p>
                </div>
                <Button variant="outline" onClick={() => setActiveTab("insights")}>View Insights</Button>
              </Card>
              <Card className="border-none shadow-sm p-6 bg-card flex flex-col justify-center items-center text-center space-y-4">
                <div className="p-3 bg-primary/10 rounded-full">
                  <ListOrdered className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Manage Transactions</h3>
                  <p className="text-sm text-muted-foreground">Detailed history of all your recent activity.</p>
                </div>
                <Button variant="outline" onClick={() => setActiveTab("transactions")}>History</Button>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-4">
            <TransactionTable
              transactions={filteredTransactions}
              role={role}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filterType={filterType}
              setFilterType={setFilterType}
              onAdd={handleAdd}
              onEdit={handleEdit}
              onDelete={deleteTransaction}
            />
          </TabsContent>

          <TabsContent value="insights" className="space-y-8">
            <InsightsPanel transactions={transactions} />
          </TabsContent>
        </Tabs>
      </main>

      <TransactionDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSave}
        editData={editingTransaction}
      />
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border bg-card text-card-foreground shadow-sm ${className}`}>
      {children}
    </div>
  );
}
