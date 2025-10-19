import { motion } from 'framer-motion';

export const Logo = ({ size = 'default' }: { size?: 'default' | 'large' }) => {
  const dimensions = size === 'large' ? 'w-16 h-16' : 'w-10 h-10';
  const iconSize = size === 'large' ? 32 : 20;
  
  return (
    <div className={`${dimensions} rounded-xl gradient-primary flex items-center justify-center relative overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.3)]`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
      <svg 
        width={iconSize} 
        height={iconSize} 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10"
      >
        <path 
          d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" 
          fill="currentColor"
          className="text-primary-foreground"
        />
        <motion.path 
          d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" 
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            repeatType: "loop",
            ease: "easeInOut"
          }}
        />
      </svg>
    </div>
  );
};
