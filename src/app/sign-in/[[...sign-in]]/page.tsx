"use client";
import Image from 'next/image';
import * as Clerk from '@clerk/elements/common';
import * as SignIn from '@clerk/elements/sign-in';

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
              <Clerk.Field name="identifier">
                <Clerk.Label className="sr-only">Email</Clerk.Label>
                <Clerk.Input
                  type="email"
                  required
                  placeholder="Email"
                  className="w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600"
                />
              </Clerk.Field>
              <SignIn.Action
                submit
                className="relative w-full rounded-md bg-[#10b981] bg-gradient-to-b py-1.5 text-sm font-medium text-white shadow-[0_1px_1px_0_theme(colors.white/10%)_inset,0_1px_2.5px_0_theme(colors.black/36%)] outline-none before:absolute before:inset-0 before:rounded-md before:bg-white/10 before:opacity-0 hover:before:opacity-100 focus-visible:outline-offset-2 focus-visible:outline-neutral-600 active:text-white/60 active:before:opacity-0"
              >
                Continuar
              </SignIn.Action>
            </SignIn.Step>
            <SignIn.Step name="verifications" className='flex flex-col'>
              <SignIn.Strategy name="password">
                <Clerk.Field name="password">
                  <Clerk.Label>Senha</Clerk.Label>
                  <Clerk.Input
                    required
                    type="password"
                    placeholder="Senha"
                    className='w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600'
                  />
                  <Clerk.FieldError />
                </Clerk.Field>
                <SignIn.Action submit>Entrar</SignIn.Action>
                <SignIn.Action navigate="forgot-password">Esqueceu a senha?</SignIn.Action>
                <SignIn.Action navigate="choose-strategy">Ou use outro método</SignIn.Action>
              </SignIn.Strategy>
            </SignIn.Step>
            <SignIn.Step name="choose-strategy">
              <SignIn.SupportedStrategy name="email_code">Enviar um código para seu e-mail</SignIn.SupportedStrategy>
            </SignIn.Step>
            <SignIn.Step name="forgot-password">
              <SignIn.SupportedStrategy name="reset_password_email_code">
                Redefinir senha via e-mail
              </SignIn.SupportedStrategy>
            </SignIn.Step>
            <SignIn.Step name="reset-password">
              <Clerk.Field name="password">
                <Clerk.Label>Nova senha</Clerk.Label>
                <Clerk.Input
                  type="password"
                  required
                  placeholder="Nova senha"
                  className='w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600'
                />
                <Clerk.FieldError />
              </Clerk.Field>
              <Clerk.Field name="confirmPassword">
                <Clerk.Label>Confirmar senha</Clerk.Label>
                <Clerk.Input
                  type="password"
                  required
                  placeholder="Confirmar senha"
                  className='w-full border-b border-neutral-200 bg-white pb-2 text-sm/6 text-neutral-950 outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-600 data-[invalid]:border-red-600 data-[invalid]:text-red-600'
                />
                <Clerk.FieldError />
              </Clerk.Field>
              <SignIn.Action submit>Atualizar senha</SignIn.Action>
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