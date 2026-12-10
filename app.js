/**
 * Biblioteca Conecta - Lógica de Interfaz
 * Diseñado de forma modular para escalar sin afectar las vistas existentes.
 */
document.addEventListener("DOMContentLoaded", () => {
  initSharedNavigation();

  // 1. Interfaz de Estudiantes Universitarios
  if (document.getElementById("catalogGrid")) {
    initStudentPortal();
  }

  // 2. Interfaz de Bibliotecarios
  if (document.getElementById("librarianPortal")) {
    initLibrarianPortal();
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

  const roomBookings = [
    {
      id: "SALA-01",
      student: "Estudiante Actual",
      room: "Sala B (Capacidad: 6 personas - Piso 2)",
      date: "2026-12-11",
      time: "14:00 - 16:00"
    }
  ];

  let currentCategory = "Todos";
  let currentSearch = "";

  const catalogGrid = document.getElementById("catalogGrid");
  const resultsCount = document.getElementById("resultsCount");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const loansContainer = document.getElementById("loansContainer");
  const roomForm = document.getElementById("roomReservationForm");
  const roomBookingsList = document.getElementById("roomBookingsList");
  const roomDateInput = document.getElementById("roomDate");

  if (roomDateInput) {
    const today = new Date().toISOString().split("T")[0];
    roomDateInput.min = today;
    roomDateInput.value = today;
  }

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

  renderCatalog();
  renderLoans();
  renderRoomBookings();
}

/* ==========================================================================
   4. INTERFAZ BIBLIOTECARIOS
   ========================================================================== */
function initLibrarianPortal() {
  // Libros recién registrados (simulación inicial)
  const registeredBooks = [
    {
      title: "Diseño de Sistemas Digitales",
      author: "John F. Wakerly",
      category: "Ingeniería",
      code: "TK7868.D5 W35"
    },
    {
      title: "Macroeconomía Avanzada",
      author: "David Romer",
      category: "Economía",
      code: "HB172.5 .R66"
    }
  ];

  // Préstamos de usuarios gestionados en la tabla
  const managedLoans = [
    {
      id: "P-301",
      user: "Ana Torres",
      userId: "20241089",
      bookTitle: "Derecho Constitucional Contemporáneo",
      dueDate: "2026-12-14",
      status: "Activo"
    },
    {
      id: "P-302",
      user: "Carlos Mendoza",
      userId: "20230412",
      bookTitle: "Cálculo de una Variable",
      dueDate: "2026-12-08",
      status: "Vencido"
    },
    {
      id: "P-303",
      user: "Elena Quispe",
      userId: "DNI-08452190",
      bookTitle: "Cien Años de Soledad",
      dueDate: "2026-12-19",
      status: "Activo"
    }
  ];

  // Reservas pendientes de aprobación o entrega
  const pendingReservations = [
    {
      id: "R-501",
      user: "Luis Fernández (20250199)",
      itemTitle: "Fundamentos de Ingeniería de Software",
      type: "Libro",
      requestDate: "2026-12-10",
      status: "Pendiente de entrega"
    },
    {
      id: "R-502",
      user: "Sofía Huamán (20240871)",
      itemTitle: "Sala C Multimedia (Piso 2)",
      type: "Sala de Estudio",
      requestDate: "2026-12-10",
      status: "Pendiente de confirmación"
    },
    {
      id: "R-503",
      user: "Jorge Vargas (DNI-07612340)",
      itemTitle: "Historia del Perú Contemporáneo",
      type: "Libro",
      requestDate: "2026-12-10",
      status: "Pendiente de entrega"
    }
  ];

  const registerForm = document.getElementById("registerBookForm");
  const registeredBooksList = document.getElementById("registeredBooksList");
  const loansTableBody = document.getElementById("librarianLoansBody");
  const reservationsGrid = document.getElementById("librarianReservationsGrid");

  /* ------------------------------------------------------------------------
     Renderizar últimos libros registrados
     ------------------------------------------------------------------------ */
  function renderRegisteredBooks() {
    registeredBooksList.innerHTML = registeredBooks
      .map(
        (book) => `
        <li class="booking-item">
          <div>
            <strong>${book.title}</strong>
            <span>Autor: ${book.author} · Categoría: ${book.category} · Cód: ${book.code}</span>
          </div>
          <span class="status-badge status-available">En catálogo</span>
        </li>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Renderizar tabla de préstamos de usuarios
     ------------------------------------------------------------------------ */
  function renderLoansTable() {
    loansTableBody.innerHTML = managedLoans
      .map((loan) => {
        const isReturned = loan.status === "Devuelto";
        const statusClass =
          loan.status === "Activo"
            ? "status-reserved"
            : loan.status === "Devuelto"
            ? "status-available"
            : "status-borrowed";

        return `
          <tr>
            <td>
              <strong>${loan.user}</strong>
              <span class="table-subtext">ID: ${loan.userId}</span>
            </td>
            <td>${loan.bookTitle}</td>
            <td>${loan.dueDate}</td>
            <td><span class="status-badge ${statusClass}">${loan.status}</span></td>
            <td>
              <div class="action-group">
                <button 
                  type="button" 
                  class="btn btn-accent btn-sm return-loan-btn" 
                  data-id="${loan.id}"
                  ${isReturned ? "disabled" : ""}
                >
                  ${isReturned ? "Devuelto" : "Registrar Devolución"}
                </button>
                <button 
                  type="button" 
                  class="btn btn-secondary btn-sm extend-loan-btn" 
                  data-id="${loan.id}"
                  ${isReturned ? "disabled" : ""}
                >
                  +7 días
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Renderizar tarjetas de administración de reservas
     ------------------------------------------------------------------------ */
  function renderReservations() {
    if (pendingReservations.length === 0) {
      reservationsGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No hay reservas pendientes por gestionar.</strong></p>
          <p>Todas las solicitudes han sido atendidas.</p>
        </div>
      `;
      return;
    }

    reservationsGrid.innerHTML = pendingReservations
      .map(
        (res) => `
        <article class="card">
          <div>
            <div class="item-meta">
              <span class="tag-category">${res.type}</span>
              <span class="status-badge status-reserved">${res.status}</span>
            </div>
            <h3 class="item-title">${res.itemTitle}</h3>
            <p class="item-author"><strong>Solicitante:</strong> ${res.user}</p>
            <p class="item-code">Fecha de solicitud: ${res.requestDate}</p>
          </div>
          <div class="action-group">
            <button type="button" class="btn btn-accent btn-sm approve-res-btn" data-id="${res.id}">
              Aprobar y Entregar
            </button>
            <button type="button" class="btn btn-danger-outline btn-sm cancel-res-btn" data-id="${res.id}">
              Cancelar
            </button>
          </div>
        </article>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Evento: Registrar nuevo libro
     ------------------------------------------------------------------------ */
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value;
    const code = document.getElementById("bookCode").value.trim();

    if (!title || !author || !category || !code) return;

    registeredBooks.unshift({ title, author, category, code });
    renderRegisteredBooks();
    registerForm.reset();
    showToast(`Libro "${title}" registrado correctamente en el catálogo.`);
  });

  /* ------------------------------------------------------------------------
     Eventos: Devolver o extender préstamo en tabla
     ------------------------------------------------------------------------ */
  loansTableBody.addEventListener("click", (e) => {
    const returnBtn = e.target.closest(".return-loan-btn");
    const extendBtn = e.target.closest(".extend-loan-btn");

    if (returnBtn) {
      const loan = managedLoans.find((item) => item.id === returnBtn.dataset.id);
      if (loan && loan.status !== "Devuelto") {
        loan.status = "Devuelto";
        renderLoansTable();
        showToast(`Devolución confirmada: "${loan.bookTitle}" de ${loan.user}.`);
      }
    }

    if (extendBtn) {
      const loan = managedLoans.find((item) => item.id === extendBtn.dataset.id);
      if (loan && loan.status !== "Devuelto") {
        const currentDue = new Date(loan.dueDate + "T00:00:00");
        currentDue.setDate(currentDue.getDate() + 7);
        loan.dueDate = currentDue.toISOString().split("T")[0];
        loan.status = "Activo";
        renderLoansTable();
        showToast(`Plazo ampliado hasta el ${loan.dueDate} para ${loan.user}.`);
      }
    }
  });

  /* ------------------------------------------------------------------------
     Eventos: Aprobar o cancelar reservas pendientes
     ------------------------------------------------------------------------ */
  reservationsGrid.addEventListener("click", (e) => {
    const approveBtn = e.target.closest(".approve-res-btn");
    const cancelBtn = e.target.closest(".cancel-res-btn");

    if (approveBtn) {
      const index = pendingReservations.findIndex((r) => r.id === approveBtn.dataset.id);
      if (index !== -1) {
        const approved = pendingReservations.splice(index, 1)[0];

        // Si es un libro, se incorpora automáticamente a la tabla de préstamos activos
        if (approved.type === "Libro") {
          const due = new Date();
          due.setDate(due.getDate() + 7);
          managedLoans.unshift({
            id: `P-${Date.now()}`,
            user: approved.user,
            userId: "Reserva aprobada",
            bookTitle: approved.itemTitle,
            dueDate: due.toISOString().split("T")[0],
            status: "Activo"
          });
          renderLoansTable();
        }

        renderReservations();
        showToast(`Reserva aprobada y entregada a ${approved.user}.`);
      }
    }

    if (cancelBtn) {
      const index = pendingReservations.findIndex((r) => r.id === cancelBtn.dataset.id);
      if (index !== -1) {
        const canceled = pendingReservations.splice(index, 1)[0];
        renderReservations();
        showToast(`Reserva cancelada: "${canceled.itemTitle}".`);
      }
    }
  });

  // Renderizado inicial de bibliotecarios
  renderRegisteredBooks();
  renderLoansTable();
  renderReservations();
}
