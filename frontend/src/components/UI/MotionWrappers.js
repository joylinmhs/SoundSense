import { motion } from 'framer-motion';

export const pageVariants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export const pageTransition = {
  duration: 0.4,
  ease: [0.43, 0.13, 0.23, 0.96]
};

export const AnimatedPage = ({ children }) => (
  <motion.div
    initial="initial"
    animate="animate"
    exit="exit"
    variants={pageVariants}
    transition={pageTransition}
    style={{ width: '100%', height: '100%' }}
  >
    {children}
  </motion.div>
);

export const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export const AnimatedCard = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial="initial"
    animate="animate"
    variants={cardVariants}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    whileHover={{ y: -5, boxShadow: "0 15px 35px rgba(0,0,0,0.1)" }}
    className={className}
  >
    {children}
  </motion.div>
);

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};
