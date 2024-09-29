import React from "react";
import { Button } from "primereact/button";
import {
  ClerkProvider,
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton
} from '@clerk/nextjs'
import Home from "./home/page";

export default function page() {

  return (
    <div>
      <Home />
    </div>
  )
}