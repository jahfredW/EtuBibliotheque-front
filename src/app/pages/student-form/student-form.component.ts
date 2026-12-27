import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Student } from '../../core/models/Student';
import { StudentService } from '../../core/service/student.service';
import { errorMessage } from '../../core/utils/error-message';
import { notBlank } from '../../core/utils/validators';

// Sert à l'ajout (/students/new) et à la modification (/students/:id/edit)
@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.component.html',
})
export class StudentFormComponent implements OnInit {
  private studentService = inject(StudentService);
  private formBuilder = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  studentForm: FormGroup = this.formBuilder.group({
    firstName: ['', notBlank],
    lastName: ['', notBlank],
    email: ['', [Validators.required, Validators.email]],
  });
  id: number | null = null;
  submitted = false;
  loading = false;
  errorMessage = '';

  get form() {
    return this.studentForm.controls;
  }

  ngOnInit(): void {
    const param = this.route.snapshot.paramMap.get('id');
    if (!param) {
      return;
    }
    // Modification : on pré-remplit le formulaire
    this.id = Number(param);
    this.loading = true;
    this.studentService
      .findById(this.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (student) => {
          this.studentForm.patchValue(student);
          this.loading = false;
        },
        error: (error: HttpErrorResponse) => this.fail(error),
      });
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    if (this.studentForm.invalid) {
      return;
    }
    const student: Student = this.studentForm.value;
    const request = this.id
      ? this.studentService.update(this.id, student)
      : this.studentService.create(student);

    this.loading = true;
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.router.navigate(['/students']),
      error: (error: HttpErrorResponse) => this.fail(error),
    });
  }

  private fail(error: HttpErrorResponse): void {
    this.loading = false;
    this.errorMessage = errorMessage(error);
  }
}
