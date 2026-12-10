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

  // 3. Interfaz de Adultos Mayores
  if (document.getElementById("seniorPortal")) {
    initSeniorPortal();
  }
});

/* ==========================================================================
   1. NAVEGACIÓN COMPARTIDA (MENÚ MÓVIL Y ENLACES ENTRE INTERFACES)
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
  }, 5000);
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

    // Prevención de errores: evitar reserva duplicada de misma sala, fecha y horario
    const isDuplicate = roomBookings.some(
      (b) => b.room === room && b.date === date && b.time === time
    );
    if (isDuplicate) {
      showToast("Esa sala ya está reservada en la fecha y horario elegidos. Selecciona otro turno.");
      return;
    }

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

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value;
    const code = document.getElementById("bookCode").value.trim();

    if (!title || !author || !category || !code) return;

    // Prevención de errores: evitar códigos de ubicación duplicados
    const codeExists = registeredBooks.some(
      (b) => b.code.toLowerCase() === code.toLowerCase()
    );
    if (codeExists) {
      showToast(`El código "${code}" ya pertenece a otro ejemplar registrado.`);
      return;
    }

    registeredBooks.unshift({ title, author, category, code });
    renderRegisteredBooks();
    registerForm.reset();
    showToast(`Libro "${title}" registrado correctamente en el catálogo.`);
  });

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

  reservationsGrid.addEventListener("click", (e) => {
    const approveBtn = e.target.closest(".approve-res-btn");
    const cancelBtn = e.target.closest(".cancel-res-btn");

    if (approveBtn) {
      const index = pendingReservations.findIndex((r) => r.id === approveBtn.dataset.id);
      if (index !== -1) {
        const approved = pendingReservations.splice(index, 1)[0];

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

  renderRegisteredBooks();
  renderLoansTable();
  renderReservations();
}

/* ==========================================================================
   5. INTERFAZ ADULTOS MAYORES
   ========================================================================== */
