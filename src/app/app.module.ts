import { NgModule, LOCALE_ID, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AppInterceptorService } from './services/app-interceptor.service.service';
import { environment } from 'src/environments/environment';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { register } from 'swiper/element/bundle';
import { HttpCancelInterceptor } from './interceptors/http-cancel.interceptor'; // Importa el interceptor

import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/es';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient } from '@angular/common/http';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { PopoverDeleteOptionsModule } from './popover-delete-options/popover-delete-options.module';

import { AndroidPermissions } from '@ionic-native/android-permissions/ngx';
import { Diagnostic } from '@ionic-native/diagnostic/ngx';
// Función para cargar los archivos de idioma
export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

registerLocaleData(localeDe);
register();



@NgModule({
  declarations: [AppComponent],
  imports: [
    CommonModule,
    BrowserModule,
    HttpClientModule,
    ReactiveFormsModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFireAuthModule,
    
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient],
      },
      defaultLanguage: 'es', // Idioma por defecto
    }),
          PopoverDeleteOptionsModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: LOCALE_ID, useValue: 'es' },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AppInterceptorService,
      multi: true,
    },
    { provide: HTTP_INTERCEPTORS, useClass: HttpCancelInterceptor, multi: true },
    provideFirebaseApp(() => initializeApp({"projectId":"topmaiinteraction","appId":"1:1096192370850:web:7ef3f8a0dd475158994ffb","databaseURL":"https://topmaiinteraction-default-rtdb.firebaseio.com","storageBucket":"topmaiinteraction.firebasestorage.app","apiKey":"AIzaSyD6iN0suj3gyLL6m86kvvxtXWvtzfcMfuk","authDomain":"topmaiinteraction.firebaseapp.com","messagingSenderId":"1096192370850","measurementId":"G-W0CJ7VG479"})),
    provideAuth(() => getAuth()),
    InAppBrowser,
    AndroidPermissions,
    Diagnostic,
  ],
  bootstrap: [AppComponent],
  
})
export class AppModule {}
