import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function PageMotion({ className = 'page', children }) {
  // Each new page starts at the top (query-string changes keep their scroll position).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export default PageMotion;
