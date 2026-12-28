import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { resumeData } from '../../data/resume.data';
import { ResumeData } from '../../models/resume.model';
import { ProjectService } from '../../services/project.service';
import { ResumeExportService } from '../../services/resume-export.service';

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.scss',
})
export class ResumeComponent {
  resume: ResumeData = resumeData;

  resumeExportService = inject(ResumeExportService);
  projectService = inject(ProjectService);

  pdfState = signal<'idle' | 'working' | 'failed'>('idle');

  formatRange(start: string, end?: string): string {
    const fmt = (d: string) => {
      const [year, month] = d.split('-');
      const date = new Date(Number(year), Number(month) - 1);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };
    return `${fmt(start)} — ${end ? fmt(end) : 'Present'}`;
  }

  formatAuthors(authors: string[]) {
    return authors.join(', ');
  }

  async generateResume() {
    await this.resumeExportService.generateResumeDocx(this.resume, this.projectService.getAll(), "Zachariah-Sollenberger-Resume.docx");
  }

  async generateResumePdf() {
    this.pdfState.set('working');
    try {
      await this.resumeExportService.generateResumePdf(this.resume, this.projectService.getAll(), "Zachariah-Sollenberger-Resume.pdf");
      this.pdfState.set('idle');
    } catch (error) {
      console.error("Error generating PDF:", error);
      this.pdfState.set('failed');
    }
  }
}
