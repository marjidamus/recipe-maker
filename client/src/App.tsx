import type { ReactNode } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import RecipeListPage from "./pages/RecipeListPage";
import RecipeCreatePage from "./pages/RecipeCreatePage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import RecipeEditPage from "./pages/RecipeEditPage";
import PantryPage from "./pages/PantryPage";
import AIGeneratePage from "./pages/AIGeneratePage";

const protectedPage = (element: ReactNode) => (
  <ProtectedRoute>
    <AppLayout>{element}</AppLayout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <Routes>
      {/* Public routes (Clerk catch-all) */}
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />

      {/* Protected routes */}
      <Route path="/" element={protectedPage(<RecipeListPage />)} />
      <Route path="/recipes/new" element={protectedPage(<RecipeCreatePage />)} />
      <Route path="/recipes/:id" element={protectedPage(<RecipeDetailPage />)} />
      <Route
        path="/recipes/:id/edit"
        element={protectedPage(<RecipeEditPage />)}
      />
      <Route path="/pantry" element={protectedPage(<PantryPage />)} />
      <Route path="/ai" element={protectedPage(<AIGeneratePage />)} />
    </Routes>
  );
}
