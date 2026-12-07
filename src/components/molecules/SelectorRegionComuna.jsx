import { Col, Form, Row } from 'react-bootstrap'
import { REGIONES, comunasDeRegion } from '../../data/regiones'

// Región y comuna dependientes: al cambiar la región se reinicia la comuna.
// onChange recibe siempre el par { region, comuna } ya actualizado.
export default function SelectorRegionComuna({
  idBase,
  region,
  comuna,
  onChange,
  errorRegion,
  errorComuna,
  requerido = true,
}) {
  const marca = requerido ? ' *' : ''
  const comunas = comunasDeRegion(region)
  const regionFueraDeCatalogo = Boolean(region) && !REGIONES.some((r) => r.nombre === region)
  const comunaFueraDeCatalogo = Boolean(comuna) && !comunas.includes(comuna)

  return (
    <Row>
      <Col md={6}>
        <Form.Group className="mb-3" controlId={`${idBase}Region`}>
          <Form.Label className="fw-semibold">Región{marca}</Form.Label>
          <Form.Select
            value={region}
            onChange={(e) => onChange({ region: e.target.value, comuna: '' })}
            isInvalid={Boolean(errorRegion)}
          >
            <option value="">-- Selecciona la región --</option>
            {regionFueraDeCatalogo && <option value={region}>{region}</option>}
            {REGIONES.map((r) => (
              <option key={r.nombre} value={r.nombre}>
                {r.nombre}
              </option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid">{errorRegion}</Form.Control.Feedback>
        </Form.Group>
      </Col>
      <Col md={6}>
        <Form.Group className="mb-3" controlId={`${idBase}Comuna`}>
          <Form.Label className="fw-semibold">Comuna{marca}</Form.Label>
          <Form.Select
            value={comuna}
            onChange={(e) => onChange({ region, comuna: e.target.value })}
            disabled={!region}
            isInvalid={Boolean(errorComuna)}
          >
            <option value="">-- Selecciona la comuna --</option>
            {comunaFueraDeCatalogo && <option value={comuna}>{comuna}</option>}
            {comunas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid">{errorComuna}</Form.Control.Feedback>
        </Form.Group>
      </Col>
    </Row>
  )
}