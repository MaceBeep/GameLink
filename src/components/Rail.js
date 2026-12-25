import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './Rail.css';

// A horizontally scrolling row with a section header and arrow buttons.
function Rail({ title, icon: Icon, action, children, className = '', itemWidth }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    update();
    if (typeof ResizeObserver === 'undefined' || !trackRef.current) return undefined;
    const ro = new ResizeObserver(update);
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [update]);

  const scroll = (dir) => {
    const el = trackRef.current;
    if (el && el.scrollBy) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <section className={`rail ${className}`}>
      <div className="section-head rail-head">
        <h3 className="section-title">{Icon && <Icon />}{title}</h3>
        <div className="rail-tools">
          {action}
          <button className="rail-arrow" onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Scroll ${title} left`}>
            <FaChevronLeft />
          </button>
          <button className="rail-arrow" onClick={() => scroll(1)} disabled={edges.end} aria-label={`Scroll ${title} right`}>
            <FaChevronRight />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className={`rail-track ${edges.start ? '' : 'fade-start'} ${edges.end ? '' : 'fade-end'}`}
        style={itemWidth ? { '--rail-item': itemWidth } : undefined}
        onScroll={update}
      >
        {children}
      </div>
    </section>
  );
}

export default Rail;
