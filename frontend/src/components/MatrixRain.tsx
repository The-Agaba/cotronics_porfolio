import React, { useMemo } from 'react';

const glyphs = ['0', '1'];

export const MatrixRain: React.FC = () => {
  const columns = useMemo(
    () => Array.from({ length: 18 }, (_, column) => ({
      key: column,
      delay: `${(column % 7) * -0.8}s`,
      duration: `${8 + (column % 5)}s`,
      content: Array.from({ length: 18 }, (_, index) => glyphs[(column + index) % glyphs.length]).join(' '),
    })),
    [],
  );

  return (
    <div className="matrix-rain" aria-hidden="true">
      {columns.map((column) => (
        <span
          key={column.key}
          className="matrix-rain-column"
          style={{ animationDelay: column.delay, animationDuration: column.duration }}
        >
          {column.content}
        </span>
      ))}
    </div>
  );
};
