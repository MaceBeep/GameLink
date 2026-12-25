import React, { useEffect } from 'react';

// Shared framer-motion variants for staggered sections inside pages.
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

// Page wrapper: starts each new page at the top and fades it in with a CSS animation.
// There is no exit animation, so the next page appears the moment you click.
function PageMotion({ className = 'page', children }) {
  // Query-string changes keep their scroll position; only a new page resets it.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return <div className={`${className} page-enter`}>{children}</div>;
}

export default PageMotion;
