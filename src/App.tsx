import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import RulesConfiguration from "./pages/RulesConfiguration";
import TestApplication from "./pages/TestApplication";
import DataProviders from "./pages/DataProviders";
import Loans from "./pages/Loans";
import UserManagement from "./pages/UserManagement";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { FraudListPage } from "./pages/FraudListPage";
import { Layout } from "./components/Layout";
import FraudDetailPage from "./pages/FraudDetailPage";
import Applicants from "./pages/Applicants";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/rules" element={<ProtectedRoute><RulesConfiguration /></ProtectedRoute>} />
          <Route path="/test" element={<ProtectedRoute><TestApplication /></ProtectedRoute>} />
          <Route path="/providers" element={<ProtectedRoute><DataProviders /></ProtectedRoute>} />
          <Route path="/loans" element={<ProtectedRoute><Loans /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />
          <Route path="/applicants" element={<ProtectedRoute><Applicants /></ProtectedRoute>} />
          <Route path="/frauds" element={<Layout><FraudListPage /></Layout>} />
          <Route path="/frauds/:id" element={<Layout><FraudDetailPage /></Layout>} />
           <Route path="/frauds" element={<Layout><FraudListPage /></Layout>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
