'use client';

import * as Sentry from '@sentry/nextjs';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Icon } from '@/components/common/Icon';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const router = useRouter();

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang='en'>
      <body className='w-screen h-screen flex flex-col items-center justify-center'>
        <div className='flex flex-col gap-12'>
          <div className='flex flex-col gap-3'>
            <Image
              src='/images/sad-tomato.png'
              alt='sad-tomato'
              width={92}
              height={80}
            />
            <p className='font-medium text-6xl text-tag-red-text'>오류가 발생했습니다</p>
            <p className='text-[20px] text-[#535862] mt-3 font-light'>
              알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
              <br />
              오류가 계속되면 관리자에게 문의해주세요.
            </p>
          </div>

          <div className='flex gap-3'>
            <button
              onClick={() => router.back()}
              className='px-4.5 py-3 flex items-center justify-center box-border cursor-pointer rounded-lg border gap-1.5 border-[#D5D7DA] text-typo-base-bold text-[#414651] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] font-medium'
            >
              <Icon
                name='ArrowLeft'
                size={20}
                className='text-[#A4A7AE] hover:text-brand-blue-500'
              />{' '}
              뒤로가기
            </button>

            <a
              href='/lobby'
              className='flex items-center justify-center rounded-lg border-2 border-white/12 bg-tag-red-text px-4.5 py-3, 0_-2px_0_0_rgba(10,13,18,0.05)_inset shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]'
            >
              <span className='px-0.5 text-typo-base-bold font-semibold text-white'>홈으로 이동</span>
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
