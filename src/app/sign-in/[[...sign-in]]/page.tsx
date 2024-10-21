"use client";
import Image from 'next/image';
import * as Clerk from '@clerk/elements/common';
import * as SignIn from '@clerk/elements/sign-in';
import { AnimatePresence, motion } from 'framer-motion';
import * as Typography from '@/app/components/Typography';

export default function Page() {
  return (
    <div className='flex max-sm:flex-col'>
      <div className='md:w-[50%] items-center flex justify-center shadow-gray-600 shadow-xl'>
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
      <div className='h-screen md:w-[50%] flex justify-center items-center content-center'>
        <div className="flex items-center rounded-xl shadow-gray-600 shadow-md px-4 sm:justify-center p-10">
          <SignIn.Root>
            <SignIn.Step name="start" className='flex flex-col'>
              <Typography.H2 className='text-center mb-5'>Entre em sua conta</Typography.H2>

              <Clerk.Field name="identifier" className='flex flex-col px-5'>
                <Clerk.Label className='pl-[0.3rem]'>Email</Clerk.Label>
                <Clerk.Input placeholder='exemplo@gmail.com' type='email' className='w-full shadow-[0_10px_60px_-5px_rgba(0,0,0,0.3)] px-[0.5rem] rounded-md h-[2rem] border-green-600 border-[1px] shadow-[#10b981] my-1' />
                <Clerk.FieldError />
              </Clerk.Field>
              <div className='flex items-center justify-center'>
                <SignIn.Action submit className='mt-4 w-[84%] rounded-md bg-[#393a41] text-white'><Typography.P>Continue</Typography.P></SignIn.Action>
              </div>
              <div className="p-5">
                <p className="mb-4 pl-[0.3rem] text-center text-sm/5 text-neutral-500">
                  Caso preferir, pode fazer login com esses serviços
                </p>
                <div className="space-y-2">
                  <Clerk.Connection
                    name="google"
                    className="flex w-full items-center justify-center gap-x-3 rounded-md bg-gradient-to-b from-white to-neutral-50 px-2 py-1.5 text-sm font-medium text-neutral-950 shadow outline-none ring-1 ring-black/5 hover:to-neutral-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-neutral-950/60"
                  >
                    <Clerk.Loading scope="provider:google">
                      {(isLoading) => (isLoading ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '1rem' }}></i>Carregando...</> : <><Clerk.Icon /> Login com Google</>)}
                    </Clerk.Loading>
                  </Clerk.Connection>
                  <Clerk.Connection
                    name="microsoft"
                    className="flex w-full items-center justify-center gap-x-3 rounded-md bg-gradient-to-b from-white to-neutral-50 px-2 py-1.5 text-sm font-medium text-neutral-950 shadow outline-none ring-1 ring-black/5 hover:to-neutral-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-neutral-950/60"
                  >
                    <Clerk.Loading scope="provider:microsoft">
                      {(isLoading) => (isLoading ? <><i className="pi pi-spin pi-spinner" style={{ fontSize: '1rem' }}></i>Carregando...</> : <><Clerk.Icon /> Login com Microsoft</>)}
                    </Clerk.Loading>
                  </Clerk.Connection>
                </div>
              </div>
            </SignIn.Step>

            <SignIn.Step name="verifications">
              <SignIn.Strategy name="email_code">
                <h1>Check your email</h1>
                <p>
                  We sent a code to <SignIn.SafeIdentifier />.
                </p>

                <Clerk.Field name="code">
                  <Clerk.Label>Email code</Clerk.Label>
                  <Clerk.Input
                    type="otp"
                    required
                    autoSubmit
                    className="flex justify-center gap-1"
                    render={({ value, status }) => (
                      <div
                        data-status={status}
                        className="relative h-9 w-8 rounded-md bg-white ring-1 ring-inset ring-zinc-300 data-[status=selected]:bg-sky-400/10 data-[status=selected]:shadow-[0_0_8px_2px_theme(colors.sky.400/30%)] data-[status=selected]:ring-sky-400"
                      >
                        <AnimatePresence>
                          {value && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.75 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              className="absolute inset-0 flex items-center justify-center text-zinc-950"
                            >
                              {value}
                            </motion.span>
                          )}
                          {value}
                        </AnimatePresence>
                        {status === 'cursor' && (
                          <motion.div
                            layoutId="otp-input-focus"
                            transition={{ ease: [0.2, 0.4, 0, 1], duration: 0.2 }}
                            className="absolute inset-0 z-10 rounded-[inherit] border border-sky-400 bg-sky-400/10 shadow-[0_0_8px_2px_theme(colors.sky.400/30%)]"
                          />
                        )}
                      </div>
                    )}
                  />
                  <Clerk.FieldError />
                </Clerk.Field>

                <SignIn.Action submit>Continue</SignIn.Action>
              </SignIn.Strategy>

              <SignIn.Strategy name="password">
                <Typography.H2>Insira sua senha</Typography.H2>

                <Clerk.Field name="password" className='flex flex-col'>
                  <Clerk.Label>Senha</Clerk.Label>
                  <Clerk.Input className='' />
                  <Clerk.FieldError />
                </Clerk.Field>

                <SignIn.Action submit className='mt-4 w-[84%] rounded-md bg-[#393a41] text-white'>Continue</SignIn.Action>
                <SignIn.Action navigate="forgot-password" className='mt-3'>Esqueceu a sua senha?</SignIn.Action>
              </SignIn.Strategy>

              <SignIn.Strategy name="reset_password_email_code">
                <h1>Check your email</h1>
                <p>
                  We sent a code to <SignIn.SafeIdentifier />.
                </p>

                <Clerk.Field name="code">
                  <Clerk.Label>Email code</Clerk.Label>
                  <Clerk.Input
                    type="otp"
                    required
                    className="flex justify-center gap-1"
                    render={({ value, status }) => (
                      <div
                        data-status={status}
                        className="relative h-9 w-8 rounded-md bg-white ring-1 ring-inset ring-zinc-300 data-[status=selected]:bg-sky-400/10 data-[status=selected]:shadow-[0_0_8px_2px_theme(colors.sky.400/30%)] data-[status=selected]:ring-sky-400"
                      >
                        <AnimatePresence>
                          {value && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.75 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              className="absolute inset-0 flex items-center justify-center text-zinc-950"
                            >
                              {value}
                            </motion.span>
                          )}
                          {value}
                        </AnimatePresence>
                        {status === 'cursor' && (
                          <motion.div
                            layoutId="otp-input-focus"
                            transition={{ ease: [0.2, 0.4, 0, 1], duration: 0.2 }}
                            className="absolute inset-0 z-10 rounded-[inherit] border border-sky-400 bg-sky-400/10 shadow-[0_0_8px_2px_theme(colors.sky.400/30%)]"
                          />
                        )}
                      </div>
                    )}
                  />
                  <Clerk.FieldError />
                </Clerk.Field>

                <SignIn.Action submit>Continue</SignIn.Action>
              </SignIn.Strategy>
            </SignIn.Step>

            <SignIn.Step name="forgot-password">
              <h1>Forgot your password?</h1>

              <SignIn.SupportedStrategy name="reset_password_email_code">
                Reset password
              </SignIn.SupportedStrategy>

              <SignIn.Action navigate="previous">Go back</SignIn.Action>
            </SignIn.Step>

            <SignIn.Step name="reset-password">
              <h1>Reset your password</h1>

              <Clerk.Field name="password">
                <Clerk.Label>New password</Clerk.Label>
                <Clerk.Input />
                <Clerk.FieldError />
              </Clerk.Field>

              <Clerk.Field name="confirmPassword">
                <Clerk.Label>Confirm password</Clerk.Label>
                <Clerk.Input />
                <Clerk.FieldError />
              </Clerk.Field>

              <SignIn.Action submit>Reset password</SignIn.Action>
            </SignIn.Step>
          </SignIn.Root>
        </div>
      </div>
    </div>
  );
}

{/* <div className="rounded-xl bg-neutral-100 p-5">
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
</div> */}