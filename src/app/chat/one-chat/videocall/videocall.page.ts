import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, NgZone, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { io } from 'socket.io-client';
import { ApiService } from 'src/app/services/api.service';
import { ChatService } from 'src/app/services/chat.service';
import { Location } from '@angular/common';
import { AlertController } from '@ionic/angular';
import { AndroidPermissions } from '@ionic-native/android-permissions/ngx';
import { Diagnostic } from '@ionic-native/diagnostic/ngx';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-videocall',
  templateUrl: './videocall.page.html',
  styleUrls: ['./videocall.page.scss'],
})
export class VideocallPage implements OnInit, AfterViewInit {
  @ViewChild('localVideo', { static: true }) localVideo!: ElementRef<HTMLVideoElement>;
  @ViewChild('remoteVideo', { static: true }) remoteVideo!: ElementRef<HTMLVideoElement>;
  userAvatarUrl: any;
  ringtone = new Audio('assets/sounds/ringtone.mp3');

  get socket() {
    return this.chatServ.socket;
  }
  mySocketId: string | null = null;
  localStream: MediaStream | null = null;
  peerConnection: RTCPeerConnection | null = null;
  currentCallUser: string | null = null;
  chatId: string = 'videocall-room';
  fromUserId;
  toUserId;
  isMuted = false;
  isCameraOff = false;
  config = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      {
        urls: 'turn:openrelay.metered.ca:80',
        username: 'openrelayproject',
        credential: 'openrelayproject'
      }
    ]
  };

  mockChatUsers = ['user123', 'user456', 'user789'];
  isRemoteConnected = false;
  yaRespondio = false;
  hasInitiatedCall = false;
  isSwapped = false;
  name: string;
  isSpeakerOff = false;
  isAudioOnly = false;
  myName;
  constructor(private chatServ: ChatService, private activatedRoute: ActivatedRoute,
    private api: ApiService, private location: Location, private ngZone: NgZone, private alertController: AlertController, private androidPermissions: AndroidPermissions

  ) { }

  async ngOnInit(): Promise<void> {
    const userProfileString = localStorage.getItem('UserProfile');
    const granted = await this.requestAndroidPermissions();

    if (userProfileString) {
      const userProfile = JSON.parse(userProfileString);
      const fullName = userProfile.FullName;
      this.myName = fullName;
      console.log(fullName); // Aquí puedes usar el nombre
    }

    console.log('ngOnInit ejecutado');
    const lastCall = this.chatServ.lastIncomingCall;
    if (lastCall) {
      console.log('Procesando llamada pendiente desde el servicio...');
      console.log(lastCall);
      await this.funcionverificarperfil(lastCall.from);

      this.chatServ.lastIncomingCall = null;
      this.processIncomingCall(lastCall);
    }

    this.activatedRoute.queryParams.subscribe(async params => {
      try {
      } catch (err) {
        console.error('Error en ngOnInit al manejar los queryParams:', err);
      }
      const chatId = params['chatId'];
      const fromUserId = params['fromUserId'];
      const toUserId = params['toUserId'];
      this.isAudioOnly = params['isAudioOnly'] === 'true';
      this.chatServ.isAudioOnly = this.isAudioOnly;
      this.fromUserId = fromUserId;
      this.toUserId = toUserId;
      const myId = localStorage.getItem('uid');
      this.name = params['fullName'];
      console.log('QueryParams:', { chatId, fromUserId, toUserId, myId });

      this.chatId = chatId;

      const data = { chatId, fromUserId, toUserId, type: this.isAudioOnly ? 'llamada' : 'videollamada' };
      console.log('Datos de llamada:', data);

      if (myId === fromUserId && !this.hasInitiatedCall) {
        console.log('Soy el emisor de la llamada');
        await this.funcionverificarperfil(toUserId);

        this.chatServ.sendNotificationCall(data).subscribe(
          () => console.log('Notificación enviada con éxito'),
          err => console.error('Error al enviar notificación', err)
        );
        this.hasInitiatedCall = true;
        this.currentCallUser = toUserId;
        await this.prepareCall(true);
        console.log('Stream local obtenido:', this.localStream);

        const offer = await this.peerConnection!.createOffer();
        await this.peerConnection!.setLocalDescription(offer);

        this.socket.emit('call-user', {
          offer,
          chatId: this.chatId,
          to: toUserId,
          isAudioOnly: this.isAudioOnly,
          fromName: this.myName
        });
        this.chatServ.lastOffer = offer;

        console.log('Emitido call-user a:', toUserId);
        this.startRingtone();
      } else if (myId === toUserId && !this.peerConnection) {
        await this.funcionverificarperfil(fromUserId);

        console.log('Soy el receptor, esperando offer');
        this.currentCallUser = fromUserId;
        await this.prepareCall();
      }
    });

    this.socket.on('connect', () => {
      this.mySocketId = this.socket.id;
      const myId = localStorage.getItem('uid');
      console.log('Socket conectado:', this.mySocketId);
      this.socket.emit('joinRoom', this.chatId, myId);
    });

    this.socket.on('users', users => {
      console.log('Usuarios actuales:', users);
      this.updateUsersList(users);
    });

    this.socket.on('user-connected', id => {
      console.log('Nuevo usuario conectado:', id);
      if (!this.currentCallUser && id !== this.mySocketId) {

        this.appendUserToList(id);
      }
      console.log(id)
      console.log(this.mySocketId)
      console.log(this.toUserId)
      console.log(this.chatServ.lastOffer)

      if (this.chatServ.lastOffer) {
        console.log('🔁 Reenviando offer porque receptor se acaba de conectar');
        this.socket.emit('call-user', {
          offer: this.chatServ.lastOffer,
          chatId: this.chatId,
          to: this.toUserId
        });
      }
    });


    this.socket.on('user-disconnected', id => {
      console.log('Usuario desconectado:', id);
      const userList = document.getElementById('usersList');
      if (userList) {
        Array.from(userList.children).forEach(li => {
          if (li.textContent?.includes(id)) li.remove();
        });
      }
      if (id === this.currentCallUser) {
        this.endCurrentCall();
      }
    });

    this.socket.on('incoming-call', async data => {
      console.log('Llamada entrante recibida:', data);
      if (this.peerConnection || this.hasInitiatedCall || this.yaRespondio) {
        console.log('Ya hay llamada activa. Rechazando');
        this.socket.emit('reject-call', { to: data.from });
        return;
      }

      const granted = await this.requestAndroidPermissions();
      if (!granted) {
        console.warn('[ngOnInit] ❌ Permisos no concedidos, rechazando llamada');
        this.socket.emit('reject-call', { to: data.from });
        return;
      }
      console.log('Aceptando llamada de', data.from);
      this.currentCallUser = data.from;
      this.peerConnection = this.createPeerConnection();
      this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      await this.waitForViewChildReady();
      this.localVideo.nativeElement.srcObject = this.localStream;
      this.localStream.getTracks().forEach(track => this.peerConnection!.addTrack(track, this.localStream!));
      await this.peerConnection!.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await this.peerConnection!.createAnswer();
      await this.peerConnection!.setLocalDescription(answer);
      this.socket.emit('accept-call', {
        answer,
        to: data.from
      });
      console.log('Respuesta enviada');
      this.yaRespondio = true;
    });

    this.socket.on('call-accepted', async data => {
      console.log('Respuesta recibida del receptor:', data);
      if (!this.peerConnection) return;
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
      this.stopRingtone();

    });

    this.socket.on('call-rejected', data => {
      console.log('Llamada rechazada:', data);
      this.showCallEndedAlert(this.name);
      this.chatServ.clearOffer();
      this.resetCallState();
      this.location.back();


    });

    this.socket.on('ice-candidate', async data => {
      console.log('ICE Candidate recibido:', data);
      if (!this.peerConnection) return;
      try {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (e) {
        console.error('Error al agregar ICE Candidate:', e);
      }
    });

    this.socket.on('call-ended', data => {
      console.log('Llamada terminada por el otro usuario:', data);
      this.showCallEndedAlert(this.name);
      this.chatServ.clearOffer();
      this.resetCallState();
      this.location.back();

    });
  }

async prepareCall(muteInitially = false) {
  console.log('Preparando llamada');
  
  if (this.peerConnection) return;  // Si ya hay una conexión, no la preparas de nuevo

  // Obtener el stream de medios (cámara y micrófono)
  this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

  // Esperar a que los elementos de video estén listos
  await this.waitForViewChildReady();

  // Asignar el stream local al video local
  this.localVideo.nativeElement.srcObject = this.localStream;

  // Crear la conexión peer-to-peer
  this.peerConnection = this.createPeerConnection();

  // Asegurarnos de que el micrófono no esté inicialmente silenciado
  this.localStream.getTracks().forEach(track => {
    if (track.kind === 'audio') {
      track.enabled = true; // Aseguramos que el micrófono esté activado
    }
    this.peerConnection!.addTrack(track, this.localStream!); // Asegúrate de agregar las pistas al peerConnection
  });

  // Silenciar el video local para evitar eco
  this.localVideo.nativeElement.muted = true;

  // Activar los controles de la llamada
  this.setControlStates(false);
}



  async ngAfterViewInit(): Promise<void> {
    console.log('ngAfterViewInit');
    await this.waitForViewChildReady();
  }

  async waitForViewChildReady(): Promise<void> {
    while (!this.localVideo?.nativeElement) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  createPeerConnection(): RTCPeerConnection {
    console.log('Creando nueva conexión peer');
    let pc: RTCPeerConnection;

    try {
      pc = new RTCPeerConnection(this.config);
      console.log(pc)
      pc.ontrack = event => {
        console.log('Track recibido del otro usuario:', event.streams);

        // Evitar auto-eco: ignorar si el stream recibido es el mismo local
        if (this.localStream && event.streams[0].id === this.localStream.id) {
          console.warn('⚠️ Ignorado: la pista recibida es del mismo localStream');
          return;
        }

        setTimeout(() => {
          if (this.remoteVideo?.nativeElement) {
            // 🚨 Verifica que no sea el localStream por seguridad
            if (event.streams[0] === this.localStream) {
              console.warn('⚠️ remoteVideo intenta reproducir localStream. Cancelado.');
              return;
            }

            this.remoteVideo.nativeElement.srcObject = event.streams[0];
            this.remoteVideo.nativeElement.muted = false;
            this.remoteVideo.nativeElement.volume = 1;
            this.isRemoteConnected = true;

            console.log('[🔊 remoteVideo activado] mute:', this.remoteVideo.nativeElement.muted, 'vol:', this.remoteVideo.nativeElement.volume);
          } else {
            console.warn('remoteVideo no disponible aún');
          }
        }, 100);
      };



      pc.onicecandidate = event => {
        try {
          if (event.candidate && this.currentCallUser) {
            console.log('Enviando ICE candidate:', event.candidate);
            this.socket.emit('ice-candidate', {
              candidate: event.candidate,
              to: this.currentCallUser
            });
          }
        } catch (err) {
          console.error('Error al manejar ICE candidate:', err);
        }
      };
    } catch (err) {
      console.error('Error al crear RTCPeerConnection:', err);
      throw err; // Re-lanzar si quieres que quien la llame lo maneje
    }

    return pc;
  }

  async initiateCall(userId: string) {
    console.log('Iniciando llamada manualmente a', userId);
    if (this.peerConnection) {
      alert('Ya hay una llamada en curso');
      return;
    }
    if (userId === this.mySocketId) {
      alert('No puedes llamarte a ti mismo');
      return;
    }
    this.currentCallUser = userId;
    await this.prepareCall();
    const offer = await this.peerConnection!.createOffer();
    await this.peerConnection!.setLocalDescription(offer);
    this.socket.emit('call-user', {
      offer,
      chatId: this.chatId,
      to: userId
    });
    alert('Llamando a ' + userId);
  }

  toggleMute() {
    if (!this.localStream) return;
    this.localStream.getAudioTracks().forEach(track => (track.enabled = !track.enabled));
    this.isMuted = !this.isMuted;
    const muteBtn = document.getElementById('toggleMute');
    if (muteBtn) muteBtn.textContent = this.isMuted ? 'Activar micrófono' : 'Silenciar';
    console.log('Micrófono:', this.isMuted ? 'Apagado' : 'Encendido');
  }

  toggleCamera() {
    if (!this.localStream) return;
    this.localStream.getVideoTracks().forEach(track => (track.enabled = !track.enabled));
    this.isCameraOff = !this.isCameraOff;
    const camBtn = document.getElementById('toggleCamera');
    if (camBtn) camBtn.textContent = this.isCameraOff ? 'Prender cámara' : 'Apagar cámara';
    console.log('Cámara:', this.isCameraOff ? 'Apagada' : 'Encendida');
  }
  toggleSpeaker() {
    this.isSpeakerOff = !this.isSpeakerOff;
    if (this.remoteVideo?.nativeElement) {
      const video = this.remoteVideo.nativeElement;
      video.muted = this.isSpeakerOff;
      video.volume = this.isSpeakerOff ? 0 : 1;
    }
    console.log('Altavoz:', this.isSpeakerOff ? 'Silenciado' : 'Activado');
  }

  endCall() {
    console.log('Finalizando llamada manualmente');
    if (this.currentCallUser) {
      this.socket.emit('call-ended', { to: this.currentCallUser });
    }
    this.resetCallState();
    this.location.back();

  }

  endCurrentCall() {
    console.log('Terminando llamada actual');
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localVideo.nativeElement.srcObject = null;
      this.localStream = null;
    }
    if (this.remoteVideo.nativeElement.srcObject) {
      const tracks = (this.remoteVideo.nativeElement.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      this.remoteVideo.nativeElement.srcObject = null;
    }
    this.currentCallUser = null;
    this.setControlStates(true);
    this.isMuted = false;
    this.isCameraOff = false;
    this.hasInitiatedCall = false;
    this.yaRespondio = false;
    const muteBtn = document.getElementById('toggleMute');
    const camBtn = document.getElementById('toggleCamera');
    if (muteBtn) muteBtn.textContent = 'Silenciar';
    if (camBtn) camBtn.textContent = 'Apagar cámara';
    this.chatServ.clearOffer();
    this.location.back();

  }

  updateUsersList(users: string[]) {
    console.log('Actualizando lista de usuarios:', users);
    const list = document.getElementById('usersList');
    if (!list) return;
    list.innerHTML = '';
    users.forEach(userId => {
      if (userId !== this.mySocketId) this.appendUserToList(userId);
    });
  }

  updateChatUsersList() {
    console.log('Actualizando usuarios simulados para testing');
    const list = document.getElementById('chatUsersList');
    if (!list) return;
    list.innerHTML = '';
    this.mockChatUsers.forEach(userId => {
      const li = document.createElement('li');
      li.textContent = userId;
      const callBtn = document.createElement('button');
      callBtn.textContent = 'Llamar';
      callBtn.onclick = () => this.initiateCall(userId);
      li.appendChild(callBtn);
      list.appendChild(li);
    });
  }

  appendUserToList(userId: string) {
    console.log('Agregando usuario a la lista:', userId);
    const list = document.getElementById('usersList');
    if (!list) return;
    const li = document.createElement('li');
    li.textContent = userId;
    const callBtn = document.createElement('button');
    callBtn.textContent = 'Llamar';
    callBtn.onclick = () => this.initiateCall(userId);
    li.appendChild(callBtn);
    list.appendChild(li);
  }

  setControlStates(disabled: boolean) {
    console.log('Seteando estado de botones. ¿Deshabilitados?', disabled);
    const endBtn = document.getElementById('endCall');
    const muteBtn = document.getElementById('toggleMute');
    const camBtn = document.getElementById('toggleCamera');
    if (endBtn) endBtn.setAttribute('disabled', String(disabled));
    if (muteBtn) muteBtn.setAttribute('disabled', String(disabled));
    if (camBtn) camBtn.setAttribute('disabled', String(disabled));
  }
  async processIncomingCall(data) {
  if (this.peerConnection || this.hasInitiatedCall || this.yaRespondio) {
    console.log('Ya hay llamada activa. Rechazando');
    this.socket.emit('reject-call', { to: data.from });
    return;
  }

  console.log('Aceptando llamada de', data.from);
  this.currentCallUser = data.from;
  this.peerConnection = this.createPeerConnection();  // Crear la conexión
  this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

  await this.waitForViewChildReady();  // Espera a que los elementos de video estén listos

  this.localVideo.nativeElement.srcObject = this.localStream;
  
  // Asegúrate de agregar las pistas de video/audio a la peerConnection
  this.localStream.getTracks().forEach(track =>
    this.peerConnection!.addTrack(track, this.localStream!)
  );

  // Ahora, establece la descripción remota para recibir la oferta
  await this.peerConnection!.setRemoteDescription(new RTCSessionDescription(data.offer));

  // Crear la respuesta (answer)
  const answer = await this.peerConnection!.createAnswer();
  await this.peerConnection!.setLocalDescription(answer);
  
  // Emitir la respuesta
  this.socket.emit('accept-call', {
    answer,
    to: data.from
  });
  
  console.log('Respuesta enviada desde VideocallPage');
  this.yaRespondio = true;
}

  swapVideos() {
    this.isSwapped = !this.isSwapped;
  }
  async funcionverificarperfil(id) {
    const myId = localStorage.getItem('uid');

    this.api.getProfile(id).subscribe(
      (res: any) => {
        if (res.result && res.result.FullName) {
          this.ngZone.run(() => {
            this.name = res.result.FullName;
            this.userAvatarUrl = res.result.UrlImage;
          });
          console.log('Nombre del otro usuario:', this.name);
        } else {
          this.name = 'Desconocido';
        }
      },
      error => {
        console.error('Error al obtener el perfil:', error);
        this.name = 'Error';
      }
    );
  }
  startRingtone() {
    this.ringtone.loop = true;
    this.ringtone.play();
  }

  stopRingtone() {
    this.ringtone.pause();
    this.ringtone.currentTime = 0;
  }
  async showCallEndedAlert(name: string) {
    const alert = await this.alertController.create({
      header: 'Llamada terminada',
      message: `Llamada terminada por ${name}`,
      buttons: ['Aceptar']
    });

    await alert.present();
  }
  async requestAndroidPermissions(): Promise<boolean> {
    if (Capacitor.getPlatform() !== 'android') return true;

    try {
      const permissions = [
        this.androidPermissions.PERMISSION.CAMERA,
        this.androidPermissions.PERMISSION.RECORD_AUDIO
      ];

      const result = await this.androidPermissions.requestPermissions(permissions);

      const granted = result.hasPermission || result.permissions?.every(p => p.granted);
      return granted;
    } catch (err) {

      return false;
    }
  }
  ngOnDestroy(): void {
    console.log('[ngOnDestroy] 🚪 Componente Videocall destruido. Iniciando limpieza...');

    // 🔌 Eliminar listeners de socket
    console.log('[ngOnDestroy] 🔌 Eliminando listeners de socket...');
    this.socket.removeAllListeners('call-accepted');
    this.socket.removeAllListeners('call-rejected');
    this.socket.removeAllListeners('call-ended');
    this.socket.removeAllListeners('ice-candidate');
    this.socket.removeAllListeners('user-connected');
    this.socket.removeAllListeners('user-disconnected');
    this.socket.removeAllListeners('users');

    // 🔕 Detener sonido
    console.log('[ngOnDestroy] 🔕 Deteniendo ringtone...');
    this.stopRingtone();

    // 🎙️ Detener tracks locales
    if (this.localStream) {
      console.log('[ngOnDestroy] 🎙️ Deteniendo tracks de localStream...');
      this.localStream.getTracks().forEach(track => {
        try {
          track.stop();
        } catch (e) {
          console.warn('[ngOnDestroy] ⚠️ Error al detener track local:', e);
        }
      });
    }

    // 🖥️ Detener tracks remotos
    if (this.remoteVideo?.nativeElement?.srcObject) {
      console.log('[ngOnDestroy] 🖥️ Deteniendo tracks de remoteVideo...');
      const tracks = (this.remoteVideo.nativeElement.srcObject as MediaStream).getTracks();
      tracks.forEach(track => {
        try {
          track.stop();
        } catch (e) {
          console.warn('[ngOnDestroy] ⚠️ Error al detener track remoto:', e);
        }
      });
    }

    // 🔇 Desactivar audio local si sigue activo
    if (this.localStream && typeof this.localStream.getAudioTracks === 'function') {
      console.log('[ngOnDestroy] 🔇 Desactivando audio tracks...');
      this.localStream.getAudioTracks().forEach(track => {
        try {
          track.enabled = false;
        } catch (e) {
          console.warn('[ngOnDestroy] ⚠️ Error al desactivar track de audio:', e);
        }
      });
    }

    // ❌ Cerrar PeerConnection
    if (this.peerConnection) {
      console.log('[ngOnDestroy] ❌ Cerrando peerConnection...');
      try {
        this.peerConnection.close();
      } catch (e) {
        console.warn('[ngOnDestroy] ⚠️ Error al cerrar peerConnection:', e);
      }
      this.peerConnection = null;
    }

    // 🧼 Limpieza final
    console.log('[ngOnDestroy] 🧼 Ejecutando resetCallState()...');
    this.resetCallState();
  }

  resetCallState() {
    console.log('[resetCallState] 🔄 Iniciando reinicio completo del estado de llamada...');

    try {
      // 🧯 Detener y cerrar PeerConnection
      if (this.peerConnection) {
        console.log('[resetCallState] 🔌 Cerrando peerConnection...');
        this.peerConnection.getSenders().forEach(sender => {
          if (sender.track) {
            try {
              sender.track.stop();
              sender.track.enabled = false;
              console.log('[resetCallState] 🛑 Track de sender detenido.');
            } catch (e) {
              console.warn('[resetCallState] ⚠️ Error al detener sender.track:', e);
            }
          }
        });

        this.peerConnection.getReceivers().forEach(receiver => {
          if (receiver.track) {
            try {
              receiver.track.stop();
              console.log('[resetCallState] 🛑 Track de receiver detenido.');
            } catch (e) {
              console.warn('[resetCallState] ⚠️ Error al detener receiver.track:', e);
            }
          }
        });

        try {
          this.peerConnection.close();
          console.log('[resetCallState] ✅ peerConnection cerrada.');
        } catch (e) {
          console.warn('[resetCallState] ⚠️ Error al cerrar peerConnection:', e);
        }

        this.peerConnection = null;
      }

      // 🎙️ Detener localStream
      if (this.localStream) {
        console.log('[resetCallState] 🎙️ Deteniendo localStream...');
        this.localStream.getTracks().forEach(track => {
          try {
            track.stop();
            console.log('[resetCallState] 🔇 Track de localStream detenido.');
          } catch (e) {
            console.warn('[resetCallState] ⚠️ Error al detener track localStream:', e);
          }
        });
        this.localStream = null;
      }

      // 📺 Limpiar localVideo
      if (this.localVideo?.nativeElement) {
        console.log('[resetCallState] 📺 Limpiando localVideo...');
        this.localVideo.nativeElement.pause();
        this.localVideo.nativeElement.srcObject = null;
        this.localVideo.nativeElement.load();
      }

      // 📺 Limpiar remoteVideo
      if (this.remoteVideo?.nativeElement?.srcObject instanceof MediaStream) {
        console.log('[resetCallState] 📺 Limpiando remoteVideo...');
        const remoteTracks = (this.remoteVideo.nativeElement.srcObject as MediaStream).getTracks();
        remoteTracks.forEach(track => {
          try {
            track.stop();
          } catch (e) {
            console.warn('[resetCallState] ⚠️ Error al detener track remoto:', e);
          }
        });
        this.remoteVideo.nativeElement.pause();
        this.remoteVideo.nativeElement.srcObject = null;
        this.remoteVideo.nativeElement.load();
      }

      // 📡 Notificar finalización de llamada
      if (this.currentCallUser) {
        console.log('[resetCallState] 📡 Emitiendo call-ended a:', this.currentCallUser);
        this.socket.emit('call-ended', { to: this.currentCallUser });
      }

      // 🧹 Limpiar estado interno
      this.chatServ.clearOffer();
      this.chatServ.lastIncomingCall = null;
      this.currentCallUser = null;
      this.isMuted = false;
      this.isCameraOff = false;
      this.hasInitiatedCall = false;
      this.yaRespondio = false;
      this.hasInitiatedCall = false;

      // 🔘 Restaurar texto de botones
      const muteBtn = document.getElementById('toggleMute');
      const camBtn = document.getElementById('toggleCamera');
      if (muteBtn) muteBtn.textContent = 'Silenciar';
      if (camBtn) camBtn.textContent = 'Apagar cámara';

      // 🚫 Desactivar controles
      this.setControlStates(true);

      // 🔕 Detener tono
      this.stopRingtone();

      // 🧼 Limpiar referencias
      this.localVideo = null as any;
      this.remoteVideo = null as any;

      console.log('[resetCallState] ✅ Reinicio de estado de llamada completado.');
    } catch (err) {
      console.error('[resetCallState] ❌ Error inesperado en resetCallState:', err);
    }
  }


}
