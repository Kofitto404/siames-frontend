// Umbral de stock crítico por producto. Si el producto no define stockCritico
export const tieneUmbral = (stockCritico) =>
  stockCritico !== null && stockCritico !== undefined && stockCritico !== ''

// true cuando el stock es igual o inferior al umbral del producto.
export const esStockCritico = (stock, stockCritico) => {
  if (!tieneUmbral(stockCritico)) return false
  return Number(stock) <= Number(stockCritico)
}

export const nivelStock = (stock, stockCritico) => {
  if (!tieneUmbral(stockCritico)) {
    return { texto: 'Sin umbral', clase: 'bg-secondary', alerta: false }
  }
  if (esStockCritico(stock, stockCritico)) {
    return { texto: 'Crítico', clase: 'bg-danger', alerta: true }
  }
  return { texto: 'Óptimo', clase: 'bg-success', alerta: false }
}