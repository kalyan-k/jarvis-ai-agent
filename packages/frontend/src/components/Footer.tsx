import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 text-center text-foreground-muted text-sm border-t border-glass-darker glass rounded-t-xl">
      <p>J.A.R.V.I.S. Artificial Intelligence System &copy; {new Date().getFullYear()}</p>
      <p className="text-xs opacity-50 mt-1">Stark Industries Protocol</p>
    </footer>
  );
};

export default Footer;
