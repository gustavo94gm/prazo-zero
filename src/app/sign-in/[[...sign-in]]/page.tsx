"use client";
import Image from 'next/image'
import * as Clerk from '@clerk/elements/common'
import * as SignIn from '@clerk/elements/sign-in'
import { FaGoogle, FaMicrosoft } from 'react-icons/fa';

export default function Page() {
  return (
    <div className='flex'>
      <div className='w-[50%] items-center flex justify-center shadow-gray-950 shadow-2xl'>
        <Image
          className='w-[10rem] h-[10rem] object-contain'
          src='/calendario.svg'
          alt='Logo sistema Prazo-zero'
          width={1920}
          height={1080}
        />
        <Image
          className='w-[10rem] h-[10rem] object-contain mb-8'
          src='/nome.svg'
          alt='Logo sistema Prazo-zero'
          width={1920}
          height={1080}
        />
      </div>
      <div className='h-screen w-[50%] flex justify-center items-center content-center'>
        <div className="flex items-center bg-white px-4 sm:justify-center">
          <SignIn.Root>
            <SignIn.Step
              name="start"
              className="space-y-6 rounded-2xl sm:w-96 sm:px-8"
            >
              <header className="text-center">
                <h1 className="mt-4 text-xl font-medium tracking-tight text-neutral-950">
                  Faça seu login
                </h1>
              </header>
              <Clerk.GlobalError className="block text-sm text-red-600" />
              <Clerk.Field name="identifier">
                <Clerk.Label className="sr-only">Email</Clerk.Label>
                <Clerk.Input
                  type="email"
                  required
                  placeholder="Email"
                  className="w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600"
                />
                <Clerk.FieldError className="mt-2 block text-xs text-red-600" />
              </Clerk.Field>
              <SignIn.Action
                submit
                className="relative w-full rounded-md bg-[#10b981] bg-gradient-to-b py-1.5 text-sm font-medium text-white shadow-[0_1px_1px_0_theme(colors.white/10%)_inset,0_1px_2.5px_0_theme(colors.black/36%)] outline-none before:absolute before:inset-0 before:rounded-md before:bg-white/10 before:opacity-0 hover:before:opacity-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-white/60 active:before:opacity-0"
              >
                Continuar
              </SignIn.Action>
              <div className="rounded-xl bg-neutral-100 p-5">
                <p className="mb-4 text-center text-sm/5 text-neutral-500">
                  Caso preferir, pode fazer login com esses serviços
                </p>
                <div className="space-y-2">
                  <Clerk.Connection
                    name="google"
                    className="flex w-full items-center justify-center gap-x-3 rounded-md bg-gradient-to-b from-white to-neutral-50 px-2 py-1.5 text-sm font-medium text-neutral-950 shadow outline-none ring-1 ring-black/5 hover:to-neutral-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-neutral-950/60"
                  >
                    <Clerk.Loading scope="provider:google">
                      {(isLoading) => (isLoading ? 'Carregando...' : <><Clerk.Icon /> Login com Google</>)}
                    </Clerk.Loading>
                  </Clerk.Connection>
                  <Clerk.Connection
                    name="microsoft"
                    className="flex w-full items-center justify-center gap-x-3 rounded-md bg-gradient-to-b from-white to-neutral-50 px-2 py-1.5 text-sm font-medium text-neutral-950 shadow outline-none ring-1 ring-black/5 hover:to-neutral-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-neutral-950/60"
                  >
                    <Clerk.Loading scope="provider:microsoft">
                      {(isLoading) => (isLoading ? 'Carregando...' : <><Clerk.Icon /> Login com Microsoft</>)}
                    </Clerk.Loading>
                  </Clerk.Connection>
                </div>
              </div>
              <p className="text-center text-sm text-neutral-500">
                Don&apos;t have an account?{' '}
                <a
                  href="#"
                  className="rounded px-1 py-0.5 text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:bg-neutral-100"
                >
                  Sign up
                </a>
              </p>
            </SignIn.Step>
            <SignIn.Step
              name="verifications"
              className="w-full space-y-6 rounded-2xl px-4 py-10 sm:w-96 sm:px-8"
            >
              <SignIn.Strategy name="email_code">
                <header className="text-center bg-red-800">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 40 40"
                    className="mx-auto size-10"
                  >
                    <mask id="a" width="40" height="40" x="0" y="0" maskUnits="userSpaceOnUse">
                      <circle cx="20" cy="20" r="20" fill="#D9D9D9" />
                    </mask>
                    <g fill="#0A0A0A" mask="url(#a)">
                      <path d="M43.5 3a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46V2ZM43.5 8a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46V7ZM43.5 13a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1ZM43.5 18a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1ZM43.5 23a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1ZM43.5 28a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1ZM43.5 33a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1ZM43.5 38a.5.5 0 0 0 0-1v1Zm0-1h-46v1h46v-1Z" />
                      <path d="M27 3.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM25 8.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM23 13.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM21.5 18.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM20.5 23.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM22.5 28.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM25 33.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2ZM27 38.5a1 1 0 1 0 0-2v2Zm0-2h-46v2h46v-2Z" />
                    </g>
                  </svg>
                  <h1 className="mt-4 text-xl font-medium tracking-tight text-neutral-950">
                    Verify email code
                  </h1>
                </header>
                <Clerk.GlobalError className="block text-sm text-red-600" />
                <Clerk.Field name="code">
                  <Clerk.Label className="sr-only">Email code</Clerk.Label>
                  <Clerk.Input
                    type="otp"
                    required
                    placeholder="Email code"
                    className="w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600"
                  />
                  <Clerk.FieldError className="mt-2 block text-xs text-red-600" />
                </Clerk.Field>
                <SignIn.Action
                  submit
                  className="relative w-full rounded-md bg-neutral-600 bg-gradient-to-b from-neutral-500 to-neutral-600 py-1.5 text-sm text-white shadow-[0_1px_1px_0_theme(colors.white/10%)_inset,0_1px_2.5px_0_theme(colors.black/36%)] outline-none ring-1 ring-inset ring-neutral-600 before:absolute before:inset-0 before:rounded-md before:bg-white/10 before:opacity-0 hover:before:opacity-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:bg-neutral-600 active:text-white/60 active:before:opacity-0"
                >
                  Continue
                </SignIn.Action>
              </SignIn.Strategy>
              <p className="text-center text-sm text-neutral-500">
                Don&apos;t have an account?{' '}
                <a
                  href="#"
                  className="rounded px-1 py-0.5 text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:bg-neutral-100"
                >
                  Sign up
                </a>
              </p>
            </SignIn.Step>
          </SignIn.Root>
        </div>
      </div>
    </div>
  )
}