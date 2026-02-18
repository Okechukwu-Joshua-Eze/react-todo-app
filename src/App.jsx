import { Routes, Route } from "react-router-dom";
import { Suspense } from "react";
import TodosPage from "./pages/TodosPage";
import TodoDetailsPage from "./pages/TodoDetailsPage";
import NotFound from "./pages/NotFound";
import ErrorTest from "./pages/ErrorTest";
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<p style={{ textAlign: "center", marginTop: 40 }}>Loading...</p>}>
        <Routes>
          <Route path="/" element={<TodosPage />} />
          <Route path="/todos/:id" element={<TodoDetailsPage />} />
          <Route path="/error-test" element={<ErrorTest />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
;

