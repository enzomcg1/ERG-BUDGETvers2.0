// Items predefinidos para Infoprov - Servicios de Software
export const predefinedItems = [
  // Desarrollo Web
  {
    id: 'web-dev-basic',
    descripcion: 'Desarrollo de Sitio Web Básico',
    precioUnitario: 1500000,
    unidad: 'proyecto',
    categoria: 'Desarrollo Web'
  },
  {
    id: 'web-dev-advanced',
    descripcion: 'Desarrollo de Sitio Web Avanzado',
    precioUnitario: 2500000,
    unidad: 'proyecto',
    categoria: 'Desarrollo Web'
  },
  {
    id: 'web-dev-ecommerce',
    descripcion: 'Desarrollo de E-commerce',
    precioUnitario: 3500000,
    unidad: 'proyecto',
    categoria: 'Desarrollo Web'
  },
  {
    id: 'web-maintenance',
    descripcion: 'Mantenimiento de Sitio Web',
    precioUnitario: 150000,
    unidad: 'mes',
    categoria: 'Desarrollo Web'
  },

  // Desarrollo de Aplicaciones
  {
    id: 'app-mobile-basic',
    descripcion: 'Desarrollo de App Móvil Básica',
    precioUnitario: 3000000,
    unidad: 'proyecto',
    categoria: 'Desarrollo de Apps'
  },
  {
    id: 'app-mobile-advanced',
    descripcion: 'Desarrollo de App Móvil Avanzada',
    precioUnitario: 5000000,
    unidad: 'proyecto',
    categoria: 'Desarrollo de Apps'
  },
  {
    id: 'app-desktop',
    descripcion: 'Desarrollo de Aplicación de Escritorio',
    precioUnitario: 4000000,
    unidad: 'proyecto',
    categoria: 'Desarrollo de Apps'
  },
  {
    id: 'app-maintenance',
    descripcion: 'Mantenimiento de Aplicación',
    precioUnitario: 200000,
    unidad: 'mes',
    categoria: 'Desarrollo de Apps'
  },

  // Consultoría y Análisis
  {
    id: 'consulting-analysis',
    descripcion: 'Análisis y Consultoría de Sistemas',
    precioUnitario: 80000,
    unidad: 'hora',
    categoria: 'Consultoría'
  },
  {
    id: 'database-design',
    descripcion: 'Diseño de Base de Datos',
    precioUnitario: 1200000,
    unidad: 'proyecto',
    categoria: 'Consultoría'
  },
  {
    id: 'system-architecture',
    descripcion: 'Arquitectura de Sistemas',
    precioUnitario: 2000000,
    unidad: 'proyecto',
    categoria: 'Consultoría'
  },
  {
    id: 'tech-consulting',
    descripcion: 'Consultoría Tecnológica',
    precioUnitario: 100000,
    unidad: 'hora',
    categoria: 'Consultoría'
  },

  // Servicios de Soporte
  {
    id: 'support-basic',
    descripcion: 'Soporte Técnico Básico',
    precioUnitario: 50000,
    unidad: 'hora',
    categoria: 'Soporte'
  },
  {
    id: 'support-premium',
    descripcion: 'Soporte Técnico Premium',
    precioUnitario: 80000,
    unidad: 'hora',
    categoria: 'Soporte'
  },
  {
    id: 'support-24h',
    descripcion: 'Soporte 24/7',
    precioUnitario: 200000,
    unidad: 'mes',
    categoria: 'Soporte'
  },
  {
    id: 'remote-support',
    descripcion: 'Soporte Remoto',
    precioUnitario: 60000,
    unidad: 'hora',
    categoria: 'Soporte'
  },

  // Servicios de Infraestructura
  {
    id: 'server-setup',
    descripcion: 'Configuración de Servidores',
    precioUnitario: 800000,
    unidad: 'servidor',
    categoria: 'Infraestructura'
  },
  {
    id: 'cloud-migration',
    descripcion: 'Migración a la Nube',
    precioUnitario: 1500000,
    unidad: 'proyecto',
    categoria: 'Infraestructura'
  },
  {
    id: 'backup-system',
    descripcion: 'Sistema de Backup',
    precioUnitario: 600000,
    unidad: 'sistema',
    categoria: 'Infraestructura'
  },
  {
    id: 'security-audit',
    descripcion: 'Auditoría de Seguridad',
    precioUnitario: 1200000,
    unidad: 'auditoría',
    categoria: 'Infraestructura'
  },

  // Servicios de Marketing Digital
  {
    id: 'seo-basic',
    descripcion: 'Optimización SEO Básica',
    precioUnitario: 400000,
    unidad: 'mes',
    categoria: 'Marketing Digital'
  },
  {
    id: 'seo-advanced',
    descripcion: 'Optimización SEO Avanzada',
    precioUnitario: 800000,
    unidad: 'mes',
    categoria: 'Marketing Digital'
  },
  {
    id: 'social-media',
    descripcion: 'Gestión de Redes Sociales',
    precioUnitario: 300000,
    unidad: 'mes',
    categoria: 'Marketing Digital'
  },
  {
    id: 'google-ads',
    descripcion: 'Gestión de Google Ads',
    precioUnitario: 200000,
    unidad: 'mes',
    categoria: 'Marketing Digital'
  },

  // Servicios de Capacitación
  {
    id: 'training-basic',
    descripcion: 'Capacitación Básica',
    precioUnitario: 100000,
    unidad: 'hora',
    categoria: 'Capacitación'
  },
  {
    id: 'training-advanced',
    descripcion: 'Capacitación Avanzada',
    precioUnitario: 150000,
    unidad: 'hora',
    categoria: 'Capacitación'
  },
  {
    id: 'workshop',
    descripcion: 'Taller de Desarrollo',
    precioUnitario: 500000,
    unidad: 'taller',
    categoria: 'Capacitación'
  },
  {
    id: 'online-course',
    descripcion: 'Curso Online',
    precioUnitario: 800000,
    unidad: 'curso',
    categoria: 'Capacitación'
  }
];

// Función para obtener items por categoría
export const getItemsByCategory = () => {
  const categories = {};
  predefinedItems.forEach(item => {
    if (!categories[item.categoria]) {
      categories[item.categoria] = [];
    }
    categories[item.categoria].push(item);
  });
  return categories;
};

// Función para obtener un item por ID
export const getItemById = (id) => {
  return predefinedItems.find(item => item.id === id);
};

// Función para formatear precio en guaraníes
export const formatPrice = (price) => {
  return new Intl.NumberFormat('es-PY', {
    style: 'currency',
    currency: 'PYG',
    minimumFractionDigits: 0
  }).format(price);
}; 