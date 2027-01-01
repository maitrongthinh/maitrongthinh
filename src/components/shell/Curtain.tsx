import { site } from '@/content/content';

/** Opening wipe. Pure CSS — see `.curtain` in globals.css for why. */
export default function Curtain() {
  return (
    <div aria-hidden className="curtain fixed inset-0 z-[300] flex items-end bg-ember p-6 sm:p-10">
      <p className="curtain-mark font-display text-[26vw] text-ground sm:text-[16vw]">
        {site.shortName}
      </p>
    </div>
  );
}
