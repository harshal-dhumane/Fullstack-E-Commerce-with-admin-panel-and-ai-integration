import { forwardRef } from "react";
import { motion } from "framer-motion";

const MotionButton = forwardRef(function MotionButton(
  { children, className = "", whileTap, transition, ...props },
  ref
) {
  return (
    <motion.button
      ref={ref}
      whileTap={whileTap ?? { scale: 0.97 }}
      transition={transition ?? { type: "spring", stiffness: 420, damping: 24 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
});

export default MotionButton;
