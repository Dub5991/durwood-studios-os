export default function Features({ items, cols = 3 }) {
  return (
    <div
      className="grid gap-2 md:gap-3"
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${cols > 2 ? '240px' : '280px'}), 1fr))`
      }}
    >
      {items.map((item, i) => {
        const isClickable = item.active !== false || !!item.onClick
        return (
          <div
            key={i}
            onClick={isClickable ? item.onClick : undefined}
            className={`vault-card transition-all duration-200 ${
              isClickable ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
            }`}
          >
            <div className="text-2xl text-gold mb-3">{item.icon}</div>
            <h3 className="font-display text-sm tracking-wider text-marble mb-1">
              {item.title}
            </h3>
            <p className="font-body text-xs text-marble-dim italic leading-relaxed">
              {item.desc}
            </p>
            {item.tag && (
              <span className="entity-tag mt-2 bg-gold-dim text-gold border border-gold-dark">
                {item.tag}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
