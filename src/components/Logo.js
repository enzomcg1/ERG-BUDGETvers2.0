import React from 'react';
import './Logo.css';

const Logo = ({ size = 'medium', className = '' }) => {
  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return 'logo-small';
      case 'medium':
        return 'logo-medium';
      case 'large':
        return 'logo-large';
      case 'xlarge':
        return 'logo-xlarge';
      default:
        return 'logo-medium';
    }
  };

  return (
    <div className={`logo-container ${getSizeClass()} ${className}`}>
      <img
        src="/logo/logo-erg.png"
        alt="ERG Logo"
        className="logo-image"
      />
    </div>
  );
};

export default Logo; 