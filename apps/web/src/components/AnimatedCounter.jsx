import React, { useState, useEffect } from 'react';

export default function AnimatedCounter({ end, duration = 2000, suffix = '', decimals = 0, isInteger = false }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const start = 0;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out quad
      const easeProgress = progress * (2 - progress);
      const current = easeProgress * (end - start) + start;
      setValue(current);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setValue(end);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  if (isInteger) {
    return <span>{Math.floor(value).toLocaleString()}{suffix}</span>;
  }
  return <span>{value.toFixed(decimals)}{suffix}</span>;
}
