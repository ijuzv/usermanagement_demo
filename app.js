/**
 * User Creation — Department / Role / Component access (tabs & action labels)
 */

const DEPARTMENTS = [
  { id: "engineering", name: "Engineering" },
  { id: "product", name: "Product" },
  { id: "sales", name: "Sales" },
  { id: "marketing", name: "Marketing" },
  { id: "finance", name: "Finance" },
  { id: "hr", name: "Human Resources" },
  { id: "operations", name: "Operations" },
];

const ROLES = [
  { id: "admin", name: "Administrator" },
  { id: "manager", name: "Manager" },
  { id: "editor", name: "Editor" },
  { id: "viewer", name: "Viewer" },
  { id: "analyst", name: "Analyst" },
  { id: "contributor", name: "Contributor" },
];

const MODULES = [
  {
    id: "requests",
    name: "Request Management",
    components: [
      {
        id: "leave-request",
        name: "Leave Request",
        tabs: ["Overview", "History", "Documents", "Comments"],
        actions: ["Submit", "Resubmit", "Approve", "Reject", "Cancel"],
      },
      {
        id: "expense-claim",
        name: "Expense Claim",
        tabs: ["Details", "Receipts", "Approval trail", "Audit"],
        actions: ["Submit", "Resubmit", "Approve", "Reject", "Hold"],
      },
    ],
  },
  {
    id: "users",
    name: "User Management",
    components: [
      {
        id: "user-list",
        name: "User List",
        tabs: ["Active", "Inactive", "Pending", "Archived"],
        actions: ["Create", "Edit", "Deactivate", "Export"],
      },
      {
        id: "user-profile",
        name: "User Profile",
        tabs: ["General", "Roles", "Activity", "Security"],
        actions: ["Save", "Reset password", "Suspend", "Delete"],
      },
    ],
  },
  {
    id: "projects",
    name: "Projects",
    components: [
      {
        id: "project-board",
        name: "Project Board",
        tabs: ["Board", "Timeline", "Resources", "Risks"],
        actions: ["Add task", "Move", "Archive", "Share"],
      },
      {
        id: "milestones",
        name: "Milestones",
        tabs: ["Upcoming", "Completed", "Overdue"],
        actions: ["Create", "Mark complete", "Reschedule", "Delete"],
      },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    components: [
      {
        id: "invoices",
        name: "Invoices",
        tabs: ["Open", "Paid", "Overdue", "Draft"],
        actions: ["Create", "Send", "Void", "Download"],
      },
    ],
  },
];

let deptCounter = 0;

const els = {
  form: document.getElementById("user-form"),
  departmentsContainer: document.getElementById("departments-container"),
  emptyDepartments: document.getElementById("empty-departments"),
  summaryLine: document.getElementById("summary-line"),
  generalStatus: document.getElementById("general-status"),
  previewModal: document.getElementById("preview-modal"),
  previewContent: document.getElementById("preview-content"),
  toast: document.getElementById("toast"),
  deptTemplate: document.getElementById("department-template"),
};

function slugify(text) {
  return text.toLowerCase().replace(/\s+/g, "-");
}

function showToast(message, type = "success") {
  els.toast.textContent = message;
  els.toast.className = `toast ${type}`;
  els.toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    els.toast.hidden = true;
  }, 3200);
}

function isGeneralComplete() {
  const first = document.getElementById("firstName").value.trim();
  const last = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const username = document.getElementById("username").value.trim();
  return !!(first && last && email && username);
}

function updateGeneralStatus() {
  const complete = isGeneralComplete();
  els.generalStatus.textContent = complete ? "Complete" : "Incomplete";
  els.generalStatus.classList.toggle("complete", complete);
}

function createLabelToggle(type, moduleId, componentId, label, groupName) {
  const id = slugify(`${moduleId}-${componentId}-${type}-${label}`);
  const wrap = document.createElement("label");
  wrap.className = `label-toggle label-toggle--${type}`;
  wrap.innerHTML = `
    <input type="checkbox" class="${type}-toggle"
      id="${id}"
      data-type="${type}"
      data-module="${moduleId}"
      data-component="${componentId}"
      data-label="${label}"
      name="${groupName}" />
    <span class="label-toggle-text">${label}</span>
  `;
  return wrap;
}

function updateComponentMeta(compBlock) {
  const tabTotal = compBlock.querySelectorAll(".tab-toggle").length;
  const tabOn = compBlock.querySelectorAll(".tab-toggle:checked").length;
  const actTotal = compBlock.querySelectorAll(".action-toggle").length;
  const actOn = compBlock.querySelectorAll(".action-toggle:checked").length;

  compBlock.querySelector(".tab-count").textContent = `${tabOn}/${tabTotal} tabs`;
  compBlock.querySelector(".action-count").textContent = `${actOn}/${actTotal} actions`;
}

