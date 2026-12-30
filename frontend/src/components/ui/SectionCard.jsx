function SectionCard({
  title,
  subtitle,
  actions,
  className = "",
  children,
}) {
  return (
    <section
      className={`card border-0 shadow-sm mb-4 ${className}`}
    >
      {(title || subtitle || actions) && (
        <div className="card-header bg-transparent border-0 pb-0 d-flex justify-content-between align-items-start flex-wrap gap-3">

          <div>
            {title && (
              <h2 className="h5 mb-1">
                {title}
              </h2>
            )}

            {subtitle && (
              <p className="text-muted mb-0">
                {subtitle}
              </p>
            )}
          </div>

          {actions}
        </div>
      )}

      <div className="card-body">
        {children}
      </div>

    </section>
  )
}

export default SectionCard