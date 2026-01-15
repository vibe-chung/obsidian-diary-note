import { App, Notice, Plugin, TFile, moment, Modal, ButtonComponent, TextComponent } from "obsidian";

export default class DatedNotePlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: "create-dated-note-today",
      name: "Create dated note (today)",
      callback: () => this.createDatedNoteFor(new Date())
    });

    this.addCommand({
      id: "create-dated-note-pick-date",
      name: "Create dated note (pick date)",
      callback: () => this.openDatePicker()
    });

    // Add ribbon icon to trigger pick-date command
    this.addRibbonIcon("calendar-with-checkmark", "Create dated note (pick date)", () => {
      this.openDatePicker();
    });
  }

  private formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const weekday = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][date.getDay()];
    return `${y}-${m}-${d}-${weekday}`;
  }

  private async createDatedNoteFor(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const folderPath = `${year}/${year}-${month}`;
    const filename = `${folderPath}/${this.formatDate(date)}.md`;
    const noteContent = "";

    // Ensure the folder exists
    let folder = this.app.vault.getAbstractFileByPath(folderPath);
    if (!folder) {
      await this.app.vault.createFolder(folderPath);
    }

    const existing = this.app.vault.getAbstractFileByPath(filename);
    if (!existing) {
      const file = await this.app.vault.create(filename, noteContent);
      await this.app.workspace.getLeaf().openFile(file as TFile);
    } else {
      await this.app.workspace.getLeaf().openFile(existing as TFile);
    }
  }

  private openDatePicker() {
    new DatePromptModal(this.app, (date) => {
      if (date) this.createDatedNoteFor(date);
    }).open();
  }
}

class DatePromptModal extends Modal {
  private onSubmit: (date: Date | null) => void;

  constructor(app: App, onSubmit: (date: Date | null) => void) {
    super(app);
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();

    // Modal container styling
    contentEl.style.display = "flex";
    contentEl.style.flexDirection = "column";
    contentEl.style.alignItems = "center";
    contentEl.style.justifyContent = "center";
    contentEl.style.padding = "2em 1em";
    contentEl.style.minWidth = "220px";
    contentEl.style.maxWidth = "90vw";
    contentEl.style.boxSizing = "border-box";

    // Title
    const title = contentEl.createEl("div", { text: "Pick a date" });
    title.style.fontSize = "1.2em";
    title.style.fontWeight = "bold";
    title.style.marginBottom = "1.2em";
    title.style.textAlign = "center";

    // Date input
    const input = new TextComponent(contentEl);
    input.inputEl.type = "date";
    input.inputEl.valueAsDate = new Date();
    input.inputEl.style.fontSize = "1em";
    input.inputEl.style.padding = "0.4em 0.6em";
    input.inputEl.style.borderRadius = "6px";
    input.inputEl.style.border = "1px solid var(--background-modifier-border)";
    input.inputEl.style.marginBottom = "1.2em";
    input.inputEl.style.width = "100%";
    input.inputEl.style.maxWidth = "220px";
    input.inputEl.style.boxSizing = "border-box";

    // Create button
    const button = new ButtonComponent(contentEl);
    button.setButtonText("Create");
    button.buttonEl.style.width = "100%";
    button.buttonEl.style.maxWidth = "220px";
    button.buttonEl.style.padding = "0.6em 0";
    button.buttonEl.style.fontSize = "1em";
    button.buttonEl.style.borderRadius = "6px";
    button.buttonEl.style.marginTop = "0.2em";
    button.buttonEl.style.background = "var(--interactive-accent)";
    button.buttonEl.style.color = "var(--text-on-accent)";
    button.buttonEl.style.border = "none";
    button.buttonEl.style.cursor = "pointer";

    button.onClick(() => {
      const value = input.inputEl.valueAsDate;
      this.onSubmit(value ?? null);
      this.close();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}
