import Link from "next/link";

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500 mb-6">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.path || item.name}>
            {index > 0 ? <span className="mx-2">/</span> : null}
            {isLast ? (
              <span className="text-slate-700">{item.name}</span>
            ) : (
              <Link href={item.path} className="hover:text-sky-700">
                {item.name}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
