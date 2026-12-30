import SectionCard from "./SectionCard"

function DashboardSection({
  title,
  description,
  children,
  actions,
}) {
  return (
    <SectionCard
      title={title}
      subtitle={description}
      actions={actions}
      className="h-100"
    >
      {children}
    </SectionCard>
  )
}

export default DashboardSection