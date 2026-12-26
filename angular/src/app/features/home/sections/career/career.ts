import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { TextPipe } from '@core/i18n/pipes';
import { type Figure, FLOW, type Job, JOBS, type Period, type Skill, SKILL_TEXT, SKILLS } from '@content/portfolio';

@Component({
  selector: 'app-career',
  imports: [TextPipe],
  templateUrl: './career.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Career {
  private readonly text = inject(LocaleStore).current().text;
  protected readonly flow = FLOW;
  protected readonly skills = SKILLS.map((name) => ({ name, text: this.skill(name) }));
  protected readonly jobs = JOBS.map((job) => ({ ...job, period: this.period(job.period), figure: job.figure && this.figure(job.figure), used: job.skills.map((skill) => this.skill(skill)).join(', '), marks: this.marks(job) }));

  private skill(skill: Skill): string { const key = SKILL_TEXT[skill]; return key ? this.text(key) : skill; }
  private period(period: Period): string { return 'field' in period ? this.text(period.field) : this.text('home.career.period', { from: period.from, to: period.to ?? this.text('home.career.today') }); }
  private figure(figure: Figure): string { return 'key' in figure ? this.text(figure.key) : figure.value; }
  /** The places of its skills in the row of buttons, for stage.js. */
  private marks({ skills }: Job): string { return skills.map((skill) => SKILLS.indexOf(skill)).join(' '); }
}
