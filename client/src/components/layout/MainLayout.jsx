import { Outlet } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import PageTransition from "../shared/PageTransition";
import ToastViewport from "../shared/ToastViewport";

function MainLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-transparent transition-colors duration-300">
      <ToastViewport />
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AnimatePresence mode="wait">
          <PageTransition pageKey={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default MainLayout;
