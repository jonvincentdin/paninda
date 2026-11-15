import { useContext } from "react";
import { Button } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { ThemeContext } from "./theme-context.js";

export default function ThemeToggle() {
  const {dark, toggle} = useContext(ThemeContext);
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return <Button type="text" className="pn-theme-toggle" aria-label={label} aria-pressed={dark} title={label} icon={dark ? <SunOutlined/> : <MoonOutlined/>} onClick={toggle}/>;
}
