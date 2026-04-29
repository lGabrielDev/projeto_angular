import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
   const token = localStorage.getItem('token');
   const router = inject(Router);

   if (token) {
      req = req.clone({
         setHeaders: { Authorization: `Bearer ${token}` }
      });
   }

   return next(req).pipe(
      catchError((err) => {
         if (err.status === 401) {
            localStorage.removeItem('token');
            router.navigate(['/login']);
         }
         return throwError(() => err);
      })
   );
};