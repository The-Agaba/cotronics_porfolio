import React from 'react';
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
  const handleMouse = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--fill-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--fill-y', `${e.clientY - rect.top}px`);
  };

  const baseClass = `${variant === 'secondary' ? 'default-btn-two' : 'default-btn'} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClass} onClick={onClick} onMouseEnter={handleMouse}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={baseClass} onClick={onClick} onMouseEnter={handleMouse}>
        {children}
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
    >
      {children}
    </button>
  );
};