function buildPermissionTree(container) {
  container.innerHTML = "";

  MODULES.forEach((mod) => {
    const block = document.createElement("div");
    block.className = "module-block";
    block.dataset.moduleId = mod.id;

    const modHeader = document.createElement("div");
    modHeader.className = "module-header";
    modHeader.innerHTML = `
      <span class="module-name">${mod.name}</span>
      <span class="module-meta">${mod.components.length} components</span>
      <svg class="module-expand" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    `;

    const list = document.createElement("div");
    list.className = "component-list";

    mod.components.forEach((comp) => {
      const compBlock = document.createElement("div");
      compBlock.className = "component-block";
      compBlock.dataset.componentId = comp.id;

      const compHeader = document.createElement("div");
      compHeader.className = "component-header";
      compHeader.innerHTML = `
        <input type="checkbox" class="component-check" data-module="${mod.id}" data-component="${comp.id}" aria-label="Enable ${comp.name}" />
        <span class="component-name">${comp.name}</span>
        <span class="component-meta tab-count">0/${comp.tabs.length} tabs</span>
        <span class="component-meta action-count">0/${comp.actions.length} actions</span>
      `;

      const compBody = document.createElement("div");
      compBody.className = "component-body";

      const tabsSection = document.createElement("div");
      tabsSection.className = "label-section";
      tabsSection.innerHTML = `
        <div class="label-section-head">
          <span class="label-section-title">Tabs</span>
          <span class="label-section-hint">Choose which tabs are visible</span>
        </div>
        <div class="label-group label-group--tabs" role="group" aria-label="${comp.name} tabs"></div>
      `;

      const tabsGroup = tabsSection.querySelector(".label-group");
      comp.tabs.forEach((tab) => {
        tabsGroup.appendChild(createLabelToggle("tab", mod.id, comp.id, tab, `${mod.id}-${comp.id}-tabs`));
      });

      const actionsSection = document.createElement("div");
      actionsSection.className = "label-section";
      actionsSection.innerHTML = `
        <div class="label-section-head">
          <span class="label-section-title">Action buttons</span>
          <span class="label-section-hint">Choose which buttons the user can see</span>
        </div>
        <div class="label-group label-group--actions" role="group" aria-label="${comp.name} actions"></div>
      `;

      const actionsGroup = actionsSection.querySelector(".label-group");
      comp.actions.forEach((action) => {
        actionsGroup.appendChild(createLabelToggle("action", mod.id, comp.id, action, `${mod.id}-${comp.id}-actions`));
      });

      compBody.append(tabsSection, actionsSection);
      compBlock.append(compHeader, compBody);
      list.appendChild(compBlock);

      const componentCheck = compHeader.querySelector(".component-check");
      const allToggles = compBlock.querySelectorAll(".tab-toggle, .action-toggle");

      function setComponentEnabled(enabled) {
        compBlock.classList.toggle("component-disabled", !enabled);
        allToggles.forEach((t) => {
          t.disabled = !enabled;
        });
        updateComponentMeta(compBlock);
        updateSummary();
      }

      componentCheck.addEventListener("change", () => {
        if (componentCheck.checked && tabOnCount(compBlock) === 0 && actionOnCount(compBlock) === 0) {
          allToggles.forEach((t) => (t.checked = true));
        }
        setComponentEnabled(componentCheck.checked);
      });

      compHeader.addEventListener("click", (e) => {
        if (e.target.classList.contains("component-check")) return;
        compBlock.classList.toggle("collapsed");
      });

      compBlock.querySelectorAll(".tab-toggle, .action-toggle").forEach((toggle) => {
        toggle.addEventListener("change", () => {
          const anyOn = tabOnCount(compBlock) > 0 || actionOnCount(compBlock) > 0;
          componentCheck.checked = anyOn;
          setComponentEnabled(anyOn);
        });
      });

      setComponentEnabled(false);
    });

    block.append(modHeader, list);
    container.appendChild(block);

    modHeader.addEventListener("click", () => block.classList.toggle("collapsed"));
  });
}

function tabOnCount(compBlock) {
  return compBlock.querySelectorAll(".tab-toggle:checked").length;
}

function actionOnCount(compBlock) {
  return compBlock.querySelectorAll(".action-toggle:checked").length;
}

