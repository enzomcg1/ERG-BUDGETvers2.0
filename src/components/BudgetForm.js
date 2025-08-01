import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { generatePDF, formatCurrency, calculateSubtotal, calculateIVA } from '../utils/pdfGenerator';
import { getItemsByCategory, formatPrice } from '../utils/predefinedItems';
import BudgetPreview from './BudgetPreview';
import Logo from './Logo';
import './BudgetForm.css';

const schema = yup.object().shape({
  cliente: yup.object().shape({
    nombre: yup.string().required('El nombre es requerido'),
    email: yup.string().email('Email inválido').required('El email es requerido'),
    telefono: yup.string().required('El teléfono es requerido'),
    direccion: yup.string().required('La dirección es requerida'),
    ruc: yup.string().optional(),
  }),
  numero: yup.string().required('El número de presupuesto es requerido'),
  fecha: yup.string().required('La fecha es requerida'),
  validez: yup.string().required('La fecha de validez es requerida'),
  items: yup.array().of(
    yup.object().shape({
      descripcion: yup.string().required('La descripción es requerida'),
      cantidad: yup.number().positive('La cantidad debe ser positiva').required('La cantidad es requerida'),
      unidad: yup.string().required('La unidad es requerida'),
      precioUnitario: yup.number().positive('El precio debe ser positivo').required('El precio es requerido'),
    })
  ).min(1, 'Debe agregar al menos un item'),
  aplicarIVA: yup.boolean(),
  ivaPorcentaje: yup.number().optional(),
  condiciones: yup.string().optional(),
});

