import { Link } from "react-router-dom"
import DashboardSection from "./DashboardSection"

function ClientAttentionList({
  title,
  description,
  items,
  emptyMessage,
  renderDetail,
}) {
  return (
    <DashboardSection
      title={title}
      description={description}
      className="h-100"
    >
      {items.length === 0 ? (
        <p className="text-secondary mb-0">
          {emptyMessage}
        </p>
      ) : (
        <div className="list-group list-group-flush">

          {items.map((item) => {
            const clientId = item.clientId ?? item.id

            return (
            <Link
              key={clientId}
              to={`/admin/clients/${clientId}`}
              className="list-group-item list-group-item-action p-3"
            >
              <strong className="d-block">
                {item.name}
              </strong>

              <small className="text-secondary">
                {renderDetail(item)}
              </small>

            </Link>
            )
          })}

        </div>
      )}
    </DashboardSection>
  )
}

export default ClientAttentionList
