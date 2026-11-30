// Company logo, or the company's initials in a circle when there is no logo.
export function CompanyMark({ name, logoUrl, size = 36 }: { name: string; logoUrl?: string; size?: number }) {
  if (logoUrl) return <img src={logoUrl} alt="" width={size} height={size} className="rounded-full object-cover" />
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-navy-50 font-semibold text-navy-900" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials}
    </span>
  )
}