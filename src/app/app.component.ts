import { Component, NgZone, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import OneSignal from 'onesignal-cordova-plugin';
import { Capacitor } from '@capacitor/core';
import { NavController, Platform } from '@ionic/angular';
import { GlobalEventService } from './services/global-event.service';
import { App, URLOpenListenerEvent } from '@capacitor/app';
import { register } from 'swiper/element/bundle';
import { SplashScreen } from '@capacitor/splash-screen';
import { ApiService } from './services/api.service';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { environment } from '../environments/environment';
import { ChatService } from './services/chat.service'; // ajusta el path si es necesario
import { SocialLogin } from '@capgo/capacitor-social-login';

register();

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  constructor(
    private readonly router: Router,
    private readonly nav: NavController,
    private readonly event: GlobalEventService,
    private readonly platform: Platform,
    private readonly zone: NgZone,
    private api: ApiService,
    private afAuth: AngularFireAuth,
    private activateRoute: ActivatedRoute,
    private chatService: ChatService
  ) {
    this.showSplash();

    this.initializeFacebook();
    console.log('Firebase initialized:', !!this.afAuth);
    this.platform.ready().then(async () => {
      if (Capacitor.getPlatform() !== 'web') {
        this.oneSignalInit();
      }
      await SocialLogin.initialize({
        google: {
          webClientId: '1096192370850-7rpho0aqj2bcemmfaq4cpm8g3mmao4ba.apps.googleusercontent.com', 
          redirectUrl: 'http://localhost:4200/tabs/home'
        },
      });      
      this.initializeApp();
      // Detectar cuando la app se suspende o pasa a segundo plano
      this.platform.pause.subscribe(() => {
        this.updateLastConnection();
      });

      // También puedes manejar cuando el usuario intenta cerrar la app en Android
      this.platform.backButton.subscribe(() => {
        this.updateLastConnection();
      });
    });
  }
  private async initializeFacebook() {
   
  }
  initializeApp() {
    App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      this.zone.run(() => {
        const domain = 'topmai.com';
        const pathArray = event.url.split(domain);
        const appPath = pathArray.pop();
        if (appPath) {
          this.router.navigateByUrl(appPath);
        }
      });
    });
  }

  oneSignalInit() {
    OneSignal.Debug.setLogLevel(6)

    // Replace YOUR_ONESIGNAL_APP_ID with your OneSignal App ID
    OneSignal.initialize(environment.onesignal.appid);

    OneSignal.Notifications.addEventListener('click', async (e) => {
      let clickData = await e.notification;
      const data = clickData.additionalData as any;

      console.log("Notification Clicked : ", data);

      // Asegúrate de ejecutar esto dentro de NgZone para que Angular lo detecte
      this.zone.run(() => {
        if (data?.tipo) {

          console.log(data);
          const chatId = data.chatId;
          const fromUserId = data.fromUserId;
          const toUserId = localStorage.getItem('uid'); // O la forma en que recuperes tu ID

          this.router.navigate([
            '/chat/one-chat',
            chatId,
            fromUserId

          ]);

        }
      });
    });


    OneSignal.Notifications.requestPermission(true).then((success: Boolean) => {
      console.log("Notification permission granted " + success);
    })
  }
  async updateLastConnection() {
    const userId = localStorage.getItem('uid');  // Aquí debes obtener el ID del usuario autenticado
    const data = { userId: userId }
    await this.api.updateConnection(data).subscribe(
      (res: any) => {
        console.log("actualizado");
      },
      (error) => {
        console.log(error);
      }
    );
  }
  ngOnInit() {
    App.addListener('appUrlOpen', (event) => {
      const url = event.url;
      console.log('App opened with URL:', url);

      // Aquí puedes parsear la URL y navegar según corresponda
      if (url.includes('topmai://home')) {
        this.router.navigate(['/home']);
      } else if (url.includes('product')) {
        const productId = new URL(url).searchParams.get('id');
        this.router.navigate(['/product', productId]);
      }
    });
  }
  async showSplash() {
    await SplashScreen.show({
      autoHide: true,
      showDuration: 3000,
    });
  }
}
