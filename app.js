/* =========================================================
   Conecta Salud+ | Lógica Interactiva (Vanilla JS)
   ========================================================= */

(function () {
  "use strict";

  /* -------------------- DATOS INICIALES (Fieles a los bocetos) -------------------- */
  const HEALTH_CENTERS = [
    {
      id: "sede-san-miguel",
      name: "Sede San Miguel",
      address: "Av. La Marina 4053, San Miguel",
      district: "San Miguel",
      hours: "Atención las 24 horas",
      openNow: true,
      phone: "(01) 514-2400",
      specialties: ["Medicina General", "Cardiología", "Pediatría", "Emergencias"]
    },
    {
      id: "sede-jesus-maria",
      name: "Sede Jesús María",
      address: "Av. Arnaldo Márquez 1053, Jesús María",
      district: "Jesús María",
      hours: "Atención 9:00 a.m. - 23:00 p.m.",
      openNow: true,
      phone: "(01) 463-1053",
      specialties: ["Medicina General", "Dermatología", "Ginecología", "Traumatología"]
    },
    {
      id: "sede-smp",
      name: "Sede San Martín de Porres",
      address: "Av. Túpac Amaru 1508, SMP",
      district: "San Martín de Porres",
      hours: "Atención 9:00 a.m. - 22:00 p.m.",
      openNow: true,
      phone: "(01) 534-1508",
      specialties: ["Medicina General", "Pediatría", "Nutrición", "Odontología"]
    }
  ];

  const DOCTORS_BY_SPECIALTY = {
    "Medicina General": ["Dra. Carmen Quispe Rojas", "Dr. Alejandro Salas Vera"],
    "Cardiología": ["Dr. Roberto Mendoza León", "Dra. Sofía Chávez Ruiz"],
    "Pediatría": ["Dra. Patricia Huamán Flores", "Dr. Diego Torres Medina"],
    "Dermatología": ["Dra. Valeria Campos Ortiz"],
    "Ginecología": ["Dra. Elena Paredes Castro"],
    "Traumatología": ["Dr. Jorge Navarro Silva"],
    "Nutrición": ["Lic. Gabriela Soto Díaz"],
    "Odontología": ["Dr. Martín Herrera Cruz"],
    "Emergencias": ["Equipo Médico de Guardia 24h"]
  };

  const TIME_SLOTS = [
    "09:00 a.m.",
    "10:00 a.m.",
    "11:30 a.m.",
    "02:00 p.m.",
    "03:30 p.m.",
    "05:00 p.m."
  ];

  const INITIAL_PATIENTS = [
    {
      id: "PAT-001",
      name: "Valentín Tuesta",
      age: 19,
      dni: "74829103",
      phone: "984 210 334",
      lastReason: "Control preventivo y evaluación respiratoria",
      status: "En seguimiento",
      center: "Av. La Marina 4053, San Miguel",
      notes: [
        {
          date: "04 Dic 2026",
          text: "Paciente presenta evolución favorable. Se indica control en 15 días y mantener hidratación."
        }
      ]
    },
    {
      id: "PAT-002",
      name: "Mónica Galindo",
      age: 26,
      dni: "70294815",
      phone: "991 540 872",
      lastReason: "Chequeo cardiológico rutinario",
      status: "Estable",
      center: "Av. Arnaldo Márquez 1053, Jesús María",
      notes: [
        {
          date: "02 Dic 2026",
          text: "Electrocardiograma normal. Presión arterial 115/75 mmHg. Alta de control semestral."
        }
      ]
    },
    {
      id: "PAT-003",
      name: "Benito Camelo",
      age: 44,
      dni: "42819054",
      phone: "976 301 445",
      lastReason: "Dolor lumbar crónico y terapia física",
      status: "Control pendiente",
      center: "Av. Túpac Amaru 1508, SMP",
      notes: [
        {
          date: "30 Nov 2026",
          text: "Se prescriben 6 sesiones de fisioterapia y evaluación traumatológica al finalizar."
        }
      ]
    }
  ];

  const NAV_ITEMS_BY_ROLE = {
    patient: [
      { id: "inicio", label: "Inicio" },
      { id: "agendar", label: "Reservar cita" },
      { id: "mis-citas", label: "Mis citas" },
      { id: "perfil", label: "Perfil" },
      { id: "centros", label: "Centros de Atención" }
    ],
    doctor: [
      { id: "inicio", label: "Inicio" },
      { id: "pacientes", label: "Pacientes Registrados" }
    ]
  };

  /* -------------------- ESTADO DE LA APLICACIÓN -------------------- */
  const state = {
    role: "patient",
    currentView: "agendar",
    patientViewMode: "cards",
    calendarYear: 2026,
    calendarMonth: 11, // Diciembre 2026 (0-indexado)
    selectedDate: "2026-12-09",
    selectedTime: "10:00 a.m.",
    patients: [...INITIAL_PATIENTS],
    appointments: [
      {
        code: "CS-2026-104",
        patientName: "Lucía Fernández Paredes",
        dni: "74528190",
        phone: "987 654 321",
        center: "Av. La Marina 4053, San Miguel",
        specialty: "Medicina General",
        doctor: "Dra. Carmen Quispe Rojas",
        date: "2026-12-07",
        time: "11:30 a.m.",
        status: "Confirmada"
      }
    ],
    activePatientId: null
  };

  /* -------------------- REFERENCIAS AL DOM -------------------- */
  const el = {
    appShell: document.getElementById("appShell"),
    sidebarNav: document.getElementById("sidebarNav"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    menuToggleBtn: document.getElementById("menuToggleBtn"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    rolePatientBtn: document.getElementById("rolePatientBtn"),
    roleDoctorBtn: document.getElementById("roleDoctorBtn"),
    helpBtn: document.getElementById("helpBtn"),

    // Booking
    bookingForm: document.getElementById("bookingForm"),
    patientName: document.getElementById("patientName"),
    patientDni: document.getElementById("patientDni"),
    patientPhone: document.getElementById("patientPhone"),
    bookingCenter: document.getElementById("bookingCenter"),
    bookingSpecialty: document.getElementById("bookingSpecialty"),
    bookingDoctor: document.getElementById("bookingDoctor"),
    prevMonthBtn: document.getElementById("prevMonthBtn"),
    nextMonthBtn: document.getElementById("nextMonthBtn"),
    calendarMonthLabel: document.getElementById("calendarMonthLabel"),
    calendarDays: document.getElementById("calendarDays"),
    selectedDateLabel: document.getElementById("selectedDateLabel"),
    timeSlotsGrid: document.getElementById("timeSlotsGrid"),
    bookingSummary: document.getElementById("bookingSummary"),
    bookingError: document.getElementById("bookingError"),

    // Centers
    centerSearchInput: document.getElementById("centerSearchInput"),
    districtFilter: document.getElementById("districtFilter"),
    specialtyFilter: document.getElementById("specialtyFilter"),
    centersList: document.getElementById("centersList"),

    // Patients
    kpiTodayAppointments: document.getElementById("kpiTodayAppointments"),
    kpiTotalPatients: document.getElementById("kpiTotalPatients"),
    kpiActiveFollowup: document.getElementById("kpiActiveFollowup"),
    patientSearchInput: document.getElementById("patientSearchInput"),
    statusFilter: document.getElementById("statusFilter"),
    modeCardsBtn: document.getElementById("modeCardsBtn"),
    modeTableBtn: document.getElementById("modeTableBtn"),
    patientsCardsContainer: document.getElementById("patientsCardsContainer"),
    patientsTableContainer: document.getElementById("patientsTableContainer"),
    patientsTableBody: document.getElementById("patientsTableBody"),

    // Home & My Appointments & Profile
    homeQuickActions: document.getElementById("homeQuickActions"),
    myAppointmentsList: document.getElementById("myAppointmentsList"),
    profileName: document.getElementById("profileName"),
    profileDni: document.getElementById("profileDni"),
    profilePhone: document.getElementById("profilePhone"),
    profileCenter: document.getElementById("profileCenter"),

    // Modal
    appModal: document.getElementById("appModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalFooter: document.getElementById("modalFooter"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),

    // Drawer
    historyDrawer: document.getElementById("historyDrawer"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerSubtitle: document.getElementById("drawerSubtitle"),
    drawerPatientMeta: document.getElementById("drawerPatientMeta"),
    drawerNotesList: document.getElementById("drawerNotesList"),
    drawerCloseBtn: document.getElementById("drawerCloseBtn"),
    addNoteForm: document.getElementById("addNoteForm"),
    newNoteText: document.getElementById("newNoteText"),
    newNoteStatus: document.getElementById("newNoteStatus")
  };

  /* -------------------- ICONOS SVG (Estilo limpio de bocetos) -------------------- */
  const ICON_BUILDING = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="10" height="18" rx="1"></rect>
      <rect x="14" y="8" width="6" height="13" rx="1"></rect>
      <path d="M7 7h1M10 7h1M7 11h1M10 11h1M7 15h1M10 15h1M17 12h1M17 16h1"></path>
    </svg>
  `;

  const ICON_USER = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4"></circle>
      <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5"></path>
    </svg>
  `;

  /* -------------------- UTILIDADES -------------------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateSpanish(isoDate) {
    if (!isoDate) return "Sin fecha";
    const [year, month, day] = isoDate.split("-").map(Number);
    const months = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    return `${day} de ${months[month - 1]} de ${year}`;
  }

  function getStatusBadgeClass(status) {
    return status === "En seguimiento" || status === "Confirmada"
      ? "badge-active"
      : "badge-neutral";
  }

  /* -------------------- NAVEGACIÓN Y ROLES -------------------- */
  function renderSidebar() {
    const items = NAV_ITEMS_BY_ROLE[state.role];
    el.sidebarNav.innerHTML = items
      .map((item) => {
        const isActive = state.currentView === item.id;
        return `
          <button
            type="button"
            class="nav-item ${isActive ? "active" : ""}"
            data-view="${item.id}"
            title="${item.label}"
          >
            <span class="nav-item-dot" aria-hidden="true"></span>
            <span class="nav-item-text">${item.label}</span>
          </button>
        `;
      })
      .join("");

    el.sidebarNav.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateTo(btn.dataset.view);
        closeMobileMenu();
      });
    });
  }

  function navigateTo(viewId) {
    state.currentView = viewId;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewId}`);
    });
    renderSidebar();

    if (viewId === "inicio") renderHome();
    if (viewId === "centros") renderCenters();
    if (viewId === "pacientes") renderPatients();
    if (viewId === "mis-citas") renderMyAppointments();
  }

  function switchRole(newRole) {
    state.role = newRole;
    el.rolePatientBtn.classList.toggle("active", newRole === "patient");
    el.roleDoctorBtn.classList.toggle("active", newRole === "doctor");
    const targetView = newRole === "doctor" ? "pacientes" : "agendar";
    navigateTo(targetView);
  }

  function closeMobileMenu() {
    el.appShell.classList.remove("mobile-open");
  }

  /* -------------------- PANTALLA 1: AGENDAR CITA -------------------- */
  function initBookingSelectors() {
    el.bookingCenter.innerHTML = HEALTH_CENTERS.map(
      (c) => `<option value="${escapeHtml(c.address)}">${escapeHtml(c.address)} (${escapeHtml(c.hours)})</option>`
    ).join("");

    const specialties = Object.keys(DOCTORS_BY_SPECIALTY);
    el.bookingSpecialty.innerHTML = specialties
      .map((sp) => `<option value="${escapeHtml(sp)}">${escapeHtml(sp)}</option>`)
      .join("");

    updateDoctorsBySpecialty();
  }

  function updateDoctorsBySpecialty() {
    const specialty = el.bookingSpecialty.value;
    const docs = DOCTORS_BY_SPECIALTY[specialty] || [];
    el.bookingDoctor.innerHTML = docs
      .map((doc) => `<option value="${escapeHtml(doc)}">${escapeHtml(doc)}</option>`)
      .join("");
    updateBookingSummary();
  }

  function renderCalendar() {
    const months = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];
    el.calendarMonthLabel.textContent = `${months[state.calendarMonth]} ${state.calendarYear}`;

    const firstDayDate = new Date(state.calendarYear, state.calendarMonth, 1);
    const daysInMonth = new Date(state.calendarYear, state.calendarMonth + 1, 0).getDate();
    // Lunes = 0, Domingo = 6
    const startOffset = (firstDayDate.getDay() + 6) % 7;

    const minDate = new Date(2026, 11, 7); // 7 Dic 2026
    let html = "";

    for (let i = 0; i < startOffset; i += 1) {
      html += `<span class="cal-day empty" aria-hidden="true"></span>`;
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const current = new Date(state.calendarYear, state.calendarMonth, day);
      const iso = `${state.calendarYear}-${String(state.calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const disabled = current < minDate;
      const selected = state.selectedDate === iso;

      html += `
        <button
          type="button"
          class="cal-day ${selected ? "selected" : ""}"
          data-date="${iso}"
          ${disabled ? "disabled" : ""}
        >
          ${day}
        </button>
      `;
    }

    el.calendarDays.innerHTML = html;
    el.calendarDays.querySelectorAll(".cal-day[data-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedDate = btn.dataset.date;
        renderCalendar();
        renderTimeSlots();
        updateBookingSummary();
      });
    });
  }

  function renderTimeSlots() {
    el.selectedDateLabel.textContent = `Fecha seleccionada: ${formatDateSpanish(state.selectedDate)}`;
    el.timeSlotsGrid.innerHTML = TIME_SLOTS.map((slot) => {
      const isSelected = state.selectedTime === slot;
      return `
        <button
          type="button"
          class="time-slot-btn ${isSelected ? "selected" : ""}"
          data-time="${escapeHtml(slot)}"
        >
          ${escapeHtml(slot)}
        </button>
      `;
    }).join("");

    el.timeSlotsGrid.querySelectorAll(".time-slot-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedTime = btn.dataset.time;
        renderTimeSlots();
        updateBookingSummary();
      });
    });
  }

  function updateBookingSummary() {
    const center = el.bookingCenter.value;
    const specialty = el.bookingSpecialty.value;
    const doctor = el.bookingDoctor.value;
    el.bookingSummary.innerHTML = `
      <strong>Resumen:</strong> ${escapeHtml(specialty)} con <strong>${escapeHtml(doctor)}</strong>
      en <strong>${escapeHtml(center)}</strong> el <strong>${escapeHtml(formatDateSpanish(state.selectedDate))}</strong>
      a las <strong>${escapeHtml(state.selectedTime)}</strong>.
    `;
  }

  function handleBookingSubmit(event) {
    event.preventDefault();
    el.bookingError.textContent = "";

    const name = el.patientName.value.trim();
    const dni = el.patientDni.value.trim();
    const phone = el.patientPhone.value.trim();
    const center = el.bookingCenter.value;
    const specialty = el.bookingSpecialty.value;
    const doctor = el.bookingDoctor.value;

    if (!name || name.length < 3) {
      el.bookingError.textContent = "Ingresa tus nombres y apellidos completos.";
      el.patientName.focus();
      return;
    }

    if (!/^\d{8}$/.test(dni)) {
      el.bookingError.textContent = "Ingresa un DNI válido de 8 dígitos numéricos.";
      el.patientDni.focus();
      return;
    }

    if (!phone || phone.length < 7) {
      el.bookingError.textContent = "Ingresa un número telefónico de contacto.";
      el.patientPhone.focus();
      return;
    }

    const code = `CS-2026-${Math.floor(200 + Math.random() * 799)}`;
    const newAppointment = {
      code,
      patientName: name,
      dni,
      phone,
      center,
      specialty,
      doctor,
      date: state.selectedDate,
      time: state.selectedTime,
      status: "Confirmada"
    };

    state.appointments.unshift(newAppointment);

    // Sincronizar con Perfil y Panel Médico
    el.profileName.textContent = name;
    el.profileDni.textContent = dni;
    el.profilePhone.textContent = phone;
    el.profileCenter.textContent = center;

    const existingPatient = state.patients.find((p) => p.dni === dni);
    if (!existingPatient) {
      state.patients.unshift({
        id: `PAT-${String(state.patients.length + 1).padStart(3, "0")}`,
        name,
        age: 28,
        dni,
        phone,
        lastReason: `Reserva web: ${specialty}`,
        status: "En seguimiento",
        center,
        notes: [
          {
            date: formatDateSpanish(state.selectedDate),
            text: `Cita agendada con ${doctor} (${specialty}) a las ${state.selectedTime}. Código: ${code}.`
          }
        ]
      });
    }

    openModal(
      "Cita Confirmada",
      `
        <p><span class="badge-active">Reserva confirmada</span></p>
        <p><strong>Código:</strong> ${escapeHtml(code)}</p>
        <p><strong>Paciente:</strong> ${escapeHtml(name)} (DNI: ${escapeHtml(dni)})</p>
        <p><strong>Sede:</strong> ${escapeHtml(center)}</p>
        <p><strong>Especialidad:</strong> ${escapeHtml(specialty)} — ${escapeHtml(doctor)}</p>
        <p><strong>Fecha y hora:</strong> ${escapeHtml(formatDateSpanish(state.selectedDate))} a las ${escapeHtml(state.selectedTime)}</p>
      `,
      `
        <button type="button" class="btn-secondary" id="goMyAppointmentsBtn">Ver Mis Citas</button>
        <button type="button" class="btn-cta" id="closeSuccessModalBtn">Entendido</button>
      `
    );

    document.getElementById("goMyAppointmentsBtn").addEventListener("click", () => {
      closeModal();
      navigateTo("mis-citas");
    });
    document.getElementById("closeSuccessModalBtn").addEventListener("click", closeModal);
  }

  /* -------------------- PANTALLA 2: CENTROS DE ATENCIÓN -------------------- */
  function initCenterFilters() {
    const districts = [...new Set(HEALTH_CENTERS.map((c) => c.district))];
    el.districtFilter.innerHTML =
      `<option value="">Todos los distritos</option>` +
      districts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");

    const allSpecialties = [...new Set(HEALTH_CENTERS.flatMap((c) => c.specialties))].sort();
    el.specialtyFilter.innerHTML =
      `<option value="">Todas las especialidades</option>` +
      allSpecialties.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
  }

  function renderCenters() {
    const query = el.centerSearchInput.value.trim().toLowerCase();
    const district = el.districtFilter.value;
    const specialty = el.specialtyFilter.value;

    const filtered = HEALTH_CENTERS.filter((center) => {
      const matchesQuery =
        !query ||
        center.name.toLowerCase().includes(query) ||
        center.address.toLowerCase().includes(query);
      const matchesDistrict = !district || center.district === district;
      const matchesSpecialty = !specialty || center.specialties.includes(specialty);
      return matchesQuery && matchesDistrict && matchesSpecialty;
    });

    if (filtered.length === 0) {
      el.centersList.innerHTML = `
        <div class="empty-state">
          No se encontraron centros de atención con los filtros seleccionados.
        </div>
      `;
      return;
    }

    el.centersList.innerHTML = filtered
      .map(
        (center) => `
          <article class="sketch-wide-card">
            <div class="card-circle-icon">${ICON_BUILDING}</div>
            <div class="card-main-info">
              <div class="card-title-row">
                <h3>${escapeHtml(center.address)}</h3>
                <span class="badge-active">Abierto ahora</span>
              </div>
              <p class="card-line-secondary">${escapeHtml(center.hours)} · Tel. ${escapeHtml(center.phone)}</p>
              <div class="card-tags">
                ${center.specialties
                  .map((sp) => `<span class="specialty-chip">${escapeHtml(sp)}</span>`)
                  .join("")}
              </div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn-cta" data-book-center="${escapeHtml(center.address)}">
                Agendar aquí
              </button>
              <button type="button" class="btn-secondary" data-detail-center="${escapeHtml(center.id)}">
                Ver detalles
              </button>
            </div>
          </article>
        `
      )
      .join("");

    el.centersList.querySelectorAll("[data-book-center]").forEach((btn) => {
      btn.addEventListener("click", () => {
        el.bookingCenter.value = btn.dataset.bookCenter;
        updateBookingSummary();
        navigateTo("agendar");
      });
    });

    el.centersList.querySelectorAll("[data-detail-center]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const center = HEALTH_CENTERS.find((c) => c.id === btn.dataset.detailCenter);
        if (!center) return;
        openModal(
          center.name,
          `
            <p><span class="badge-active">Abierto ahora</span></p>
            <p><strong>Dirección:</strong> ${escapeHtml(center.address)}</p>
            <p><strong>Horario:</strong> ${escapeHtml(center.hours)}</p>
            <p><strong>Teléfono:</strong> ${escapeHtml(center.phone)}</p>
            <p><strong>Especialidades:</strong> ${escapeHtml(center.specialties.join(", "))}</p>
          `,
          `
            <button type="button" class="btn-secondary" id="closeCenterDetailBtn">Cerrar</button>
            <button type="button" class="btn-cta" id="bookFromModalBtn">Agendar en esta sede</button>
          `
        );
        document.getElementById("closeCenterDetailBtn").addEventListener("click", closeModal);
        document.getElementById("bookFromModalBtn").addEventListener("click", () => {
          closeModal();
          el.bookingCenter.value = center.address;
          updateBookingSummary();
          navigateTo("agendar");
        });
      });
    });
  }

  /* -------------------- PANTALLA 3: PACIENTES REGISTRADOS (MÉDICO) -------------------- */
  function renderPatients() {
    const query = el.patientSearchInput.value.trim().toLowerCase();
    const status = el.statusFilter.value;

    // Métricas superiores
    el.kpiTodayAppointments.textContent = String(state.appointments.length);
    el.kpiTotalPatients.textContent = String(state.patients.length);
    const activeCount = state.patients.filter((p) => p.status === "En seguimiento").length;
    el.kpiActiveFollowup.textContent = String(activeCount);

    const filtered = state.patients.filter((p) => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.dni.includes(query) ||
        p.lastReason.toLowerCase().includes(query);
      const matchesStatus = !status || p.status === status;
      return matchesQuery && matchesStatus;
    });

    const isCards = state.patientViewMode === "cards";
    el.patientsCardsContainer.classList.toggle("hidden", !isCards);
    el.patientsTableContainer.classList.toggle("hidden", isCards);
    el.modeCardsBtn.classList.toggle("active", isCards);
    el.modeTableBtn.classList.toggle("active", !isCards);

    if (filtered.length === 0) {
      const emptyMarkup = `<div class="empty-state">No se encontraron pacientes registrados con ese criterio.</div>`;
      el.patientsCardsContainer.innerHTML = emptyMarkup;
      el.patientsTableBody.innerHTML = `<tr><td colspan="6">No se encontraron pacientes registrados.</td></tr>`;
      return;
    }

    // Vista Tarjetas Anchas (Fiel al Boceto 2)
    el.patientsCardsContainer.innerHTML = filtered
      .map(
        (patient) => `
          <article class="sketch-wide-card">
            <div class="card-circle-icon">${ICON_USER}</div>
            <div class="card-main-info">
              <div class="card-title-row">
                <h3>${escapeHtml(patient.name)}</h3>
                <span class="${getStatusBadgeClass(patient.status)}">${escapeHtml(patient.status)}</span>
              </div>
              <p class="card-line-primary">Edad: ${patient.age}</p>
              <div class="patient-meta-inline">
                <span><strong>DNI:</strong> ${escapeHtml(patient.dni)}</span>
                <span><strong>Última consulta:</strong> ${escapeHtml(patient.lastReason)}</span>
              </div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn-cta" data-open-history="${escapeHtml(patient.id)}">
                Ver Historia Clínica
              </button>
            </div>
          </article>
        `
      )
      .join("");

    // Vista Tabla Estructurada
    el.patientsTableBody.innerHTML = filtered
      .map(
        (patient) => `
          <tr>
            <td><strong>${escapeHtml(patient.name)}</strong></td>
            <td>${patient.age} años</td>
            <td>${escapeHtml(patient.dni)}</td>
            <td>${escapeHtml(patient.lastReason)}</td>
            <td><span class="${getStatusBadgeClass(patient.status)}">${escapeHtml(patient.status)}</span></td>
            <td>
              <button type="button" class="btn-cta" data-open-history="${escapeHtml(patient.id)}">
                Ver Historia Clínica
              </button>
            </td>
          </tr>
        `
      )
      .join("");

    document.querySelectorAll("[data-open-history]").forEach((btn) => {
      btn.addEventListener("click", () => openHistoryDrawer(btn.dataset.openHistory));
    });
  }

  /* -------------------- DRAWER DE HISTORIA CLÍNICA -------------------- */
  function openHistoryDrawer(patientId) {
    const patient = state.patients.find((p) => p.id === patientId);
    if (!patient) return;

    state.activePatientId = patientId;
    el.drawerTitle.textContent = patient.name;
    el.drawerSubtitle.textContent = `Historia Clínica · DNI ${patient.dni}`;
    el.newNoteStatus.value = patient.status;

    el.drawerPatientMeta.innerHTML = `
      <div><strong>Edad:</strong> ${patient.age} años</div>
      <div><strong>Estado:</strong> ${escapeHtml(patient.status)}</div>
      <div><strong>Teléfono:</strong> ${escapeHtml(patient.phone)}</div>
      <div><strong>Sede:</strong> ${escapeHtml(patient.center)}</div>
    `;

    el.drawerNotesList.innerHTML = patient.notes
      .map(
        (note) => `
          <div class="clinical-note-item">
            <div class="clinical-note-date">${escapeHtml(note.date)}</div>
            <p>${escapeHtml(note.text)}</p>
          </div>
        `
      )
      .join("");

    el.historyDrawer.classList.remove("hidden");
  }

  function closeHistoryDrawer() {
    el.historyDrawer.classList.add("hidden");
    state.activePatientId = null;
  }

  function handleAddNote(event) {
    event.preventDefault();
    const patient = state.patients.find((p) => p.id === state.activePatientId);
    const noteText = el.newNoteText.value.trim();
    if (!patient || !noteText) return;

    patient.notes.unshift({
      date: "07 Dic 2026",
      text: noteText
    });
    patient.status = el.newNoteStatus.value;
    el.newNoteText.value = "";

    openHistoryDrawer(patient.id);
    renderPatients();
  }

  /* -------------------- VISTAS COMPLEMENTARIAS -------------------- */
  function renderHome() {
    if (state.role === "patient") {
      el.homeQuickActions.innerHTML = `
        <article class="home-action-card">
          <div>
            <h3>Reservar cita médica</h3>
            <p>Elige especialidad, médico y horario disponible en segundos.</p>
          </div>
          <button type="button" class="btn-cta" data-go="agendar">Ir a Reservar cita</button>
        </article>
        <article class="home-action-card">
          <div>
            <h3>Centros de Atención</h3>
            <p>Consulta direcciones, horarios de atención y especialidades por distrito.</p>
          </div>
          <button type="button" class="btn-secondary" data-go="centros">Ver Directorio</button>
        </article>
        <article class="home-action-card">
          <div>
            <h3>Mis citas (${state.appointments.length})</h3>
            <p>Revisa tus próximas citas confirmadas y sus códigos de atención.</p>
          </div>
          <button type="button" class="btn-secondary" data-go="mis-citas">Revisar Mis Citas</button>
        </article>
      `;
    } else {
      el.homeQuickActions.innerHTML = `
        <article class="home-action-card">
          <div>
            <h3>Pacientes Registrados (${state.patients.length})</h3>
            <p>Accede al padrón clínico, revisa métricas diarias y actualiza historias médicas.</p>
          </div>
          <button type="button" class="btn-cta" data-go="pacientes">Abrir Panel Médico</button>
        </article>
      `;
    }

    el.homeQuickActions.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.go));
    });
  }

  function renderMyAppointments() {
    if (state.appointments.length === 0) {
      el.myAppointmentsList.innerHTML = `
        <div class="empty-state">Aún no tienes citas reservadas.</div>
      `;
      return;
    }

    el.myAppointmentsList.innerHTML = state.appointments
      .map(
        (appt) => `
          <article class="sketch-wide-card">
            <div class="card-circle-icon">${ICON_BUILDING}</div>
            <div class="card-main-info">
              <div class="card-title-row">
                <h3>${escapeHtml(appt.specialty)} — ${escapeHtml(appt.doctor)}</h3>
                <span class="badge-active">${escapeHtml(appt.status)}</span>
              </div>
              <p class="card-line-primary">${escapeHtml(appt.center)}</p>
              <p class="card-line-secondary">
                ${escapeHtml(formatDateSpanish(appt.date))} · ${escapeHtml(appt.time)} · Código: ${escapeHtml(appt.code)}
              </p>
            </div>
          </article>
        `
      )
      .join("");
  }

  /* -------------------- MODAL GENÉRICO -------------------- */
  function openModal(title, bodyHtml, footerHtml) {
    el.modalTitle.textContent = title;
    el.modalBody.innerHTML = bodyHtml;
    el.modalFooter.innerHTML = footerHtml;
    el.appModal.classList.remove("hidden");
  }

  function closeModal() {
    el.appModal.classList.add("hidden");
  }

  /* -------------------- EVENTOS E INICIALIZACIÓN -------------------- */
  function bindEvents() {
    el.menuToggleBtn.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        closeMobileMenu();
      } else {
        const collapsed = el.appShell.classList.toggle("sidebar-collapsed");
        el.menuToggleBtn.setAttribute("aria-expanded", String(!collapsed));
      }
    });

    el.mobileMenuBtn.addEventListener("click", () => {
      el.appShell.classList.toggle("mobile-open");
    });

    el.sidebarOverlay.addEventListener("click", closeMobileMenu);

    el.rolePatientBtn.addEventListener("click", () => switchRole("patient"));
    el.roleDoctorBtn.addEventListener("click", () => switchRole("doctor"));

    el.helpBtn.addEventListener("click", () => {
      openModal(
        "Centro de Ayuda — Conecta Salud+",
        `
          <p><strong>Central telefónica 24/7:</strong> (01) 514-2400</p>
          <p><strong>WhatsApp de soporte:</strong> +51 987 654 321</p>
          <p><strong>Correo de atención:</strong> soporte@conectasalud.pe</p>
          <p>Para cambiar entre la vista de paciente y la vista médica, utiliza el selector ubicado en la esquina superior derecha.</p>
        `,
        `<button type="button" class="btn-cta" id="closeHelpBtn">Cerrar</button>`
      );
      document.getElementById("closeHelpBtn").addEventListener("click", closeModal);
    });

    // Booking
    el.bookingSpecialty.addEventListener("change", updateDoctorsBySpecialty);
    el.bookingCenter.addEventListener("change", updateBookingSummary);
    el.bookingDoctor.addEventListener("change", updateBookingSummary);
    el.bookingForm.addEventListener("submit", handleBookingSubmit);

    el.prevMonthBtn.addEventListener("click", () => {
      if (state.calendarYear === 2026 && state.calendarMonth === 11) return;
      state.calendarMonth -= 1;
      if (state.calendarMonth < 0) {
        state.calendarMonth = 11;
        state.calendarYear -= 1;
      }
      renderCalendar();
    });

    el.nextMonthBtn.addEventListener("click", () => {
      state.calendarMonth += 1;
      if (state.calendarMonth > 11) {
        state.calendarMonth = 0;
        state.calendarYear += 1;
      }
      renderCalendar();
    });

    // Centers filters
    el.centerSearchInput.addEventListener("input", renderCenters);
    el.districtFilter.addEventListener("change", renderCenters);
    el.specialtyFilter.addEventListener("change", renderCenters);

    // Patients filters & view mode
    el.patientSearchInput.addEventListener("input", renderPatients);
    el.statusFilter.addEventListener("change", renderPatients);
    el.modeCardsBtn.addEventListener("click", () => {
      state.patientViewMode = "cards";
      renderPatients();
    });
    el.modeTableBtn.addEventListener("click", () => {
      state.patientViewMode = "table";
      renderPatients();
    });

    // Modal & Drawer close
    el.modalCloseBtn.addEventListener("click", closeModal);
    el.appModal.addEventListener("click", (e) => {
      if (e.target === el.appModal) closeModal();
    });
    el.drawerCloseBtn.addEventListener("click", closeHistoryDrawer);
    el.historyDrawer.addEventListener("click", (e) => {
      if (e.target === el.historyDrawer) closeHistoryDrawer();
    });
    el.addNoteForm.addEventListener("submit", handleAddNote);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeHistoryDrawer();
        closeMobileMenu();
      }
    });
  }

  function init() {
    initBookingSelectors();
    initCenterFilters();
    renderCalendar();
    renderTimeSlots();
    updateBookingSummary();
    renderSidebar();
    renderCenters();
    renderPatients();
    renderHome();
    renderMyAppointments();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
