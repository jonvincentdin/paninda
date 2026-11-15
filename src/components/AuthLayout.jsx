import { useEffect, useRef } from "react";
import { Button } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import ThemeToggle from "./ThemeToggle.jsx";
import Brand from "./Brand.jsx";
export default function AuthLayout({
  title,
  description,
  onNavigate,
  children,
}) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title]);
  return (
    <div className="pn-auth-screen">
      <header className="pn-auth-header">
        <button
          className="pn-brand-button"
          aria-label="Paninda welcome"
          onClick={() => onNavigate("splash")}
        >
          <Brand />
        </button>
        <div className="pn-auth-header-actions"><ThemeToggle/>
        <Button className="pn-auth-browse" aria-label="Browse stores" type="text" onClick={() => onNavigate("home")}>
          Browse stores <ArrowRightOutlined />
        </Button></div>
      </header>
      <main className="pn-auth-page" id="pn-main" tabIndex={-1}>
        <div className="pn-auth-page-form">
          <h1 ref={heading} tabIndex={-1}>
            {title}
          </h1>
          <p className="pn-auth-description">{description}</p>
          {children}
        </div>
        <aside className="pn-auth-story">
          <div className="pn-shop-scene" aria-hidden="true">
            <div className="pn-scene-roof" />
            <div className="pn-scene-awning">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="pn-scene-front">
              <span>paninda</span>
              <div className="pn-scene-window">
                <i />
                <i />
                <i />
              </div>
              <div className="pn-scene-door" />
            </div>
          </div>
          <div>
            <h2>
              A familiar store.
              <br />A simpler everyday.
            </h2>
            <p>
              Find the things you need, from the people who make your
              neighborhood feel like home.
            </p>
          </div>
          <span>Rooted in your neighborhood.</span>
        </aside>
      </main>
      <footer className="pn-auth-footer">
        <span>Paninda</span>
        <span>Your neighborhood, a little closer.</span>
      </footer>
    </div>
  );
}
