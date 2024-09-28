import { SignUp } from '@clerk/nextjs'
import Image from 'next/image'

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
        <SignUp />
      </div>
    </div>
  )
}