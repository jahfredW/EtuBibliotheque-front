import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Student } from '../../core/models/Student';
import { StudentService } from '../../core/service/student.service';
import { errorMessage } from '../../core/utils/error-message';

@Component({
  selector: 'app-student-list',
  imports: [RouterLink],
  templateUrl: './student-list.component.html',
})
export class StudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  private destroyRef = inject(DestroyRef);

  students: Student[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.studentService
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (students) => {
          this.students = students;
          this.loading = false;
        },
        error: (error: HttpErrorResponse) => this.fail(error),
      });
  }

  onDelete(student: Student): void {
    // La suppression est définitive : on demande confirmation
    if (!confirm(`Supprimer ${student.firstName} ${student.lastName} ?`)) {
      return;
    }
    this.errorMessage = '';
    this.successMessage = '';
    this.studentService
      .delete(student.id!)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.successMessage = 'Étudiant supprimé.';
          this.load();
        },
        error: (error: HttpErrorResponse) => this.fail(error),
      });
  }

  private fail(error: HttpErrorResponse): void {
    this.loading = false;
    this.errorMessage = errorMessage(error);
  }
}
