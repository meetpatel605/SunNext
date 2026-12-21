import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'
import { Observable, catchError, throwError } from 'rxjs'

export interface PublicPage {
  slug: string
  title: string
  eyebrow: string
  intro: string
  features?: string[]
  benefits?: Array<[string, string]>
  offer?: { title: string; text: string }
}

export interface Enquiry {
  name: string
  email: string
  phone: string
  service: string
  message: string
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient)

  getPage(slug: string): Observable<PublicPage> {
    return this.http.get<PublicPage>(`/api/public/pages?slug=${encodeURIComponent(slug)}`).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.getErrorMessage(error)))),
    )
  }

  getServices(): Observable<PublicPage[]> {
    return this.http.get<PublicPage[]>('/api/public/pages?slug=services').pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.getErrorMessage(error)))),
    )
  }

  submitEnquiry(enquiry: Enquiry): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>('/api/public/enquiries', enquiry).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.getErrorMessage(error)))),
    )
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    const message = error.error?.error
    return typeof message === 'string' ? message : 'The request could not be completed. Please try again.'
  }
}
