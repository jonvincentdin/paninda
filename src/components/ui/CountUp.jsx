// Count-only adaptation of React Bits CountUp by David Haz.
// Source and MIT + Commons Clause notice: references/libraries/ and LIBRARIES.md.
import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

export default function CountUp({value, currency = false}) {
  const node = useRef(null);
  const previous = useRef(0);
  const visible = useInView(node, {once: true});
  const reduced = useReducedMotion();
  const format = number => new Intl.NumberFormat("en-PH", currency ? {style: "currency", currency: "PHP", maximumFractionDigits: 2} : {maximumFractionDigits: 0}).format(number);
  useEffect(() => {
    const formatValue = number => new Intl.NumberFormat("en-PH", currency ? {style: "currency", currency: "PHP", maximumFractionDigits: 2} : {maximumFractionDigits: 0}).format(number);
    if (!visible || reduced) {
      if (node.current) node.current.textContent = formatValue(value);
      return;
    }
    const controls = animate(previous.current, value, {duration: 0.5, ease: [0.22, 1, 0.36, 1], onUpdate: number => {if (node.current) node.current.textContent = formatValue(number);}});
    previous.current = value;
    return () => controls.stop();
  }, [value, currency, visible, reduced]);
  return <span><span className="pn-visually-hidden">{format(value)}</span><span ref={node} aria-hidden="true">{format(value)}</span></span>;
}