function initSeniorPortal() {
  const seniorBooks = [
    {
      id: "AM-01",
      title: "Cien Años de Soledad",
      author: "Gabriel García Márquez",
      genre: "Novela Clásica · Letra Grande",
      location: "Estante 1 - Planta Baja (Sin escaleras)",
      status: "Disponible"
    },
    {
      id: "AM-02",
      title: "La Casa de los Espíritus",
      author: "Isabel Allende",
      genre: "Novela Histórica",
      location: "Estante 1 - Planta Baja (Sin escaleras)",
      status: "Disponible"
    },
    {
      id: "AM-03",
      title: "Cocina Tradicional y Recetas de Casa",
      author: "Teresa Ocampo",
      genre: "Gastronomía y Hogar",
      location: "Estante 2 - Planta Baja",
      status: "Disponible"
    },
    {
      id: "AM-04",
      title: "El Amor en los Tiempos del Cólera",
      author: "Gabriel García Márquez",
      genre: "Romance y Literatura",
      location: "Estante 1 - Planta Baja",
      status: "Prestado"
    },
    {
      id: "AM-05",
      title: "Jardinería Práctica y Plantas Medicinales",
      author: "Carlos Rivera",
      genre: "Salud y Naturaleza",
      location: "Estante 3 - Planta Baja",
      status: "Disponible"
    },
    {
      id: "AM-06",
      title: "Historia y Tradiciones de Nuestra Ciudad",
      author: "María Elena Basadre",
      genre: "Historia y Cultura",
      location: "Estante 2 - Planta Baja",
      status: "Disponible"
    }
  ];

  const simulatedVoiceQueries = [
    { spoken: "Libros de Gabriel García Márquez", filter: "García Márquez" },
    { spoken: "Quiero un libro de cocina tradicional", filter: "Cocina" },
    { spoken: "Busco La casa de los espíritus", filter: "Casa de los Espíritus" },
    { spoken: "Libros sobre jardinería y plantas", filter: "Jardinería" }
  ];
  let voiceIndex = 0;

  const seniorRequests = [];

  let fontScale = 112;
  const minScale = 100;
  const maxScale = 148;

  const decreaseFontBtn = document.getElementById("decreaseFontBtn");
  const increaseFontBtn = document.getElementById("increaseFontBtn");
  const fontSizeIndicator = document.getElementById("fontSizeIndicator");
  const toggleContrastBtn = document.getElementById("toggleContrastBtn");

  const searchInput = document.getElementById("seniorSearchInput");
  const voiceSearchBtn = document.getElementById("voiceSearchBtn");
  const clearBtn = document.getElementById("seniorClearBtn");
  const voiceStatusBox = document.getElementById("voiceStatusBox");
  const resultsCount = document.getElementById("seniorResultsCount");
  const catalogGrid = document.getElementById("seniorCatalogGrid");
  const loansList = document.getElementById("seniorLoansList");

  function updateFontScale() {
    document.documentElement.style.fontSize = `${fontScale}%`;
    fontSizeIndicator.textContent = `${fontScale}%`;
    decreaseFontBtn.disabled = fontScale <= minScale;
    increaseFontBtn.disabled = fontScale >= maxScale;
  }

  decreaseFontBtn.addEventListener("click", () => {
    if (fontScale > minScale) {
      fontScale -= 12;
      updateFontScale();
      showToast(`Tamaño de letra ajustado al ${fontScale}%.`);
    }
  });

  increaseFontBtn.addEventListener("click", () => {
    if (fontScale < maxScale) {
      fontScale += 12;
      updateFontScale();
      showToast(`Tamaño de letra aumentado al ${fontScale}%.`);
    }
  });

  toggleContrastBtn.addEventListener("click", () => {
    const isHighContrast = document.body.classList.toggle("high-contrast");
    toggleContrastBtn.setAttribute("aria-pressed", String(isHighContrast));
    toggleContrastBtn.textContent = isHighContrast
      ? "Desactivar Alto Contraste"
      : "Activar Alto Contraste";
    showToast(
      isHighContrast
        ? "Modo Alto Contraste activado para una lectura más nítida."
        : "Colores normales restaurados."
    );
  });

  function renderSeniorCatalog() {
    const query = searchInput.value.trim().toLowerCase();

    const filtered = seniorBooks.filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.genre.toLowerCase().includes(query)
    );

    resultsCount.textContent =
      filtered.length === 1
        ? "Se encontró 1 libro disponible para revisar:"
        : `Se encontraron ${filtered.length} libros en el catálogo:`;

    if (filtered.length === 0) {
      catalogGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No encontramos ningún libro con "${searchInput.value}".</strong></p>
          <p>Presione el botón azul "Mostrar Todos" para volver a ver la lista completa de libros.</p>
        </div>
      `;
      return;
    }

    catalogGrid.innerHTML = filtered
      .map((book) => {
        const isAvailable = book.status === "Disponible";
        const statusClass = isAvailable
          ? "status-available"
          : book.status === "Solicitado"
          ? "status-reserved"
          : "status-borrowed";

        return `
          <article class="card">
            <div>
              <div class="item-meta">
                <span class="tag-category">${book.genre}</span>
                <span class="status-badge ${statusClass}">${book.status}</span>
              </div>
              <h3 class="item-title">${book.title}</h3>
              <p class="item-author"><strong>Autor:</strong> ${book.author}</p>
              <p class="item-code"><strong>Ubicación:</strong> ${book.location}</p>
            </div>
            <button 
              type="button" 
              class="btn ${isAvailable ? "btn-accent" : "btn-secondary"} btn-large btn-block senior-request-btn" 
              data-id="${book.id}"
              ${!isAvailable ? "disabled" : ""}
            >
              ${
                isAvailable
                  ? "Solicitar Préstamo"
                  : book.status === "Solicitado"
                  ? "Libro Ya Solicitado"
                  : "No Disponible Ahora"
              }
            </button>
          </article>
        `;
      })
      .join("");
  }

  function renderSeniorLoans() {
    if (seniorRequests.length === 0) {
      loansList.innerHTML = `
        <div class="empty-state">
          <p><strong>Aún no ha solicitado ningún libro.</strong></p>
          <p>Cuando elija un libro arriba y presione "Solicitar Préstamo", aparecerá aquí.</p>
        </div>
      `;
      return;
    }

    loansList.innerHTML = seniorRequests
      .map(
        (req) => `
        <article class="card loan-card">
          <div>
            <div class="item-meta">
              <span class="tag-category">Préstamo Confirmado</span>
              <span class="status-badge status-available">Listo para recoger</span>
            </div>
            <h3 class="item-title">${req.title}</h3>
            <p class="item-author"><strong>Autor:</strong> ${req.author}</p>
            <div class="loan-due">
              Puede recogerlo en el módulo de Planta Baja o solicitar envío a domicilio. Plazo: 15 días.
            </div>
          </div>
          <button 
            type="button" 
            class="btn btn-danger-outline btn-large btn-block senior-cancel-req-btn" 
            data-id="${req.id}"
          >
            Cancelar Solicitud
          </button>
        </article>
      `
      )
      .join("");
  }

  searchInput.addEventListener("input", () => {
    voiceStatusBox.hidden = true;
    renderSeniorCatalog();
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    voiceStatusBox.hidden = true;
    renderSeniorCatalog();
    showToast("Mostrando todos los libros disponibles.");
  });

  voiceSearchBtn.addEventListener("click", () => {
    voiceStatusBox.hidden = false;
    voiceStatusBox.textContent = "🎙️ Escuchando su voz... Por favor espere un momento.";
    voiceSearchBtn.disabled = true;

    setTimeout(() => {
      const sample = simulatedVoiceQueries[voiceIndex % simulatedVoiceQueries.length];
      voiceIndex += 1;

      searchInput.value = sample.filter;
      voiceStatusBox.textContent = `✅ Usted dijo: "${sample.spoken}". Mostrando resultados abajo.`;
      voiceSearchBtn.disabled = false;
      renderSeniorCatalog();
    }, 1100);
  });

  catalogGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".senior-request-btn");
    if (!btn) return;

    const book = seniorBooks.find((b) => b.id === btn.dataset.id);
    if (book && book.status === "Disponible") {
      book.status = "Solicitado";
      seniorRequests.unshift(book);

      renderSeniorCatalog();
      renderSeniorLoans();
      showToast(`¡Listo! Ha solicitado el libro "${book.title}". Puede verlo en la sección Sus Libros Solicitados.`);
    }
  });

  // Autonomía y recuperación de errores: permite cancelar una solicitud realizada por equivocación
  loansList.addEventListener("click", (e) => {
    const btn = e.target.closest(".senior-cancel-req-btn");
    if (!btn) return;

    const bookId = btn.dataset.id;
    const reqIndex = seniorRequests.findIndex((r) => r.id === bookId);

    if (reqIndex !== -1) {
      const canceledBook = seniorRequests.splice(reqIndex, 1)[0];
      const originalBook = seniorBooks.find((b) => b.id === bookId);
      if (originalBook) {
        originalBook.status = "Disponible";
      }

      renderSeniorCatalog();
      renderSeniorLoans();
      showToast(`Se canceló la solicitud de "${canceledBook.title}". El libro vuelve a estar disponible.`);
    }
  });

  updateFontScale();
  renderSeniorCatalog();
  renderSeniorLoans();
}