const BudgetForm = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [budgetData, setBudgetData] = useState(null);
  const [currency, setCurrency] = useState('PYG');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showPredefinedItems, setShowPredefinedItems] = useState(false);
  const [aplicarDescuento, setAplicarDescuento] = useState(false);
  const [porcentajeDescuento, setPorcentajeDescuento] = useState(0);

  // Obtener fecha actual y fecha de validez (1 mes después)
  const today = new Date();
  const validityDate = new Date();
  validityDate.setMonth(validityDate.getMonth() + 1);
  
  // Formatear fechas para input type="date" (YYYY-MM-DD)
  const formatDateForInput = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Generar número de presupuesto automático
  const generateBudgetNumber = () => {
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `PR-${year}${month}${day}-${random}`;
  };

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      items: [],
      aplicarIVA: false,
      ivaPorcentaje: 21,
      numero: generateBudgetNumber(),
      fecha: formatDateForInput(today),
      validez: formatDateForInput(validityDate),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");
  const watchedAplicarIVA = watch("aplicarIVA");
  const watchedIVAPorcentaje = watch("ivaPorcentaje");
  const subtotal = calculateSubtotal(watchedItems);
  const iva = watchedAplicarIVA && watchedIVAPorcentaje ? calculateIVA(subtotal, watchedIVAPorcentaje / 100) : 0;
  const subtotalConIVA = subtotal + iva;
  const descuento = aplicarDescuento && porcentajeDescuento > 0 ? (subtotalConIVA * porcentajeDescuento / 100) : 0;
  const total = subtotalConIVA - descuento;

  const onSubmit = async (data) => {
    const completeBudgetData = {
      ...data,
      subtotal,
      iva,
      descuento,
      total,
      ivaPorcentaje: watchedIVAPorcentaje,
      aplicarIVA: watchedAplicarIVA,
      aplicarDescuento,
      porcentajeDescuento,
      fechaFormateada: data.fecha ? format(new Date(data.fecha), 'dd/MM/yyyy', { locale: es }) : '',
      validezFormateada: data.validez ? format(new Date(data.validez), 'dd/MM/yyyy', { locale: es }) : '',
      currency,
    };
    setBudgetData(completeBudgetData);
    setShowPreview(true);
  };

  const generatePDFHandler = async () => {
    if (!budgetData) return;
    
    setIsGenerating(true);
    
    try {
      const success = await generatePDF({ ...budgetData, currency });
      
      if (success) {
        alert('PDF generado exitosamente!');
      } else {
        alert('Error al generar el PDF. Intente nuevamente.');
      }
    } catch (error) {
      console.error('Error en generatePDFHandler:', error);
      alert('Error al generar el PDF. Verifique su conexión e intente nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Funciones para items predefinidos
  const handleAddPredefinedItem = (item) => {
    append({
      descripcion: item.descripcion,
      cantidad: 1,
      unidad: item.unidad,
      precioUnitario: item.precioUnitario
    });
    setShowPredefinedItems(false);
    setSelectedCategory('');
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const categories = getItemsByCategory();
  const categoryNames = Object.keys(categories);

  const addItem = () => {
    append({ descripcion: '', cantidad: 1, unidad: 'proyecto', precioUnitario: 0 });
  };

  const removeItem = (index) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <div className="budget-container">
      <div className="budget-header">
        <div className="header-logo">
          <Logo size="xlarge" />
        </div>
        <h1>Generador de Presupuestos</h1>
        <p>Complete la información para generar su presupuesto profesional</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="budget-form">
        {/* Información del Cliente */}
        <div className="form-section">
          <h2>Datos del Cliente</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Nombre completo *</label>
              <input
                type="text"
                {...register("cliente.nombre")}
                placeholder="Nombre del cliente"
              />
              {errors.cliente?.nombre && <span className="error">{errors.cliente.nombre.message}</span>}
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                {...register("cliente.email")}
                placeholder="email@ejemplo.com"
              />
              {errors.cliente?.email && <span className="error">{errors.cliente.email.message}</span>}
            </div>

            <div className="form-group">
              <label>Teléfono *</label>
              <input
                type="tel"
                {...register("cliente.telefono")}
                placeholder="+595 994 154 178"
              />
              {errors.cliente?.telefono && <span className="error">{errors.cliente.telefono.message}</span>}
            </div>

            <div className="form-group">
              <label>Dirección *</label>
              <input
                type="text"
                {...register("cliente.direccion")}
                placeholder="Dirección completa"
              />
              {errors.cliente?.direccion && <span className="error">{errors.cliente.direccion.message}</span>}
            </div>

            <div className="form-group">
              <label>RUC (Opcional)</label>
              <input
                type="text"
                {...register("cliente.ruc")}
                placeholder="12345678-9"
              />
            </div>
          </div>
        </div>

        {/* Información del Presupuesto */}
        <div className="form-section">
          <h2>Información del Presupuesto</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Número de presupuesto *</label>
              <input
                type="text"
                {...register("numero")}
                placeholder="PR-2024-001"
                readOnly
                style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
              />
              {errors.numero && <span className="error">{errors.numero.message}</span>}
            </div>

            <div className="form-group">
              <label>Fecha *</label>
              <input
                type="date"
                {...register("fecha")}
              />
              {errors.fecha && <span className="error">{errors.fecha.message}</span>}
            </div>

            <div className="form-group">
              <label>Válido hasta *</label>
              <input
                type="date"
                {...register("validez")}
              />
              {errors.validez && <span className="error">{errors.validez.message}</span>}
            </div>
          </div>
        </div>

        {/* Selector de Moneda */}
        <div className="form-section">
          <div className="form-group">
            <label style={{ fontWeight: 'bold' }}>Moneda</label>
            <select value={currency} onChange={e => setCurrency(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem', background: '#f8fafc' }}>
              <option value="PYG">Guaraní (PYG)</option>
              <option value="EUR">Euro (€)</option>
              <option value="USD">Dólar (US$)</option>
            </select>
          </div>
        </div>

        {/* Items del Presupuesto */}
        <div className="form-section">
          <h2>Detalle de Trabajos</h2>
          
          {/* Selector de Items Predefinidos */}
          <div className="predefined-items-section">
            <div className="predefined-items-header">
              <h3>Servicios Predefinidos</h3>
              <button
                type="button"
                className="toggle-predefined-btn"
                onClick={() => setShowPredefinedItems(!showPredefinedItems)}
              >
                {showPredefinedItems ? 'Ocultar Servicios' : 'Mostrar Servicios'}
              </button>
            </div>
            
            {showPredefinedItems && (
              <div className="predefined-items-container">
                <div className="category-selector">
                  <label>Seleccionar Categoría:</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="category-select"
                  >
                    <option value="">-- Seleccionar categoría --</option>
                    {categoryNames.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                {selectedCategory && (
                  <div className="items-grid">
                    {categories[selectedCategory].map((item) => (
                      <div key={item.id} className="predefined-item-card">
                        <div className="item-info">
                          <h4>{item.descripcion}</h4>
                          <p className="item-price">{formatPrice(item.precioUnitario)}</p>
                          <p className="item-unit">por {item.unidad}</p>
                        </div>
                        <button
                          type="button"
                          className="add-item-btn"
                          onClick={() => handleAddPredefinedItem(item)}
                        >
                          Agregar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            <div className="manual-items-header">
              <h3>Items Manuales</h3>
              <button type="button" className="add-item-btn" onClick={addItem}>
                + Agregar Item Manual
              </button>
            </div>
          </div>
          
          {fields.map((field, index) => (
            <div key={field.id} className="item-row">
              <div className="item-grid">
                <div className="form-group">
                  <label>Descripción *</label>
                  <input
                    {...register(`items.${index}.descripcion`)}
                    placeholder="Descripción del trabajo"
                  />
                  {errors.items?.[index]?.descripcion && (
                    <span className="error">{errors.items[index].descripcion.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Cantidad *</label>
                  <input
                    type="number"
                    min="1"
                    {...register(`items.${index}.cantidad`)}
                  />
                  {errors.items?.[index]?.cantidad && (
                    <span className="error">{errors.items[index].cantidad.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Unidad *</label>
                  <select {...register(`items.${index}.unidad`)}>
                    <option value="proyecto">Proyecto</option>
                    <option value="hora">Hora</option>
                    <option value="mes">Mes</option>
                    <option value="día">Día</option>
                    <option value="semana">Semana</option>
                    <option value="servidor">Servidor</option>
                    <option value="sistema">Sistema</option>
                    <option value="auditoría">Auditoría</option>
                    <option value="taller">Taller</option>
                    <option value="curso">Curso</option>
                    <option value="m²">m²</option>
                    <option value="m">m</option>
                    <option value="kg">kg</option>
                    <option value="l">Litro</option>
                  </select>
                  {errors.items?.[index]?.unidad && (
                    <span className="error">{errors.items[index].unidad.message}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Precio unitario ({currency === 'PYG' ? '₲' : currency === 'USD' ? 'US$' : '€'}) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    {...register(`items.${index}.precioUnitario`)}
                  />
                  {errors.items?.[index]?.precioUnitario && (
                    <span className="error">{errors.items[index].precioUnitario.message}</span>
                  )}
                </div>

                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="remove-btn"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Configuración del IVA */}
        <div className="form-section">
          <h2>Configuración del IVA</h2>
          <div className="form-grid">
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  {...register("aplicarIVA")}
                />
                Aplicar IVA
              </label>
            </div>
            
            {watchedAplicarIVA && (
              <div className="form-group">
                <label>Porcentaje de IVA (%) *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  {...register("ivaPorcentaje")}
                  placeholder="21"
                  defaultValue="21"
                />
                {errors.ivaPorcentaje && <span className="error">{errors.ivaPorcentaje.message}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Configuración del Descuento */}
        <div className="form-section">
          <h2>Configuración del Descuento</h2>
          <div className="form-grid">
            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={aplicarDescuento}
                  onChange={(e) => setAplicarDescuento(e.target.checked)}
                />
                Aplicar Descuento
              </label>
            </div>
            
            {aplicarDescuento && (
              <div className="form-group">
                <label>Porcentaje de Descuento (%) *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={porcentajeDescuento}
                  onChange={(e) => setPorcentajeDescuento(parseFloat(e.target.value) || 0)}
                  placeholder="10"
                />
              </div>
            )}
          </div>
        </div>

        {/* Condiciones */}
        <div className="form-section">
          <h2>Condiciones (Opcional)</h2>
          <div className="form-group">
            <textarea
              {...register("condiciones")}
              placeholder="Condiciones especiales del presupuesto..."
              rows="4"
            />
          </div>
        </div>

        {/* Totales */}
        <div className="totals-section">
          <div className="total-row">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal, currency)}</span>
          </div>
          {watchedAplicarIVA && (
            <div className="total-row">
              <span>IVA ({watchedIVAPorcentaje}%):</span>
              <span>{formatCurrency(iva, currency)}</span>
            </div>
          )}
          {aplicarDescuento && porcentajeDescuento > 0 && (
            <div className="total-row discount-row">
              <span>Descuento ({porcentajeDescuento}%):</span>
              <span>-{formatCurrency(descuento, currency)}</span>
            </div>
          )}
          <div className="total-row total-final">
            <span>Total:</span>
            <span>{formatCurrency(total, currency)}</span>
          </div>
        </div>

        {/* Botones */}
        <div className="form-actions">
          <button
            type="submit"
            className="preview-btn"
          >
            Ver Vista Previa
          </button>
        </div>
      </form>

      {/* Vista Previa */}
      {showPreview && budgetData && (
        <div className="preview-container">
          <div className="preview-actions">
            <button
              onClick={() => setShowPreview(false)}
              className="back-btn"
            >
              ← Volver al Formulario
            </button>
            <button
              onClick={generatePDFHandler}
              disabled={isGenerating}
              className="generate-btn"
            >
              {isGenerating ? 'Generando PDF...' : 'Generar PDF'}
            </button>
          </div>
          <BudgetPreview budgetData={budgetData} currency={currency} />
        </div>
      )}
    </div>
  );
};

export default BudgetForm; 