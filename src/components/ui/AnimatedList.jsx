// Adapted from Unlumen UI's free Animated List registry component.
// Retained as part of this application; see content/references/libraries/LIBRARIES.md.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export default function AnimatedList({items, renderItem, maxVisible = 5, className = ""}) {
  const reduced = useReducedMotion();
  return <div className={`pn-animated-list ${className}`}>
    <AnimatePresence mode="popLayout" initial={false}>
      {items.slice(0, maxVisible).map((item, index) => <motion.div key={item.id} layout={!reduced} initial={reduced ? false : {opacity: 0, y: -8}} animate={{opacity: 1, y: 0}} exit={reduced ? undefined : {opacity: 0, y: -8}} transition={{duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1]}}>{renderItem(item, index)}</motion.div>)}
    </AnimatePresence>
  </div>;
}
