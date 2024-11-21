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
      className="w-full"
    >
      <TabView 
        pt={{
          root: { className: 'border-none' },
          nav: { className: 'justify-start border-none mb-1' },
          inkbar: { className: 'bg-primary h-1 rounded-full' },
          navContent: { className: 'border-none' },
          tab: { className: 'text-gray-600' },
        }}
      >
        {children}
      </TabView>
    </motion.div>
  );
}