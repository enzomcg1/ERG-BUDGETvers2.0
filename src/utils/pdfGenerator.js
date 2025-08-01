import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePDF = async (budgetData) => {
  try {
    // Crear un elemento temporal con el contenido del presupuesto
    const tempElement = createPDFElement(budgetData);
    
    // Agregar el elemento al DOM temporalmente
    document.body.appendChild(tempElement);
    
    // Esperar a que el elemento se renderice completamente (tiempo reducido)
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Convertir el elemento a canvas con configuración optimizada
    const canvas = await html2canvas(tempElement, {
      scale: 1.5, // Reducido de 2 a 1.5 para mejor rendimiento
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: tempElement.offsetWidth,
      height: tempElement.offsetHeight,
      scrollX: 0,
      scrollY: 0,
      logging: false, // Desactivar logging para mejor rendimiento
      removeContainer: true // Limpiar automáticamente
    });
    
    // Remover el elemento temporal
    if (tempElement.parentNode) {
      document.body.removeChild(tempElement);
    }
    
    // Crear el PDF
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    
    // Agregar la primera página
    pdf.addImage(canvas, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    // Agregar páginas adicionales si es necesario
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(canvas, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    // Guardar el PDF
    const filename = `presupuesto-${budgetData.numero || 'KR'}-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(filename);
    
    return true;
  } catch (error) {
    console.error('Error generando PDF:', error);
    // Limpiar elemento temporal en caso de error
    const tempElements = document.querySelectorAll('[data-pdf-temp]');
    tempElements.forEach(el => {
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    });
    return false;
  }
};

const createPDFElement = (budgetData) => {
  const element = document.createElement('div');
  element.setAttribute('data-pdf-temp', 'true');
  element.style.cssText = `
      position: fixed;
      left: -9999px;
      top: -9999px;
      width: 794px;
      height: 1123px;
      padding: 30px;
      font-family: Arial, sans-serif;
      font-size: 12px;
      line-height: 1.4;
      color: #333;
      background: white;
      box-sizing: border-box;
      z-index: -1;
      overflow: hidden;
      will-change: transform;
    `;

  const { cliente, numero, fecha, validez, items, condiciones, subtotal, iva, descuento, total, aplicarIVA, ivaPorcentaje, aplicarDescuento, porcentajeDescuento, currency = 'EUR' } = budgetData;

  element.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #ef3b3b;">
      <!-- Logo y Nombre de la Empresa -->
      <div style="flex: 1; text-align: left;">
        <div style="margin-bottom: 15px;">
          <img src="/logo/logo-erg.png" alt="ERG FREELANCE" style="height: 60px; width: auto; max-width: 200px;" />
        </div>
        <h2 style="color: #8a041a; font-size: 20px; margin: 0 0 5px 0; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">ERG FREELANCE</h2>
        <p style="margin: 3px 0; color: #666; font-size: 12px; font-style: italic;">Servicios Freelance</p>
      </div>
      <!-- Información de Contacto -->
      <div style="flex: 1; text-align: right;">
        <div style="margin-bottom: 15px;">
          <h1 style="color: #8a041a; font-size: 28px; margin: 0; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">PRESUPUESTO</h1>
        </div>
        <div style="font-size: 11px; color: #666; line-height: 1.4;">
          <p style="margin: 2px 0;"><strong>Teléfono:</strong> +595 994 351389</p>
          <p style="margin: 2px 0;"><strong>Email:</strong> enzogregor2018@gmail.com</p>
        </div>
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="color: #8a041a; border-bottom: 2px solid #ef3b3b; padding-bottom: 5px; margin: 0 0 12px 0; font-size: 16px; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        DATOS DEL CLIENTE
      </h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <p style="margin: 5px 0;"><strong>Nombre:</strong> ${cliente?.nombre || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${cliente?.email || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Teléfono:</strong> ${cliente?.telefono || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Dirección:</strong> ${cliente?.direccion || 'N/A'}</p>
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="color: #cf1124; border-bottom: 2px solid #ef3b3b; padding-bottom: 5px; margin: 0 0 12px 0; font-size: 16px; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        INFORMACIÓN DEL PRESUPUESTO
      </h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <p style="margin: 5px 0;"><strong>Número:</strong> ${numero || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Fecha:</strong> ${fecha || 'N/A'}</p>
        <p style="margin: 5px 0;"><strong>Válido hasta:</strong> ${validez || 'N/A'}</p>
      </div>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="color: #cf1124; border-bottom: 2px solid #ef3b3b; padding-bottom: 5px; margin: 0 0 12px 0; font-size: 16px; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        DETALLE DE TRABAJOS
      </h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 11px;">
        <thead>
                      <tr style="background: linear-gradient(135deg, #cf1124 0%, #ef3b3b 100%); color: white;">
              <th style="padding: 8px 6px; text-align: left; border: 1px solid #ddd; font-weight: bold; font-size: 10px;">Descripción</th>
              <th style="padding: 8px 6px; text-align: center; border: 1px solid #ddd; font-weight: bold; font-size: 10px;">Cantidad</th>
              <th style="padding: 8px 6px; text-align: center; border: 1px solid #ddd; font-weight: bold; font-size: 10px;">Unidad</th>
              <th style="padding: 8px 6px; text-align: right; border: 1px solid #ddd; font-weight: bold; font-size: 10px;">Precio Unit.</th>
              <th style="padding: 8px 6px; text-align: right; border: 1px solid #ddd; font-weight: bold; font-size: 10px;">Subtotal</th>
            </tr>
        </thead>
        <tbody>
                      ${items?.map((item, index) => `
              <tr style="background: ${index % 2 === 0 ? '#f9f9f9' : 'white'};">
                <td style="padding: 6px 4px; border: 1px solid #ddd; text-align: left; font-size: 10px;">${item.descripcion}</td>
                <td style="padding: 6px 4px; border: 1px solid #ddd; text-align: center; font-size: 10px;">${item.cantidad}</td>
                <td style="padding: 6px 4px; border: 1px solid #ddd; text-align: center; font-size: 10px;">${item.unidad}</td>
                <td style="padding: 6px 4px; border: 1px solid #ddd; text-align: right; font-size: 10px;">${formatCurrency(item.precioUnitario, currency)}</td>
                <td style="padding: 6px 4px; border: 1px solid #ddd; text-align: right; font-weight: bold; font-size: 10px;">${formatCurrency(item.cantidad * item.precioUnitario, currency)}</td>
              </tr>
            `).join('') || ''}
        </tbody>
      </table>
    </div>

    <div style="margin-bottom: 20px;">
      <h3 style="color: #cf1124; border-bottom: 2px solid #ef3b3b; padding-bottom: 5px; margin: 0 0 12px 0; font-size: 16px; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        TOTALES
      </h3>
      <div style="text-align: right; font-size: 14px;">
        <p style="margin: 6px 0;"><strong>Subtotal:</strong> ${formatCurrency(subtotal || 0, currency)}</p>
        ${aplicarIVA ? `<p style="margin: 6px 0;"><strong>IVA (${ivaPorcentaje}%):</strong> ${formatCurrency(iva || 0, currency)}</p>` : ''}
        ${aplicarDescuento && porcentajeDescuento > 0 ? `<p style="margin: 6px 0; color: #dc2626;"><strong>Descuento (${porcentajeDescuento}%):</strong> -${formatCurrency(descuento || 0, currency)}</p>` : ''}
        <p style="margin: 10px 0; font-size: 18px; border-top: 2px solid #ef3b3b; padding-top: 10px; font-weight: bold;">
          <strong>Total:</strong> ${formatCurrency(total || 0, currency)}
        </p>
      </div>
    </div>

    ${condiciones ? `
      <div style="margin-bottom: 20px;">
        <h3 style="color: #cf1124; border-bottom: 2px solid #ef3b3b; padding-bottom: 5px; margin: 0 0 12px 0; font-size: 16px; font-weight: bold; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
          CONDICIONES
        </h3>
        <div style="background: #fff5f5; padding: 15px; border-left: 4px solid #ef3b3b; border-radius: 5px;">
          <p style="margin: 0; white-space: pre-line; line-height: 1.4; font-size: 11px;">${condiciones}</p>
        </div>
      </div>
    ` : ''}

    <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #ef3b3b; color: #666; font-size: 10px;">
      <p style="margin: 5px 0;">Este presupuesto es válido por 30 días desde la fecha de emisión.</p>
      <p style="margin: 5px 0;">Para cualquier consulta, no dude en contactarnos.</p>
      <p style="margin: 5px 0; font-weight: bold; color: #8a041a;">Tel: +595 994 351389 | Email: enzogregor2018@gmail.com</p>
      <p style="margin: 5px 0; font-size: 12px;">&copy; ERG FREELANCE</p>
    </div>
  `;

  return element;
};

export const formatCurrency = (amount, currency = 'EUR') => {
  let locale = 'es-ES';
  if (currency === 'PYG') locale = 'es-PY';
  if (currency === 'USD') locale = 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const calculateSubtotal = (items) => {
  return items.reduce((total, item) => total + (item.cantidad * item.precioUnitario), 0);
};

export const calculateIVA = (subtotal, ivaRate = 0.21) => {
  if (!subtotal || !ivaRate || isNaN(subtotal) || isNaN(ivaRate)) {
    return 0;
  }
  return subtotal * ivaRate;
};

export const calculateTotal = (subtotal, iva) => {
  return subtotal + iva;
}; 