import { nivelStock } from '../../utils/stock'

export default function BadgeNivelStock({ stock, stockCritico }) {
  const { texto, clase } = nivelStock(stock, stockCritico)
  return <span className={`badge ${clase} px-3 py-2`}>{texto}</span>
}