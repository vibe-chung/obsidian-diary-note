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
    contentEl.createEl("h2", { text: "Pick a date" });

    const input = new TextComponent(contentEl);
    input.inputEl.type = "date"; // uses native date picker on desktop + mobile
    input.inputEl.valueAsDate = new Date();

    const button = new ButtonComponent(contentEl);
    button.setButtonText("Create");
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
