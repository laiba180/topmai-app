import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { ChatService } from '../../services/chat.service';
import { UtilService } from '../../services/util.service';
import { GlobalEventService } from '../../services/global-event.service';
import OneSignal from 'onesignal-cordova-plugin';
import { isSameDay } from 'date-fns';
import { Capacitor } from '@capacitor/core';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-chats-list',
  templateUrl: './chats-list.page.html',
  styleUrls: ['./chats-list.page.scss'],
})
export class ChatsListPage implements OnInit, OnDestroy {
  searchPlaceholder: string = '';
  chatsList: Array<any> = [];
  items: Array<any> = [];
  idToUser: any;
  showEmpty = false;
  myInput: any = '';
  showMenu = true;
  busqueda= false;

  constructor(
    private router: Router,
    private chatServ: ChatService,
    private util: UtilService,
    private navController: NavController,
    public event: GlobalEventService,
    private translate: TranslateService
  ) {
    if (Capacitor.getPlatform() !== 'web') {
      OneSignal.Notifications.addEventListener('foregroundWillDisplay', (notification) => {
        this.getallChat();
      });
    }

    this.translate.get('BUSCAR').subscribe((translatedText: string) => {
      this.searchPlaceholder = translatedText;
    });

    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('BUSCAR').subscribe((translatedText: string) => {
        this.searchPlaceholder = translatedText;
      });
    });
  }

  ngOnInit() {
    this.event.getObservable().subscribe((data) => {
      this.getallChat();
    });
    const uid = localStorage.getItem('uid');
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.showMenu = false;
    }
  }

  ngOnDestroy(): void {
    if (Capacitor.getPlatform() !== 'web') {
      OneSignal.Notifications.removeEventListener('foregroundWillDisplay', (notification) => {});
    };
  }

  ionViewWillEnter() {
    this.getallChat();
  }

  onSearchClick() {
    this.busqueda=!this.busqueda;
  }
  
  getallChat() {
    const data = {
      id: localStorage.getItem('uid')
    };
    const start = performance.now(); // Inicia la medición

    this.chatServ.getUserChats(data).subscribe({ 
      next: (res: any) => {
          
          const end = performance.now(); // Finaliza la medición
          
          
          if (res.result.length > 0) {
            const start = performance.now(); // Inicia la medición

              // Eliminar duplicados priorizando AlwaysUp en true
              const uniqueChats = res.result.reduce((acc, chat) => {
                  const existingChat = acc.find(c => c.ChatId === chat.ChatId);
                  if (!existingChat || chat.AlwaysUp) {
                      // Si no existe un chat con el mismo ID o si el chat actual tiene AlwaysUp en true, reemplaza
                      acc = acc.filter(c => c.ChatId !== chat.ChatId);
                      acc.push(chat);
                  }
                  return acc;
              }, []);

              this.chatsList = uniqueChats.map(chat => {
                  // Si no hay lastMessage, usa valores predeterminados
                  const lastMessage = chat.LastMessageContent || { DateHour: null, content: 'No hay mensajes aún', messageTypeId: null };
                
                  // Maneja la fecha de lastMessage si está disponible
                  const messageDate = chat.LastMessageDate ? new Date(chat.LastMessageDate) : null;
                  const currentDate = new Date();
                  chat.bandDate = messageDate && isSameDay(messageDate, currentDate);

                  // Asignar nombre e imagen del usuario correspondiente
                  if (chat.IdReceiver === data.id) {
                      chat.names = `${chat.UserNameSender}`;
                      chat.imageU = chat.ImageSender || '';
                  } else {
                      chat.names = `${chat.UserNameReceiver}`;
                      chat.imageU = chat.ImageReceiver || '';
                  }

                  // Agregar lastMessage procesado al chat
                  chat.lastMessage = lastMessage;

                  return chat;
              });

              // Priorizar chats con AlwaysUp
              this.chatsList = this.chatsList.sort((a, b) => b.AlwaysUp - a.AlwaysUp);
              this.items = this.chatsList;
              this.showEmpty = false;
              const end = performance.now(); // Finaliza la medición
              

          } else {
              this.showEmpty = true;
              this.chatsList = [];
              this.items = [];
          }
      }, 
      error: (error: any) => {
            this.showEmpty = true;
            this.chatsList = [];
            this.items = [];
            if (error.error) {
                if (error.statusText === 'Unknown Error') {
                    this.util.presentToast('Error de conexión, intentando conectar nuevamente...');
                    setTimeout(() => {
                        this.getallChat();
                    }, 10000);
                }
                if (error.status === 401) {
                    this.util.presentToast('Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente.');
                }
            }
        }
  });
}

  onInput(ev: any) {
    this.items = this.chatsList;
    const val = ev.target.value;

    if (val && val.trim() !== '') {
      this.items = this.items.filter((item) => item.names.toLowerCase().indexOf(val.toLowerCase()) > -1);
    }
  }

  goBack() {
    this.navController.navigateBack([`/tabs/home`]);
    this.event.publishSomeData({
      publication: 'add'
    });
  }

  goChat(msg) {
    const id = localStorage.getItem('uid');
    const idChat = msg.ChatId;
    let idToUser = msg.IdSender;

    if (msg.IdSender === id) {
      idToUser = msg.IdReceiver;
    }
    this.navController.navigateForward([`chat/one-chat/${idChat}/${idToUser}`]);
  }

  goQR() {
    this.router.navigate(['qr-generate']);
  }
  scanQR() {
    this.router.navigate(['qr-scanner']);
  }
  editConfig(item) {
    const data = {
      chatId: item.chatConfiguration.ChatId,
      profileId: localStorage.getItem('uid'),
      chatDeleted: true
    };
    this.chatServ.editChat(data).subscribe((res: any) => {
      
      this.getallChat();
    }, error => {
      
    });
  }
  sanitizeMessage(message: string): string {
  // Elimina cualquier etiqueta <img ...>
  return message.replace(/<img[^>]*>/g, '');
}

getAvatarUrl(profile: any): string {
  

  const image = profile?.imageU?.trim() || '';

  // Verifica si image existe y NO es la imagen genérica por defecto
  const isCustomImage = image !== '' && image !== 'assets/avatarassetsimage.png';
  if (isCustomImage) {
    return image;
  }

  const fullName: string = profile?.names || '';
  const firstLetter = fullName.charAt(0).toLowerCase();

  const charCode = firstLetter.charCodeAt(0);
  const aCode = 'a'.charCodeAt(0);

  if (charCode >= aCode && charCode <= aCode + 25) {
    const imageNumber = charCode - aCode + 1; // a=1, ..., z=26
    return `assets/fotos/${imageNumber}.png`;
  }

  // Si no es una letra válida, usa imagen por defecto
  return 'assets/avatarassetsimage.png';
}

}


