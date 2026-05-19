export function PageHeader({ title, description, actions }) {
  return (
    <div className="seller-page-header">
      <div>
        <h2 className="seller-page-title">{title}</h2>
        {description && <p className="seller-page-desc">{description}</p>}
      </div>
      {actions && <div className="seller-page-actions">{actions}</div>}
    </div>
  )
}
