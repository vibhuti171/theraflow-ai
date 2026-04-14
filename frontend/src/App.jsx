import "./index.css";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Progress from "./pages/Progress";
import ExerciseRunner from "./pages/ExerciseRunner";
import LoginPage from "./pages/Login";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./lib/AuthContext";
import Physiotherapy from "./pages/Physiotherapy";
import PhysioProgress from "./pages/PhysioProgress";
import PhysioExerciseSelect from "./pages/PhysioExerciseSelect";
import LegMarching from "./pages/LegMarching";
import LegMarchingProgress from "./pages/LegMarchingProgress";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#1a1343] to-[#17153B] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-400"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/progress" 
          element={
            <ProtectedRoute>
              <Progress />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/exercise/:id" 
          element={
            <ProtectedRoute>
              <ExerciseRunner />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/physiotherapy" 
          element={
            <ProtectedRoute>
              <Physiotherapy />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/physio-exercise-select" 
          element={
            <ProtectedRoute>
              <PhysioExerciseSelect />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/physio-progress" 
          element={
            <ProtectedRoute>
              <PhysioProgress />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/leg-marching" 
          element={
            <ProtectedRoute>
              <LegMarching />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/leg-marching-progress" 
          element={
            <ProtectedRoute>
              <LegMarchingProgress />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
