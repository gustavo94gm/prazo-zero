"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const tabContentVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export default function AuthTabs() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("signin");

  useEffect(() => {
    // Verificar se deve abrir a aba de sign-up
    const tab = searchParams.get("tab");
    if (tab === "signup") {
      setActiveTab("signup");
    }
  }, [searchParams]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 rounded-3xl">
          <TabsTrigger
            value="signin"
            className="text-base font-bold rounded-2xl"
          >
            Sou cliente
          </TabsTrigger>
          <TabsTrigger
            value="signup"
            className="text-base font-bold rounded-2xl"
          >
            Quero ser cliente
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key="signin"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <TabsContent value="signin" className="mt-6">
              <SignInForm />
            </TabsContent>
          </motion.div>

          <motion.div
            key="signup"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <TabsContent value="signup" className="mt-6">
              <SignUpForm />
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </motion.div>
  );
}