function populateDepartmentSelect(select) {
  select.innerHTML = '<option value="">Select department…</option>';
  DEPARTMENTS.forEach((d) => {
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = d.name;
    select.appendChild(opt);
  });
}

function getUsedDepartments(excludeCard) {
  return [...els.departmentsContainer.querySelectorAll(".dept-card")]
    .filter((c) => c !== excludeCard)
    .map((c) => c.querySelector(".dept-select").value)
    .filter(Boolean);
}

function applyAccessPrefill(permTree, access) {
  if (!access) return;

  permTree.querySelectorAll(".component-check, .tab-toggle, .action-toggle").forEach((el) => {
    el.checked = false;
    el.disabled = false;
  });
  permTree.querySelectorAll(".component-block").forEach((b) => b.classList.remove("component-disabled"));

  access.forEach((item) => {
    const compBlock = permTree.querySelector(
      `.component-block[data-component-id="${item.componentId}"]`
    );
    if (!compBlock) return;

    const compCheck = compBlock.querySelector(
      `.component-check[data-module="${item.moduleId}"][data-component="${item.componentId}"]`
    );
    if (compCheck) compCheck.checked = true;
    compBlock.classList.remove("component-disabled");

    item.tabs.forEach((tab) => {
      const cb = compBlock.querySelector(
        `.tab-toggle[data-module="${item.moduleId}"][data-component="${item.componentId}"][data-label="${tab}"]`
      );
      if (cb) {
        cb.checked = true;
        cb.disabled = false;
      }
    });

    item.actions.forEach((action) => {
      const cb = compBlock.querySelector(
        `.action-toggle[data-module="${item.moduleId}"][data-component="${item.componentId}"][data-label="${action}"]`
      );
      if (cb) {
        cb.checked = true;
        cb.disabled = false;
      }
    });

    updateComponentMeta(compBlock);
  });
}

