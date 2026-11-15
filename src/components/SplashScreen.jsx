import { Button } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useEffect } from "react";
import Brand from "./Brand.jsx";
export default function SplashScreen({ onContinue }) {
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(onContinue, reduced ? 250 : 1800);
    return () => window.clearTimeout(timer);
  }, [onContinue]);
  return (
    <main className="pn-splash" id="pn-main" tabIndex={-1}>
      <div className="pn-splash-center">
        <h1>
          <Brand />
        </h1>
        <p>Your neighborhood, a little closer.</p>
        <div className="pn-splash-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <footer>
        <span>A little closer to home.</span>
        <Button type="link" onClick={onContinue}>
          Continue to sign in <ArrowRightOutlined />
        </Button>
      </footer>
    </main>
  );
}
