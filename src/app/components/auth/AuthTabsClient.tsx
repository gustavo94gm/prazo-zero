
"use client";

import { TabView } from 'primereact/tabview';
import { motion } from 'framer-motion';

interface AuthTabsClientProps {
  children: React.ReactNode;
}

export default function AuthTabsClient({ children }: AuthTabsClientProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full mx-auto bg-white rounded-xl shadow-lg p-6"
    >
      <TabView 
        className="border-none"
        pt={{
          root: { className: 'border-none' },
          nav: { className: 'border-none gap-4 justify-center mb-8' },
          inkbar: { className: 'bg-primary h-1 rounded-full' },
          navContent: { className: 'border-none' }
        }}
      >
        {children}
      </TabView>
    </motion.div>
  );
}