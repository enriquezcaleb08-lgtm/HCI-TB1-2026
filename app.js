/**
 * Biblioteca Conecta - Lógica de Interfaz
 * Diseñado de forma modular para escalar sin afectar las vistas existentes.
 */
document.addEventListener("DOMContentLoaded", () => {
  initSharedNavigation();

  // Inicializa la interfaz de Estudiantes Universitarios si sus elementos están presentes
  if (document.getElementById("catalogGrid")) {
    initStudentPortal();
  }
});

/* ==========================================================================
   1. NAVEGACIÓN COMPARTIDA (MENÚ MÓVIL)
   ========================================================================== */
function initSharedNavigation() {
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (!menuToggle || !mainNav) return;

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    mainNav.classList.toggle("open");
  });
}

/* ==========================================================================
   2. SISTEMA DE NOTIFICACIONES VISUALES
   ========================================================================== */
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById("toastNotification");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.hidden = true;
  }, 4000);
}

/* ==========================================================================
   3. INTERFAZ ESTUDIANTES UNIVERSITARIOS
   ========================================================================== */
function initStudentPortal() {
  // Datos simulados del catálogo universitario (Libros y Tesis)
  const catalogItems = [
    {
      id: "LIB-101",
      type: "Libro",
      title: "Fundamentos de Ingeniería de Software",
      author: "Ian Sommerville",
      category: "Ingeniería",
      code: "QA76.758 .S66",
      status: "Disponible"
    },
    {
      id: "LIB-102",
      type: "Libro",
      title: "Anatomía con Orientación Clínica",
      author: "Keith L. Moore",
      category: "Ciencias de la Salud",
      code: "QM23.2 .M66",
      status: "Disponible"
    },
    {
      id: "TES-201",
      type: "Tesis",
      title: "Optimización de redes eléctricas inteligentes mediante aprendizaje automático",
      author: "Valeria Mendoza Ríos",
      category: "Tesis",
      code: "T-ING-2025-042",
      status: "Disponible"
    },
    {
      id: "LIB-103",
      type: "Libro",
      title: "Derecho Constitucional Contemporáneo",
      author: "Carlos Bernal Pulido",
      category: "Derecho",
      code: "K3165 .B47",
      status: "Prestado"
    },
    {
      id: "LIB-104",
      type: "Libro",
      title: "Principios de Economía",
      author: "N. Gregory Mankiw",
      category: "Economía",
      code: "HB171.5 .M36",
      status: "Disponible"
    },
    {
      id: "TES-202",
      type: "Tesis",
      title: "Impacto de las microfinanzas en emprendimientos juveniles urbanos",
      author: "Diego Paredes Salazar",
      category: "Tesis",
      code: "T-ECO-2026-019",
      status: "Disponible"
    },
    {
      id: "LIB-105",
      type: "Libro",
      title: "Estructuras de Datos y Algoritmos en Java",
      author: "Michael T. Goodrich",
      category: "Ingeniería",
      code: "QA76.73.J38 G66",
      status: "Disponible"
    },
    {
      id: "LIB-106",
      type: "Libro",
      title: "Fisiología Médica",
      author: "Arthur C. Guyton",
      category: "Ciencias de la Salud",
      code: "QP34.5 .G89",
      status: "Disponible"
    }
  ];

  // Préstamos vigentes simulados del estudiante
  const studentLoans = [
    {
      id: "PREST-01",
      title: "Cálculo de una Variable: Trascendentes Tempranas",
      author: "James Stewart",
      dueDate: "2026-12-16",
      renewed: false,
      recordType: "Préstamo Activo"
    },
    {
      id: "PREST-02",
      title: "Introducción al Derecho Civil Patrimonial",
      author: "Luis Díez-Picazo",
      dueDate: "2026-12-18",
      renewed: false,
      recordType: "Préstamo Activo"
    }
  ];

  // Reservas de salas simuladas
  const roomBookings = [
    {
      id: "SALA-01",
      student: "Estudiante Actual",
      room: "Sala B (Capacidad: 6 personas - Piso 2)",
      date: "2026-12-11",
      time: "14:00 - 16:00"
    }
  ];

  // Estado de búsqueda y filtro
  let currentCategory = "Todos";
  let currentSearch = "";

  // Referencias al DOM
  const catalogGrid = document.getElementById("catalogGrid");
  const resultsCount = document.getElementById("resultsCount");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const loansContainer = document.getElementById("loansContainer");
  const roomForm = document.getElementById("roomReservationForm");
  const roomBookingsList = document.getElementById("roomBookingsList");
  const roomDateInput = document.getElementById("roomDate");

  // Configurar fecha mínima de hoy en el selector de fecha de salas
  if (roomDateInput) {
    const today = new Date().toISOString().split("T")[0];
    roomDateInput.min = today;
    roomDateInput.value = today;
  }

  /* ------------------------------------------------------------------------
     Renderizado del Catálogo con Buscador y Filtros
     ------------------------------------------------------------------------ */
  function renderCatalog() {
    const query = currentSearch.trim().toLowerCase();

    const filteredItems = catalogItems.filter((item) => {
      const matchesCategory =
        currentCategory === "Todos" ||
        item.category === currentCategory ||
        (currentCategory === "Tesis" && item.type === "Tesis");

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.author.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    resultsCount.textContent = `Mostrando ${filteredItems.length} material(es) en "${currentCategory}"`;

    if (filteredItems.length === 0) {
      catalogGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No se encontraron resultados para tu búsqueda.</strong></p>
          <p>Intenta con otro título, autor o selecciona la categoría "Todos".</p>
        </div>
      `;
      return;
    }

    catalogGrid.innerHTML = filteredItems
      .map((item) => {
        const isAvailable = item.status === "Disponible";
        const statusClass =
          item.status === "Disponible"
            ? "status-available"
            : item.status === "Reservado"
            ? "status-reserved"
            : "status-borrowed";

        return `
          <article class="card">
            <div>
              <div class="item-meta">
                <span class="tag-category">${item.type} · ${item.category}</span>
                <span class="status-badge ${statusClass}">${item.status}</span>
              </div>
              <h3 class="item-title">${item.title}</h3>
              <p class="item-author"><strong>Autor:</strong> ${item.author}</p>
              <p class="item-code">Código de ubicación: ${item.code}</p>
            </div>
            <button 
              type="button" 
              class="btn ${isAvailable ? "btn-accent" : "btn-secondary"} btn-block reserve-material-btn" 
              data-id="${item.id}"
              ${!isAvailable ? "disabled" : ""}
            >
              ${isAvailable ? "Reservar Material" : item.status}
            </button>
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Renderizado de Préstamos Activos y Reservas
     ------------------------------------------------------------------------ */
  function renderLoans() {
    if (studentLoans.length === 0) {
      loansContainer.innerHTML = `
        <div class="empty-state">
          <p>No tienes préstamos ni reservas activas en este momento.</p>
        </div>
      `;
      return;
    }

    loansContainer.innerHTML = studentLoans
      .map((loan) => {
        const isReservation = loan.recordType === "Reserva para Retiro";
        return `
          <article class="card loan-card">
            <div>
              <div class="item-meta">
                <span class="tag-category">${loan.recordType}</span>
                ${loan.renewed ? '<span class="status-badge status-available">Renovado</span>' : ""}
              </div>
              <h3 class="item-title">${loan.title}</h3>
              <p class="item-author"><strong>Autor:</strong> ${loan.author}</p>
              <div class="loan-due">
                ${isReservation ? "Retirar antes del:" : "Fecha límite de devolución:"} ${loan.dueDate}
              </div>
            </div>
            ${
              isReservation
                ? `<button type="button" class="btn btn-secondary btn-block" disabled>Pendiente de recojo en módulo</button>`
                : `<button 
                    type="button" 
                    class="btn btn-accent btn-block renew-loan-btn" 
                    data-id="${loan.id}"
                    ${loan.renewed ? "disabled" : ""}
                  >
                    ${loan.renewed ? "Préstamo Ya Renovado" : "Renovar Préstamo (+7 días)"}
                  </button>`
            }
          </article>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Renderizado de Reservas de Salas
     ------------------------------------------------------------------------ */
  function renderRoomBookings() {
    if (roomBookings.length === 0) {
      roomBookingsList.innerHTML = `
        <li class="booking-item">
          <span>Aún no has reservado ninguna sala de estudio.</span>
        </li>
      `;
      return;
    }

    roomBookingsList.innerHTML = roomBookings
      .map(
        (booking) => `
        <li class="booking-item">
          <div>
            <strong>${booking.room}</strong>
            <span>Fecha: ${booking.date} | Horario: ${booking.time}</span>
          </div>
          <button type="button" class="btn-cancel-small cancel-room-btn" data-id="${booking.id}">
            Cancelar
          </button>
        </li>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Eventos del Buscador y Filtros
     ------------------------------------------------------------------------ */
  searchInput.addEventListener("input", (e) => {
    currentSearch = e.target.value;
    renderCatalog();
  });

  clearSearchBtn.addEventListener("click", () => {
    currentSearch = "";
    searchInput.value = "";
    currentCategory = "Todos";
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === "Todos");
    });
    renderCatalog();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      currentCategory = button.dataset.category;
      renderCatalog();
    });
  });

  /* ------------------------------------------------------------------------
     Evento para Reservar Material del Catálogo
     ------------------------------------------------------------------------ */
  catalogGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".reserve-material-btn");
    if (!btn) return;

    const itemId = btn.dataset.id;
    const item = catalogItems.find((entry) => entry.id === itemId);

    if (item && item.status === "Disponible") {
      item.status = "Reservado";

      const pickupDate = new Date();
      pickupDate.setDate(pickupDate.getDate() + 2);
      const formattedDate = pickupDate.toISOString().split("T")[0];

      studentLoans.unshift({
        id: `RES-${Date.now()}`,
        title: item.title,
        author: item.author,
        dueDate: formattedDate,
        renewed: false,
        recordType: "Reserva para Retiro"
      });

      renderCatalog();
      renderLoans();
      showToast(`Material reservado: "${item.title}". Revisa la sección Mis Préstamos.`);
    }
  });

  /* ------------------------------------------------------------------------
     Evento para Renovar Préstamo (+7 días)
     ------------------------------------------------------------------------ */
  loansContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".renew-loan-btn");
    if (!btn) return;

    const loanId = btn.dataset.id;
    const loan = studentLoans.find((entry) => entry.id === loanId);

    if (loan && !loan.renewed) {
      const currentDue = new Date(loan.dueDate + "T00:00:00");
      currentDue.setDate(currentDue.getDate() + 7);
      loan.dueDate = currentDue.toISOString().split("T")[0];
      loan.renewed = true;

      renderLoans();
      showToast(`Préstamo renovado hasta el ${loan.dueDate}.`);
    }
  });

  /* ------------------------------------------------------------------------
     Eventos de Reserva y Cancelación de Salas de Estudio
     ------------------------------------------------------------------------ */
  roomForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const student = document.getElementById("studentName").value.trim();
    const room = document.getElementById("roomSelect").value;
    const date = document.getElementById("roomDate").value;
    const time = document.getElementById("roomTime").value;

    if (!student || !room || !date || !time) return;

    roomBookings.unshift({
      id: `SALA-${Date.now()}`,
      student,
      room,
      date,
      time
    });

    renderRoomBookings();
    roomForm.reset();
    if (roomDateInput) {
      roomDateInput.value = new Date().toISOString().split("T")[0];
    }
    showToast(`Sala reservada con éxito para el ${date} (${time}).`);
  });

  roomBookingsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".cancel-room-btn");
    if (!btn) return;

    const bookingId = btn.dataset.id;
    const index = roomBookings.findIndex((b) => b.id === bookingId);

    if (index !== -1) {
      roomBookings.splice(index, 1);
      renderRoomBookings();
      showToast("La reserva de sala fue cancelada.");
    }
  });

  // Renderizado inicial de los componentes
  renderCatalog();
  renderLoans();
  renderRoomBookings();
}
