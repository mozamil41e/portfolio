import Image from "next/image";

type Props = { client: { name: string; address: string; url: string; logoUrl: string } };

export function ClientCard({ client: { name, address, url, logoUrl } }: Props) {
  const content = (
    <>
      {logoUrl ? (
        // White, because most logos are drawn for a white page.
        <span className="relative size-14 flex-none rounded-lg bg-white">
          <Image src={logoUrl} alt="" fill sizes="56px" className="object-contain p-1.5" />
        </span>
      ) : (
        <span aria-hidden="true" className="grid size-14 flex-none place-items-center rounded-lg bg-selected font-display text-xl font-semibold text-accent">
          {[...name][0]}
        </span>
      )}
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <span className="block font-medium">{name}</span>
        {address && <span className="block text-[15px] text-muted">{address}</span>}
      </span>
    </>
  );
  const frame = "flex h-full items-center gap-3.5 rounded-xl border border-line bg-bg p-3";
  return (
    <li>
      {url ? <a href={url} target="_blank" rel="noopener" className={`${frame} hover:border-accent hover:text-accent`}>{content}</a> : <div className={frame}>{content}</div>}
    </li>
  );
}