function createDepartmentCard(prefill = {}) {
  deptCounter += 1;
  const id = `dept-${deptCounter}`;
  const clone = els.deptTemplate.content.cloneNode(true);
  const card = clone.querySelector(".dept-card");
  card.dataset.deptId = id;

  const select = card.querySelector(".dept-select");
  populateDepartmentSelect(select);
  if (prefill.departmentId) select.value = prefill.departmentId;

  const permTree = card.querySelector(".permission-tree");
  buildPermissionTree(permTree);
  if (prefill.access) applyAccessPrefill(permTree, prefill.access);

  const rolesContainer = card.querySelector(".roles-chips");
  const assignedRoles = new Set(prefill.roles || []);

  function renderRoles() {
    rolesContainer.innerHTML = "";
    assignedRoles.forEach((roleId) => {
      const role = ROLES.find((r) => r.id === roleId);
      if (!role) return;
      const chip = document.createElement("span");
      chip.className = "role-chip";
      chip.innerHTML = `${role.name}<button type="button" aria-label="Remove ${role.name}">&times;</button>`;
      chip.querySelector("button").addEventListener("click", () => {
        assignedRoles.delete(roleId);
        renderRoles();
        updateSummary();
      });
      rolesContainer.appendChild(chip);
    });
  }

  renderRoles();

  let rolePicker = null;

  function showRolePicker() {
    if (rolePicker) {
      rolePicker.classList.remove("hidden");
      return;
    }
    rolePicker = document.createElement("div");
    rolePicker.className = "role-picker";
    const roleSelect = document.createElement("select");
    roleSelect.innerHTML = '<option value="">Choose a role…</option>';
    ROLES.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = r.name;
      opt.disabled = assignedRoles.has(r.id);
      roleSelect.appendChild(opt);
    });
    const confirmBtn = document.createElement("button");
    confirmBtn.type = "button";
    confirmBtn.className = "btn btn-primary btn-xs";
    confirmBtn.textContent = "Add";
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-ghost btn-xs";
    cancelBtn.textContent = "Cancel";

    confirmBtn.addEventListener("click", () => {
      const val = roleSelect.value;
      if (val && !assignedRoles.has(val)) {
        assignedRoles.add(val);
        renderRoles();
        updateSummary();
        rolePicker.classList.add("hidden");
        roleSelect.value = "";
      }
    });
    cancelBtn.addEventListener("click", () => rolePicker.classList.add("hidden"));

    rolePicker.append(roleSelect, confirmBtn, cancelBtn);
    card.querySelector(".roles-section").appendChild(rolePicker);
  }

  card.querySelector(".btn-add-role").addEventListener("click", showRolePicker);

  card.querySelector(".dept-toggle").addEventListener("click", () => {
    card.classList.toggle("collapsed");
    const expanded = !card.classList.contains("collapsed");
    card.querySelector(".dept-toggle").setAttribute("aria-expanded", String(expanded));
  });

  card.querySelector(".btn-remove-dept").addEventListener("click", () => {
    card.remove();
    updateSummary();
    updateEmptyState();
    showToast("Department block removed", "warning");
  });

  card.querySelector(".btn-duplicate-dept").addEventListener("click", () => {
    const data = collectDepartmentData(card);
    createDepartmentCard({ departmentId: "", roles: [...data.roles], access: data.access });
    showToast("Department block duplicated — select a department");
  });

  card.querySelector(".btn-select-all-tabs").addEventListener("click", () => {
    permTree.querySelectorAll(".component-block").forEach((block) => {
      block.querySelectorAll(".tab-toggle").forEach((t) => (t.checked = true));
      const compCheck = block.querySelector(".component-check");
      compCheck.checked = true;
      block.classList.remove("component-disabled");
      block.querySelectorAll(".tab-toggle, .action-toggle").forEach((t) => (t.disabled = false));
      updateComponentMeta(block);
    });
    updateSummary();
  });

  card.querySelector(".btn-select-all-actions").addEventListener("click", () => {
    permTree.querySelectorAll(".component-block").forEach((block) => {
      block.querySelectorAll(".action-toggle").forEach((t) => (t.checked = true));
      const compCheck = block.querySelector(".component-check");
      compCheck.checked = true;
      block.classList.remove("component-disabled");
      block.querySelectorAll(".tab-toggle, .action-toggle").forEach((t) => (t.disabled = false));
      updateComponentMeta(block);
    });
    updateSummary();
  });

  card.querySelector(".btn-clear-access").addEventListener("click", () => {
    permTree.querySelectorAll(".component-check, .tab-toggle, .action-toggle").forEach((el) => {
      el.checked = false;
    });
    permTree.querySelectorAll(".component-block").forEach((block) => {
      block.classList.add("component-disabled");
      block.querySelectorAll(".tab-toggle, .action-toggle").forEach((t) => (t.disabled = true));
      updateComponentMeta(block);
    });
    updateSummary();
  });

  select.addEventListener("change", () => {
    const used = getUsedDepartments(card);
    if (used.includes(select.value)) {
      showToast("This department is already assigned", "error");
      select.value = "";
    }
    updateSummary();
  });

  card._getData = () => ({
    departmentId: select.value,
    departmentName: DEPARTMENTS.find((d) => d.id === select.value)?.name || "",
    roles: [...assignedRoles],
    roleNames: [...assignedRoles].map((rid) => ROLES.find((r) => r.id === rid)?.name).filter(Boolean),
  });

  card._getAccess = () => {
    const access = [];
    permTree.querySelectorAll(".component-check:checked").forEach((compCheck) => {
      const moduleId = compCheck.dataset.module;
      const componentId = compCheck.dataset.component;
      const mod = MODULES.find((m) => m.id === moduleId);
      const comp = mod?.components.find((c) => c.id === componentId);
      if (!comp) return;

      const compBlock = compCheck.closest(".component-block");
      const tabs = [...compBlock.querySelectorAll(".tab-toggle:checked")].map((t) => t.dataset.label);
      const actions = [...compBlock.querySelectorAll(".action-toggle:checked")].map((t) => t.dataset.label);

      access.push({
        moduleId,
        moduleName: mod.name,
        componentId,
        componentName: comp.name,
        tabs,
        actions,
      });
    });
    return access;
  };

  els.departmentsContainer.appendChild(card);
  updateEmptyState();
  updateSummary();
  return card;
}

function collectDepartmentData(card) {
  return {
    ...card._getData(),
    access: card._getAccess(),
  };
}

function updateEmptyState() {
  const hasDepts = els.departmentsContainer.children.length > 0;
  els.emptyDepartments.classList.toggle("hidden", hasDepts);
}

function updateSummary() {
  const cards = [...els.departmentsContainer.querySelectorAll(".dept-card")];
  let roleCount = 0;
  let compCount = 0;

  cards.forEach((card) => {
    roleCount += card._getData().roles.length;
    compCount += card._getAccess().length;
  });

  els.summaryLine.textContent = `${cards.length} department${cards.length !== 1 ? "s" : ""} · ${roleCount} role${roleCount !== 1 ? "s" : ""} · ${compCount} component${compCount !== 1 ? "s" : ""}`;
  updateGeneralStatus();
}

