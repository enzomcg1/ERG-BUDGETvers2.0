import React from 'react';
import { Helmet } from 'react-helmet';
import { formatCurrency } from '../utils/pdfGenerator';
import Logo from './Logo';
import './BudgetPreview.css';

const BudgetPreview = ({ budgetData, isForPDF = false, currency = 'EUR' }) => {
  if (!budgetData) return null;

  const { cliente, numero, items, condiciones, subtotal, iva, descuento, total, aplicarIVA, ivaPorcentaje, aplicarDescuento, porcentajeDescuento } = budgetData;

  return (
    <>
      <Helmet>
        <title>ERG BUDGET</title>
        <link rel="icon" type="image/png" href="/logo/logo-erg.png" sizes="32x32" />
        <link rel="icon" type="image/png" href="/logo/logo-erg.png" sizes="16x16" />
        <link rel="shortcut icon" href="/logo/logo-erg.png" />
        <link rel="apple-touch-icon" href="/logo/logo-erg.png" />
        <meta name="theme-color" content="#B71C1C" />
      </Helmet>
      <div className={`budget-preview ${isForPDF ? 'pdf-version' : ''}`}>
        {!isForPDF && (
          <div className="preview-header">
            <h2>Vista Previa del Presupuesto</h2>
            <p>Esta es una vista previa de cómo se verá el PDF generado</p>
          </div>
        )}
        <div className="preview-content">
        {/* Encabezado - Membrete */}
        <div className="preview-title">
          <div className="letterhead">
            <div className="letterhead-left">
              <div className="logo-section">
                <Logo size="xlarge" />
              </div>
              <div className="company-details">
                <h2>ERG BUDGET</h2>
                <p className="tagline">Freelance services</p>
              </div>
            </div>
            <div className="letterhead-right">
              <div className="document-title">
                <h1>PRESUPUESTO</h1>
              </div>
              <div className="contact-info">
                <p><strong>Teléfono:</strong> +595 994 351389</p>
                    <p><strong>Email:</strong> enzogregor2018@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Información del Cliente */}
        <div className="preview-section">
          <h3>DATOS DEL CLIENTE</h3>
          <div className="client-info">
            <p><strong>Nombre:</strong> {cliente?.nombre || 'N/A'}</p>
            <p><strong>Email:</strong> {cliente?.email || 'N/A'}</p>
            <p><strong>Teléfono:</strong> {cliente?.telefono || 'N/A'}</p>
            <p><strong>Dirección:</strong> {cliente?.direccion || 'N/A'}</p>
                {cliente?.ruc && <p>{/* RUC eliminado */}</p>}
          </div>
        </div>

        {/* Información del Presupuesto */}
        <div className="preview-section">
          <h3>INFORMACIÓN DEL PRESUPUESTO</h3>
          <div className="budget-info">
            <p><strong>Número:</strong> {numero || 'N/A'}</p>
            <p><strong>Fecha:</strong> {budgetData.fechaFormateada || 'N/A'}</p>
            <p><strong>Válido hasta:</strong> {budgetData.validezFormateada || 'N/A'}</p>
          </div>
        </div>

        {/* Items del Presupuesto */}
        <div className="preview-section">
          <h3>DETALLE DE TRABAJOS</h3>
          <div className="items-table">
            <table>
              <thead>
                <tr>
                  <th>Descripción</th>
                  <th>Cantidad</th>
                  <th>Unidad</th>
                  <th>Precio Unit.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item, index) => (
                  <tr key={index}>
                    <td>{item.descripcion}</td>
                    <td>{item.cantidad}</td>
                    <td>{item.unidad}</td>
                    <td>{formatCurrency(item.precioUnitario, currency)}</td>
                    <td>{formatCurrency(item.cantidad * item.precioUnitario, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totales */}
        <div className="preview-section">
          <h3>TOTALES</h3>
          <div className="totals">
            <div className="total-row">
              <span>Subtotal:</span>
              <span>{formatCurrency(subtotal || 0, currency)}</span>
            </div>
            {aplicarIVA && (
              <div className="total-row">
                <span>IVA ({ivaPorcentaje}%):</span>
                <span>{formatCurrency(iva || 0, currency)}</span>
              </div>
            )}
            {aplicarDescuento && porcentajeDescuento > 0 && (
              <div className="total-row discount-row">
                <span>Descuento ({porcentajeDescuento}%):</span>
                <span>-{formatCurrency(descuento || 0, currency)}</span>
              </div>
            )}
            <div className="total-row total-final">
              <span>Total:</span>
              <span>{formatCurrency(total || 0, currency)}</span>
            </div>
          </div>
        </div>

        {/* Condiciones */}
        {condiciones && (
          <div className="preview-section">
            <h3>CONDICIONES</h3>
            <div className="conditions">
              <p>{condiciones}</p>
            </div>
          </div>
        )}

        {/* Pie de página */}
        <div className="preview-footer">
          <p>Este presupuesto es válido por 30 días desde la fecha de emisión.</p>
          <p>Para cualquier consulta, no dude en contactarnos.</p>
              <p style={{ fontWeight: 'bold' }}>Tel: +595 994 351389 | Email: enzogregor2018@gmail.com</p>
              <p style={{ fontSize: '12px', marginTop: '10px' }}>&copy; ERG BUDGET</p>
        </div>
      </div>
    </div>
    </>
  );
};

export default BudgetPreview; 