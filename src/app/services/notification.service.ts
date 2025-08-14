import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import OneSignal, { OSNotificationPermission } from 'onesignal-cordova-plugin';
import { UtilService } from './util.service';
import { ApiService } from './api.service';
import { GlobalEventService } from './global-event.service';
import { Location } from '@angular/common';
import { AuthenticationService } from './authentication.service';
import { isNil } from 'lodash';
import { AlertController } from '@ionic/angular/standalone';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { environment } from 'src/environments/environment.prod';
@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    constructor(
        private readonly utilService: UtilService,
        private apiService: ApiService,
        private readonly globalEventService: GlobalEventService,
        private location: Location,
        private readonly authenticationService: AuthenticationService,
        private alertCtrl: AlertController, 
        private http: HttpClient
    ) { }

    async initNotification(): Promise<void> {
        const userId = this.authenticationService.userId;
        if (isNil(userId)) {
            return;
        }

        if (Capacitor.getPlatform() === 'web') {
            this.publishLoginData();
            return;
        }

        
        OneSignal.User.getOnesignalId().then(ConnectionId => {
              if(userId){
                console.log("ID de OneSignal:", userId);
                this.login(ConnectionId);

                const data = { id: userId, connectionId: ConnectionId };
                    this.apiService.connectToChat(data).subscribe(() => {
                      console.log(data);
                        console.log('Usuario conectado');
                        this.publishLoginData();
                    }, (err) => {
                        console.log('Error al conectar' + err);
                        this.publishLoginData();
    
                    });
              }
            }).catch(error => {
              console.error("Error al obtener el ID de OneSignal:", error);
            });
        /*
        OneSignal.getDeviceState((stateChanges) => {
            if (stateChanges?.hasNotificationPermission) {
                const data = { id: userId, connectionId: stateChanges.userId };
                this.apiService.connectToChat(data).subscribe(() => {
                    console.log('Usuario conectado');
                    this.publishLoginData();
                }, (err) => {
                    console.log('Error al conectar' + err);
                    this.publishLoginData();

                });
            } else {
                console.log('Push notifications are disabled');
            }
        });
        */
    }
    

    private publishLoginData(): void {
        this.utilService.loading2segundos('Autenticación exitosa...');
        this.globalEventService.publishSomeData({
            data: 'login'
        });
        //this.location.back();
    }
    OneSignalInit() {
        // Uncomment to set OneSignal device logging to VERBOSE
        // OneSignal.Debug.setLogLevel(6);
    
        // Uncomment to set OneSignal visual logging to VERBOSE
        // OneSignal.Debug.setAlertLevel(6);
    
        // NOTE: Update the init value below with your OneSignal AppId.
        OneSignal.initialize(environment.onesignal.appid);
        let myClickListener = async (event: any) => {
          let notificationData = JSON.stringify(event);
          console.log('notification data: ', notificationData);
        };
        OneSignal.Notifications.addEventListener('click', myClickListener);
      }
    
      // onesignal notification permission
      async OneSignalIOSPermission() {
        const userId = this.authenticationService.userId;

        try {
          if (Capacitor.getPlatform() == 'ios') {
            const ios_permission = await OneSignal.Notifications.permissionNative();
            if (ios_permission != OSNotificationPermission.Authorized) {
              await this.OneSignalPermission("de topmai",userId);
            } else {
              this.requestPermission();
            }
          } else {
            // for android
            await this.OneSignalPermission("de topmai",userId);
          }
        } catch (e) {
          console.log(e);
        }
      }
    
      // Call this function when your app starts
      async OneSignalPermission(msg: string = '',idUser) {
        try {
          OneSignal
          const hasPermission = OneSignal.Notifications.hasPermission();
          console.log('hasPermission: ', hasPermission);
          if (!hasPermission) {
            // show prompt
            this.showAlert(msg);
          }else{
            OneSignal.User.getOnesignalId().then(userId => {
              if(userId){
                console.log("ID de OneSignal:", userId);
    
                const data = { id: idUser, connectionId: userId };
                    this.apiService.connectToChat(data).subscribe(() => {
                        console.log('Usuario conectado');
                        this.publishLoginData();
                    }, (err) => {
                        console.log('Error al conectar' + err);
                        this.publishLoginData();
    
                    });
              }
            }).catch(error => {
              console.error("Error al obtener el ID de OneSignal:", error);
            });
          }
        } catch (e) {
          throw e;
        }
      }
    
      async requestPermission() {
        try {
          const userId = this.authenticationService.userId;

          const permission = await OneSignal.Notifications.canRequestPermission();
          console.log('permission: ', permission);
          if (permission) {
            // Prompts the user for notification permissions.
            //    * Since this shows a generic native prompt,
            // we recommend instead using an In-App Message to prompt for notification
            // permission (See step 7) to better communicate to your users
            // what notifications they will get.
            const accepted = await OneSignal.Notifications.requestPermission(true);
            console.log('El usuario aceptó las notificaciones: ' + accepted);
          } else {
            console.log('Permiso denegado: ', permission);
            await this.OneSignalPermission("de topmai",userId);
          }
        } catch (e) {
          throw e;
        }
      }
    
      showAlert(msg: string) {
        const userId = this.authenticationService.userId;

        this.alertCtrl
          .create({
            header: `Permitir notificaciones ${msg}`,
            message:
              'Por favor activar las notificaciones para no perderse ningun mensaje...',
            buttons: [
              {
                text: "No permitir",
                role: 'cancel',
                handler: async () => {
                  console.log('Confirm Cancel');
                  await this.OneSignalPermission("de topmai",userId);
                },
              },
              {
                text: 'Permitir',
                handler: () => {
                  this.requestPermission();
                },
              },
            ],
          })
          .then((alertEl) => alertEl.present());
      }
    
      sendNotification(msg: string, title: string, data: any = null, external_id?: any) {
    
        let body: any = {
          app_id: environment.onesignal.appid,
          name: 'test',
          target_channel: "push",
          headings: { en: title },
          contents: { en: msg },
          android_channel_id: environment.onesignal.android_channel_id,
          // small_icon: 'mipmap/ic_launcher_round',
          // large_icon: 'mipmap/ic_launcher_round',
          small_icon: 'mipmap/ic_launcher_round',
          large_icon: 'https://th.bing.com/th/id/OIP.QBTSTXY3hXcWEdSY_pgaGAHaHa?rs=1&pid=ImgDetMain',
          ios_sound: 'sound.wav',
          // filters: [
          //   {
          //     field: 'tag',
          //     key: 'type',
          //     relation: '=',
          //     value: 'user'
          //   },
          // ],
          //data: { notification_info: 'testing notification' }, //pass any object
          data: data,
          // included_segments: ['Active Subscriptions', 'Total Subscriptions'],
        };
    
        if(external_id) {
          // specific device or deives
          body = {
            ...body,
            include_aliases: {
              external_id: external_id
            },
          };
        } else {
          body = {
            ...body,
            included_segments: ['Active Subscriptions', 'Total Subscriptions'],
          };
        }
    
        const headers = new HttpHeaders()
          .set('accept', 'application/json')
          .set('Content-Type', 'application/json')
          .set('Authorization', `Basic ${environment.onesignal.restApiKey}`);
        return this.http.post<any>(
          'https://onesignal.com/api/v1/notifications',
          body,
          { headers: headers }
        );
      }
    
      // onesignal auth
    
      login(uid: string) {
        OneSignal.login(uid);
      }
    
      logout() {
        OneSignal.logout();
      }
    
      //onesignal
      createOneSignalUser(uid: string) {
        const app_id = environment.onesignal.appid;
    
        const body = {
          properties: {
            tags: { type: 'user', uid: uid }
          },
          identity: {
            external_id: uid
          }
        };
    
        const headers = new HttpHeaders()
          .set('accept', 'application/json')
          .set('Content-Type', 'application/json')
          .set('Authorization', `Basic ${environment.onesignal.restApiKey}`);
    
        return this.http.post<any>(
          `https://onesignal.com/api/v1/apps/${app_id}/users`, 
          body, 
          {headers}
        );
      }
    
      checkOneSignalUserIdentity(uid: string) {
        const app_id = environment.onesignal.appid;
    
        const headers = new HttpHeaders()
          .set('accept', 'application/json')
    
        return this.http.get<any>(
          `https://onesignal.com/api/v1/apps/${app_id}/users/by/onesignal_id/${uid}/identity`, 
          {headers}
        )
        .pipe(
          catchError((e) => {
            return of(false);
          })
        );
      }
    
      deleteOneSignalUser(uid: string) {
        const app_id = environment.onesignal.appid;
    
        const headers = new HttpHeaders()
          .set('accept', 'application/json')
    
        return this.http.delete<any>(
          `https://api.onesignal.com/apps/${app_id}/users/by/onesignal_id/${uid}`, 
          {headers}
        )
        .pipe(
          catchError((e) => {
            return of(false);
          })
        );
      }
    
    
}
