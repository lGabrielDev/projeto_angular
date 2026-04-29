import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';



//mostrar R$ nos valores
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { jwtInterceptor } from './interceptors/jwtInterceptor';

registerLocaleData(localePt);
// -----------------------------

export const appConfig: ApplicationConfig = {
   providers: [
      provideBrowserGlobalErrorListeners(),
      //mascaras de input
      provideEnvironmentNgxMask(),
      provideHttpClient(withInterceptors([jwtInterceptor])),
      provideRouter(routes),
      { provide: LOCALE_ID, useValue: 'pt-BR' },
      provideCharts(withDefaultRegisterables()),


   ]
};