function collectFormData() {
  const fd = new FormData(els.form);
  const general = Object.fromEntries(fd.entries());
  const departments = [...els.departmentsContainer.querySelectorAll(".dept-card")].map((card) => ({
    ...card._getData(),
    access: card._getAccess(),
  }));
  return { general, departments };
}

function validateForm() {
  if (!isGeneralComplete()) {
    showToast("Please complete all required general fields", "error");
    document.getElementById("firstName").focus();
    return false;
  }

  const cards = [...els.departmentsContainer.querySelectorAll(".dept-card")];
  if (cards.length === 0) {
    showToast("Add at least one department assignment", "error");
    return false;
  }

  for (const card of cards) {
    const data = card._getData();
    if (!data.departmentId) {
      showToast("Select a department for each block", "error");
      card.querySelector(".dept-select").focus();
      return false;
    }
    if (data.roles.length === 0) {
      showToast(`Add at least one role in ${data.departmentName || "department"}`, "error");
      return false;
    }
  }

  return true;
}

function renderPreview() {
  const { general, departments } = collectFormData();
  const name = [general.firstName, general.lastName].filter(Boolean).join(" ") || "—";

  if (!general.firstName && departments.length === 0) {
    els.previewContent.innerHTML = '<p class="preview-empty">Fill in user details and assign departments to preview.</p>';
    return;
  }

  let html = `
    <div class="preview-user">
      <h3>${name}</h3>
      <p>${general.email || "—"} · @${general.username || "—"} · Status: ${general.status || "—"}</p>
    </div>
  `;

  if (departments.length === 0) {
    html += '<p class="preview-empty">No departments assigned yet.</p>';
  } else {
    departments.forEach((dept) => {
      const roleTags = dept.roleNames.map((r) => `<span class="preview-role-tag">${r}</span>`).join("");
      const accessItems = dept.access.length
        ? dept.access
            .map((a) => {
              const tabs = a.tabs.length
                ? a.tabs.map((t) => `<span class="preview-label preview-label--tab">${t}</span>`).join("")
                : '<span class="preview-muted">No tabs</span>';
              const actions = a.actions.length
                ? a.actions.map((act) => `<span class="preview-label preview-label--action">${act}</span>`).join("")
                : '<span class="preview-muted">No actions</span>';
              return `
                <li class="preview-access-item">
                  <strong>${a.moduleName} → ${a.componentName}</strong>
                  <div class="preview-label-row"><span class="preview-label-type">Tabs:</span> ${tabs}</div>
                  <div class="preview-label-row"><span class="preview-label-type">Actions:</span> ${actions}</div>
                </li>`;
            })
            .join("")
        : "<li>No component access configured</li>";

      html += `
        <div class="preview-dept">
          <h4>${dept.departmentName || "Unselected department"}</h4>
          <div class="preview-roles">${roleTags || '<span class="preview-role-tag">No roles</span>'}</div>
          <ul class="preview-perm-list">${accessItems}</ul>
        </div>
      `;
    });
  }

  els.previewContent.innerHTML = html;
}

function resetForm() {
  els.form.reset();
  els.departmentsContainer.innerHTML = "";
  deptCounter = 0;
  updateEmptyState();
  updateSummary();
  showToast("Form reset", "warning");
}

document.getElementById("btn-add-department").addEventListener("click", () => createDepartmentCard());
document.getElementById("btn-add-first-dept").addEventListener("click", () => createDepartmentCard());

document.getElementById("btn-preview").addEventListener("click", () => {
  renderPreview();
  els.previewModal.showModal();
});

document.getElementById("close-preview").addEventListener("click", () => els.previewModal.close());
document.getElementById("close-preview-btn").addEventListener("click", () => els.previewModal.close());

document.getElementById("btn-reset").addEventListener("click", () => {
  if (confirm("Reset all fields and department assignments?")) resetForm();
});

document.getElementById("btn-cancel").addEventListener("click", () => {
  if (confirm("Discard changes and go back?")) {
    showToast("Cancelled — no changes saved", "warning");
  }
});

document.getElementById("btn-draft").addEventListener("click", () => {
  console.log("Draft saved:", collectFormData());
  showToast("Draft saved locally");
});

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) return;
  const data = collectFormData();
  console.log("User created:", data);
  showToast(`User "${data.general.firstName} ${data.general.lastName}" created successfully`);
});

["firstName", "lastName", "email", "username"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updateGeneralStatus);
});

createDepartmentCard({
  departmentId: "engineering",
  roles: ["manager"],
  access: [
    {
      moduleId: "requests",
      componentId: "leave-request",
      tabs: ["Overview", "History"],
      actions: ["Resubmit", "Approve", "Reject"],
    },
  ],
});
