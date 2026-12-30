import { useEffect, useState } from "react";
import TodoSection from "./components/TodoSection";
import Footer from "./components/Footer";
import { assetPath } from "./utils/assetPath";

function App() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.body.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <>
      <div aria-hidden="true">
        <img
          src={assetPath(`bg-desktop-${isDark ? "dark" : "light"}.jpg`)}
          className="hero-img"
          alt=""
        />
      </div>
      <main>
        <div className="container">
          <div className="header">
            <h1>TODO</h1>
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={
                isDark ? "Switch to light theme" : "Switch to dark theme"
              }
            >
              <img
                src={assetPath(`icon-${isDark ? "sun" : "moon"}.svg`)}
                alt=""
              />
            </button>
          </div>
          <TodoSection />
        </div>
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
}

export default App;
