import React from "react";
import { Button } from "primereact/button";
import {
  ClerkProvider,
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton
} from '@clerk/nextjs'

export default function page() {

  return (
    <div className="flex">
      <Button label="Submit" />
      <h1>jd8iqwhjf8qwhf8qwhf8qhfqwhf8</h1>
      <div className="ml-auto p-4">
        <UserButton />
      </div>
    </div>
  )
}