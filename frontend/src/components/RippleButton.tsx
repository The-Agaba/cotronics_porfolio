import React, { useRef } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: React.ReactNode;
  to?: string;
  href?: string;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export const RippleButton: React.FC<Props> = ({
  children,
  to,
  href,
  type = 'button',
  variant = 'primary',
  className = '',
  onClick,
  disabled,
}) => {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  const handleMouse = (e: React.MouseEvent<HTMLElement>) => {
    if (!spanRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    spanRef.current.style.left = `${e.clientX - rect.left}px`;
    spanRef.current.style.top = `${e.clientY - rect.top}px`;
  };

  const baseClass = `${variant === 'secondary' ? 'default-btn-two' : 'default-btn'} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClass} onClick={onClick} onMouseEnter={handleMouse} onMouseLeave={handleMouse}>
        {children}
        <span ref={spanRef} className="ripple-span" />
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={baseClass} onClick={onClick} onMouseEnter={handleMouse} onMouseLeave={handleMouse}>
        {children}
        <span ref={spanRef} className="ripple-span" />
      </a>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={baseClass}
      onMouseEnter={handleMouse}
      onMouseLeave={handleMouse}
    >
      {children}
      <span ref={spanRef} className="ripple-span" />
    </button>
  );
};
