// Adapted from Galahhad's MIT-licensed Uiverse search-label input.
// Source and attribution: content/references/libraries/LIBRARIES.md.
import { useEffect, useRef, useState } from "react";
import { Button } from "antd";
import { CloseOutlined, SearchOutlined } from "@ant-design/icons";

export default function DashboardSearch({onSearch}) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  useEffect(() => {
    const shortcut = event => {
      if (event.defaultPrevented || event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.("input, textarea, select, [contenteditable=true]")) return;
      const dialogOpen = [...document.querySelectorAll('[role="dialog"], [aria-modal="true"]')].some(element => element.getClientRects().length && getComputedStyle(element).visibility !== "hidden");
      if (dialogOpen) return;
      event.preventDefault(); input.current?.focus();
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return <form className="pn-dashboard-search" role="search" onSubmit={event => {event.preventDefault(); onSearch(query.trim());}}>
    <label className="pn-uiverse-search"><SearchOutlined aria-hidden="true"/><input ref={input} aria-label="Search products" placeholder="Find rice, coffee, household essentials…" value={query} onChange={event => setQuery(event.target.value)}/>{query ? <button type="button" aria-label="Clear search" onClick={() => {setQuery(""); input.current?.focus();}}><CloseOutlined/></button> : <kbd aria-hidden="true">/</kbd>}</label>
    <Button type="primary" htmlType="submit">Search products</Button>
  </form>;
}
