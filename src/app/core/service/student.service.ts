import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Student } from '../models/Student';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private httpClient = inject(HttpClient);
  private readonly url = '/api/student';

  findAll(): Observable<Student[]> {
    return this.httpClient.get<Student[]>(this.url);
  }

  findById(id: number): Observable<Student> {
    return this.httpClient.get<Student>(`${this.url}/${id}`);
  }

  create(student: Student): Observable<Student> {
    return this.httpClient.post<Student>(this.url, student);
  }

  update(id: number, student: Student): Observable<Student> {
    return this.httpClient.put<Student>(`${this.url}/${id}`, student);
  }

  delete(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.url}/${id}`);
  }
}
