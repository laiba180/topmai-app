import { Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket = io('https://topmaibackend2024-production.up.railway.app');
  private chatMessagesMap = new Map<string, BehaviorSubject<any[]>>(); // Almacena mensajes por ChatId

  constructor() {
    this.listenForMessages();
  }

  // Escuchar mensajes entrantes y asignarlos al chat correcto
  private listenForMessages() {
    this.socket.on('newMessage', (message) => {
      console.log('Nuevo mensaje recibido:', message);
      const chatId = message.ChatId;

      if (!this.chatMessagesMap.has(chatId)) {
        this.chatMessagesMap.set(chatId, new BehaviorSubject<any[]>([]));
      }

      const chatMessages = this.chatMessagesMap.get(chatId);
      chatMessages!.next([...chatMessages!.getValue(), message]);
    });
  }

  // Método para obtener los mensajes de un chat específico
  getMessages(chatId: string) {
    if (!this.chatMessagesMap.has(chatId)) {
      this.chatMessagesMap.set(chatId, new BehaviorSubject<any[]>([]));
    }
    return this.chatMessagesMap.get(chatId)!.asObservable();
  }

  // Método para enviar un mensaje a un chat específico
  sendMessage(message: any) {
    console.log("enviando mensaje");
    console.log(message);
    this.socket.emit('newMessage', message);
  }

  // Método para unirse a una sala de chat específica
  joinRoom(chatId: string) {
    console.log("me unio a la sala "+ chatId);
    this.socket.emit('joinRoom', chatId);
  }
}
