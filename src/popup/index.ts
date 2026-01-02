/**
 * Popup Script
 * Handles the extension popup UI and user interactions
 */

import { Skill, SkillProfile, ExtensionSettings, STORAGE_KEYS } from "../shared/types";

// States
let currentProfile: SkillProfile | null = null;
let currentSettings: ExtensionSettings | null = null;
let editingSkillIndex: number | null = null;

/**
 * Loads data from storage
 */
async function loadData(): Promise<void> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.SKILL_PROFILE,
    STORAGE_KEYS.SETTINGS,
  ]);

  currentProfile = result[STORAGE_KEYS.SKILL_PROFILE] || null;
  currentSettings = result[STORAGE_KEYS.SETTINGS] || null;
}

/**
 * Saves skill profile to storage
 */
async function saveProfile(profile: SkillProfile): Promise<void> {
  profile.metadata.lastUpdated = new Date().toISOString();
  await chrome.storage.local.set({ [STORAGE_KEYS.SKILL_PROFILE]: profile });
  currentProfile = profile;
}

/**
 * Saves settings to storage
 */
async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
  currentSettings = settings;
}

/**
 * Renders skills list
 */
function renderSkills(): void {
  const container = document.getElementById("skills-list")!;

  if (!currentProfile || currentProfile.skills.length === 0) {
    container.innerHTML =
      '<p class="empty-state">No skills added yet. Click "Add Skill" to get started.</p>';
    return;
  }

  const byCategory: Record<string, Skill[]> = {};
  currentProfile.skills.forEach((skill) => {
    if (!byCategory[skill.category]) {
      byCategory[skill.category] = [];
    }
    byCategory[skill.category].push(skill);
  });

  let html = "";
  for (const [category, skills] of Object.entries(byCategory)) {
    html += `
      <div class="skill-category">
        <h4 class="category-title">${category}</h4>
        <div class="skill-items">
          ${skills
            .map((skill, idx) => {
              const globalIdx = currentProfile!.skills.indexOf(skill);
              return `
              <div class="skill-card" data-index="${globalIdx}">
                <div class="skill-card-header">
                  <span class="skill-card-name">${skill.name}</span>
                  <span class="badge ${skill.priority}">${skill.priority}</span>
                </div>
                ${
                  skill.synonyms && skill.synonyms.length > 0
                    ? `
                  <div class="skill-card-synonyms">
                    <small>Also: ${skill.synonyms.join(", ")}</small>
                  </div>
                `
                    : ""
                }
                <div class="skill-card-actions">
                  <button class="btn-icon edit-skill" data-index="${globalIdx}" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button class="btn-icon delete-skill" data-index="${globalIdx}" title="Delete">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>
    `;
  }

  container.innerHTML = html;

  // Attach event listeners
  container.querySelectorAll(".edit-skill").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt((e.currentTarget as HTMLElement).dataset.index!);
      openEditModal(index);
    });
  });

  container.querySelectorAll(".delete-skill").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt((e.currentTarget as HTMLElement).dataset.index!);
      deleteSkill(index);
    });
  });
}

/**
 * Renders settings
 */
function renderSettings(): void {
  if (!currentSettings) return;

  (document.getElementById("auto-analyze") as HTMLInputElement).checked =
    currentSettings.autoAnalyze;
  (document.getElementById("enable-highlighting") as HTMLInputElement).checked =
    currentSettings.enableHighlighting;
  (document.getElementById("show-overlay") as HTMLInputElement).checked =
    currentSettings.showOverlay;
  (document.getElementById("highlight-color") as HTMLInputElement).value =
    currentSettings.highlightColor;
}

/**
 * Opens modal for adding new skill
 */
function openAddModal(): void {
  editingSkillIndex = null;
  document.getElementById("modal-title")!.textContent = "Add Skill";

  (document.getElementById("skill-name") as HTMLInputElement).value = "";
  (document.getElementById("skill-category") as HTMLInputElement).value = "";
  (document.getElementById("skill-priority") as HTMLSelectElement).value = "required";
  (document.getElementById("skill-synonyms") as HTMLInputElement).value = "";

  document.getElementById("skill-modal")!.classList.remove("hidden");
}

/**
 * Opens modal for editing existing skill
 */
function openEditModal(index: number): void {
  if (!currentProfile) return;

  editingSkillIndex = index;
  const skill = currentProfile.skills[index];

  document.getElementById("modal-title")!.textContent = "Edit Skill";
  (document.getElementById("skill-name") as HTMLInputElement).value = skill.name;
  (document.getElementById("skill-category") as HTMLInputElement).value = skill.category;
  (document.getElementById("skill-priority") as HTMLSelectElement).value = skill.priority;
  (document.getElementById("skill-synonyms") as HTMLInputElement).value =
    skill.synonyms?.join(", ") || "";

  document.getElementById("skill-modal")!.classList.remove("hidden");
}

/**
 * Closes modal
 */
function closeModal(): void {
  document.getElementById("skill-modal")!.classList.add("hidden");
  editingSkillIndex = null;
}

/**
 * Saves skill from modal
 */
async function saveSkill(): Promise<void> {
  const name = (document.getElementById("skill-name") as HTMLInputElement).value.trim();
  const category = (document.getElementById("skill-category") as HTMLInputElement).value.trim();
  const priority = (document.getElementById("skill-priority") as HTMLSelectElement).value as
    | "required"
    | "nice-to-have";
  const synonymsStr = (document.getElementById("skill-synonyms") as HTMLInputElement).value.trim();

  if (!name || !category) {
    showStatus("Please fill in all required fields", "error");
    return;
  }

  const skill: Skill = {
    name,
    category,
    priority,
    synonyms: synonymsStr
      ? synonymsStr
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s)
      : undefined,
  };

  if (!currentProfile) {
    currentProfile = {
      skills: [skill],
      metadata: { lastUpdated: new Date().toISOString(), version: "1.0.0" },
    };
  } else {
    if (editingSkillIndex !== null) {
      currentProfile.skills[editingSkillIndex] = skill;
    } else {
      currentProfile.skills.push(skill);
    }
  }

  await saveProfile(currentProfile);
  renderSkills();
  closeModal();
  showStatus("Skill saved successfully", "success");
}

/**
 * Deletes a skill
 */
async function deleteSkill(index: number): Promise<void> {
  if (!currentProfile) return;

  if (confirm("Are you sure you want to delete this skill?")) {
    currentProfile.skills.splice(index, 1);
    await saveProfile(currentProfile);
    renderSkills();
    showStatus("Skill deleted", "success");
  }
}

/**
 * Shows status message
 */
function showStatus(message: string, type: "success" | "error"): void {
  const status = document.getElementById("status-message")!;
  status.textContent = message;
  status.className = `status ${type}`;

  setTimeout(() => {
    status.className = "status hidden";
  }, 3000);
}

/**
 * Exports profile as JSON
 */
function exportProfile(): void {
  if (!currentProfile) {
    showStatus("No profile to export", "error");
    return;
  }

  const dataStr = JSON.stringify(currentProfile, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "skill-profile.json";
  a.click();

  URL.revokeObjectURL(url);
  showStatus("Profile exported", "success");
}

/**
 * Imports profile from JSON
 */
function importProfile(file: File): void {
  const reader = new FileReader();

  reader.onload = async (e) => {
    try {
      const profile = JSON.parse(e.target!.result as string) as SkillProfile;

      if (!profile.skills || !Array.isArray(profile.skills)) {
        throw new Error("Invalid profile structure");
      }

      await saveProfile(profile);
      renderSkills();
      showStatus("Profile imported successfully", "success");
    } catch (error) {
      showStatus("Invalid JSON file", "error");
    }
  };

  reader.readAsText(file);
}

/**
 * Resets to default profile
 */
async function resetToDefault(): Promise<void> {
  if (confirm("This will reset your skills to the default profile. Continue?")) {
    const response = await chrome.runtime.sendMessage({ type: "GET_DEFAULT_PROFILE" });
    await chrome.storage.local.remove(STORAGE_KEYS.SKILL_PROFILE);
    window.location.reload();
  }
}

/**
 * Triggers analysis on current tab
 */
async function analyzeCurrentPage(): Promise<void> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.id) {
      showStatus("No active tab found", "error");
      return;
    }

    await chrome.tabs.sendMessage(tab.id, { type: "ANALYZE_PAGE" });
    showStatus("Analysis triggered", "success");
    window.close();
  } catch (error) {
    showStatus("Could not analyze page. Make sure you're on a job posting.", "error");
  }
}

/**
 * Initializes popup
 */
async function init(): Promise<void> {
  await loadData();
  renderSkills();
  renderSettings();

  // Tab switching
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", (e) => {
      const target = (e.currentTarget as HTMLElement).dataset.tab!;

      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((tc) => tc.classList.remove("active"));

      (e.currentTarget as HTMLElement).classList.add("active");
      document.getElementById(`${target}-tab`)!.classList.add("active");
    });
  });

  // Skills tab actions
  document.getElementById("add-skill-btn")!.addEventListener("click", openAddModal);
  document.getElementById("export-json-btn")!.addEventListener("click", exportProfile);
  document.getElementById("import-json-btn")!.addEventListener("click", () => {
    document.getElementById("file-input")!.click();
  });
  document.getElementById("file-input")!.addEventListener("change", (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) importProfile(file);
  });
  document.getElementById("reset-default-btn")!.addEventListener("click", resetToDefault);

  // Modal actions
  document.getElementById("modal-close")!.addEventListener("click", closeModal);
  document.getElementById("modal-cancel")!.addEventListener("click", closeModal);
  document.getElementById("modal-save")!.addEventListener("click", saveSkill);

  // Settings actions
  document.getElementById("auto-analyze")!.addEventListener("change", async (e) => {
    if (currentSettings) {
      currentSettings.autoAnalyze = (e.target as HTMLInputElement).checked;
      await saveSettings(currentSettings);
    }
  });

  document.getElementById("enable-highlighting")!.addEventListener("change", async (e) => {
    if (currentSettings) {
      currentSettings.enableHighlighting = (e.target as HTMLInputElement).checked;
      await saveSettings(currentSettings);
    }
  });

  document.getElementById("show-overlay")!.addEventListener("change", async (e) => {
    if (currentSettings) {
      currentSettings.showOverlay = (e.target as HTMLInputElement).checked;
      await saveSettings(currentSettings);
    }
  });

  document.getElementById("highlight-color")!.addEventListener("change", async (e) => {
    if (currentSettings) {
      currentSettings.highlightColor = (e.target as HTMLInputElement).value;
      await saveSettings(currentSettings);
    }
  });

  document.getElementById("analyze-current-btn")!.addEventListener("click", analyzeCurrentPage);
}

init();
