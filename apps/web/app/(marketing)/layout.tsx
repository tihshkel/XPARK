import { MarketingShell } from "@/components/blocks/marketing-shell"

const MarketingLayout = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return <MarketingShell>{children}</MarketingShell>
}

export default MarketingLayout
