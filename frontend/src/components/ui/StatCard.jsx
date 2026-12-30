function StatCard({
  title,
  value,
  helper,
  className = "",
}) {
  return (
    <div className={`card h-100 ${className}`}>
      <div className="card-body">

        <span className="text-secondary">
          {title}
        </span>

        <div className="display-6 fw-bold mt-2">
          {value}
        </div>

        {helper && (
          <small className="text-muted d-block mt-2">
            {helper}
          </small>
        )}

      </div>
    </div>
  )
}

export default StatCard