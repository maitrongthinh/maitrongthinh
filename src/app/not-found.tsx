import Link from 'next/link';
import LandPlate from '@/components/land/LandPlate';

/**
 * Served as `404.html` by GitHub Pages. Without this file Next's default page is used,
 * which follows the system theme: on a light machine it was a white page with the
 * menu lost in it.
 */
export default function NotFound() {
  return (
    <main
      id="main"
      className="stage grain relative isolate flex h-[100svh] min-h-[560px] flex-col justify-end overflow-hidden"
    >
      <h1 className="font-display absolute left-5 top-[clamp(84px,13svh,140px)] z-10 text-[min(30vw,46svh)] leading-[0.8] sm:left-8">
        404
      </h1>
      <LandPlate mode="burn" eager className="z-20" />
      <div className="copy-scrim relative z-30 px-5 pb-10 sm:px-8 md:ml-auto md:w-[30rem] md:pb-10">
        <p className="text-2xl tracking-[-0.025em]">Nothing grows at this address.</p>
        <Link href="/" data-cursor="link" className="button mt-6 inline-block bg-ground">
          Back to the start
        </Link>
      </div>
    </main>
  );
}
