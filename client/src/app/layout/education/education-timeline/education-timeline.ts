import { Component, input } from '@angular/core';
import { IEducationAPI } from '../../../core/models/education.model';

@Component({
  selector: 'app-education-timeline',
  templateUrl: './education-timeline.html',
  styleUrl: './education-timeline.css',
})
export class EducationTimeline {
  eduData = input<IEducationAPI[]>([]);
}
