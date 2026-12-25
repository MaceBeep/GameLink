import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './Rail.css';

// A horizontally scrolling row with a section header and arrow buttons.
// lazy: render the cards only once the row comes within a screen of the viewport, so long
// pages (the library has 20+ rows) don't build hundreds of cards up front.
function Rail({ title, icon: Icon, action, children, className = '', style, itemWidth, lazy = false }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [near, setNear] = useState(!lazy);
  const count = React.Children.count(children);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    if (near) return undefined;
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: '700px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Re-check the arrows when cards appear or the row's content changes.
  useEffect(() => { update(); }, [near, count, update]);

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
    <section className={`rail ${className}`} style={style}>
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
        className={`rail-track ${edges.start ? '' : 'fade-start'} ${edges.end ? '' : 'fade-end'} ${near ? '' : 'is-pending'}`}
        style={itemWidth ? { '--rail-item': itemWidth } : undefined}
        onScroll={update}
      >
        {near ? children : null}
      </div>
    </section>
  );
}

export default Rail;
